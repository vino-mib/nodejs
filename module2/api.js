// Express API to stream backup log files as JSON chunks
const express = require('express');
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream');

const app = express();
const PORT = process.env.PORT || 3000;

// Path to the backup log file (fixed to correct relative path)
const logFilePath = path.resolve(__dirname, '..', 'tasks', 'backups', 'backup_log.txt');

/**
 * Transform stream to convert log lines to JSON chunks
 */
class LogToJsonTransform extends Transform {
    constructor(options) {
        super({ ...options, objectMode: false });
        this.buffer = '';
        this.lineNumber = 0;
    }

    _transform(chunk, encoding, callback) {
        // Add chunk to buffer
        this.buffer += chunk.toString();
        
        // Process complete lines
        const lines = this.buffer.split('\n');
        this.buffer = lines.pop() || ''; // Keep incomplete line in buffer
        
        for (const line of lines) {
            if (line.trim()) {
                this.lineNumber++;
                const logEntry = this.parseLogLine(line);
                // Push JSON object as string with newline delimiter
                this.push(JSON.stringify(logEntry) + '\n');
            }
        }
        callback();
    }

    _flush(callback) {
        // Process any remaining data in buffer
        if (this.buffer.trim()) {
            this.lineNumber++;
            const logEntry = this.parseLogLine(this.buffer);
            this.push(JSON.stringify(logEntry) + '\n');
        }
        callback();
    }

    parseLogLine(line) {
        // Parse log line format: "2025-10-06T06:38:23.682Z: SUCCESS: Backup created..."
        const timestampMatch = line.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z):\s*(.+)$/);
        
        if (timestampMatch) {
            const [, timestamp, message] = timestampMatch;
            
            // Determine log level and extract details
            let level = 'INFO';
            let type = 'UNKNOWN';
            let details = {};
            
            if (message.includes('SUCCESS:')) {
                level = 'SUCCESS';
                type = 'BACKUP_CREATED';
                
                // Extract backup details
                const sizeMatch = message.match(/SIZE:\s*(\d+)\s*bytes/);
                const hashMatch = message.match(/HASH:\s*([a-f0-9]+)/);
                const pathMatch = message.match(/at\s+([^,]+)/);
                
                details = {
                    backupPath: pathMatch ? pathMatch[1].trim() : null,
                    sizeBytes: sizeMatch ? parseInt(sizeMatch[1]) : null,
                    hash: hashMatch ? hashMatch[1] : null
                };
            } else if (message.includes('SKIPPED:')) {
                level = 'INFO';
                type = 'BACKUP_SKIPPED';
                
                const hashMatch = message.match(/HASH:\s*([a-f0-9]+)/);
                details = {
                    reason: 'No changes detected',
                    hash: hashMatch ? hashMatch[1] : null
                };
            } else if (message.includes('FAILED:')) {
                level = 'ERROR';
                type = 'BACKUP_FAILED';
                
                details = {
                    error: message.replace('FAILED:', '').trim()
                };
            }
            
            return {
                lineNumber: this.lineNumber,
                timestamp,
                level,
                type,
                message: message.trim(),
                details
            };
        } else {
            // If timestamp parsing fails, return raw line
            return {
                lineNumber: this.lineNumber,
                timestamp: new Date().toISOString(),
                level: 'RAW',
                type: 'UNPARSED',
                message: line.trim(),
                details: {}
            };
        }
    }
}

/**
 * API endpoint to stream backup logs as JSON chunks
 */
app.get('/api/logs/stream', (req, res) => {
    // Set headers for streaming JSON
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    // Optional: Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    console.log(`Streaming log file: ${logFilePath}`);
    
    // Check if log file exists
    if (!fs.existsSync(logFilePath)) {
        return res.status(404).json({
            error: 'Log file not found',
            path: logFilePath
        });
    }
    
    // Create read stream and transform stream
    const readStream = fs.createReadStream(logFilePath, { encoding: 'utf8' });
    const jsonTransform = new LogToJsonTransform();
    
    // Handle errors
    readStream.on('error', (err) => {
        console.error('Error reading log file:', err);
        if (!res.headersSent) {
            res.status(500).json({
                error: 'Failed to read log file',
                details: err.message
            });
        }
    });
    
    jsonTransform.on('error', (err) => {
        console.error('Error transforming log data:', err);
        if (!res.headersSent) {
            res.status(500).json({
                error: 'Failed to transform log data',
                details: err.message
            });
        }
    });
    
    // Pipe the streams
    readStream.pipe(jsonTransform).pipe(res);
    
    // Handle client disconnect
    req.on('close', () => {
        console.log('Client disconnected from log stream');
        readStream.destroy();
    });
});

/**
 * API endpoint to get log file info
 */
app.get('/api/logs/info', (req, res) => {
    try {
        if (!fs.existsSync(logFilePath)) {
            return res.status(404).json({
                error: 'Log file not found',
                path: logFilePath
            });
        }
        
        const stats = fs.statSync(logFilePath);
        const content = fs.readFileSync(logFilePath, 'utf8');
        const lines = content.trim().split('\n').filter(line => line.trim());
        
        res.json({
            path: logFilePath,
            size: stats.size,
            totalLines: lines.length,
            lastModified: stats.mtime,
            created: stats.birthtime,
            exists: true
        });
    } catch (error) {
        console.error('Error getting log info:', error);
        res.status(500).json({
            error: 'Failed to get log file info',
            details: error.message
        });
    }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        logFileExists: fs.existsSync(logFilePath)
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        error: 'Internal server error',
        details: error.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Backup Log Streaming API running on port ${PORT}`);
    console.log(`Log file path: ${logFilePath}`);
    console.log(`Endpoints:`);
    console.log(`  GET /api/logs/stream - Stream logs as JSON chunks`);
    console.log(`  GET /api/logs/info   - Get log file information`);
    console.log(`  GET /health          - Health check`);
});

module.exports = app;
