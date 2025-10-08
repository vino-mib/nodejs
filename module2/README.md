# Backup Log Streaming API

A Node.js Express API that streams backup log files as JSON chunks for real-time log monitoring and analysis.

## Features

- **Real-time Streaming**: Stream log entries as JSON objects in real-time
- **Intelligent Parsing**: Automatically parses log entries and extracts structured data
- **Multiple Endpoints**: Health check, log info, and streaming endpoints
- **Error Handling**: Robust error handling and timeout management
- **Cross-Platform**: Works on Windows, Linux, and macOS

## Installation

```bash
cd /c/Users/vincha/nodejs/module2
npm install
```

## Usage

### Start the Server

```bash
npm start
# or
node api.js
```

The server will start on port 3000 and display:
```
Backup Log Streaming API running on port 3000
Log file path: C:\Users\vincha\nodejs\tasks\backups\backup_log.txt
Endpoints:
  GET /api/logs/stream - Stream logs as JSON chunks
  GET /api/logs/info   - Get log file information
  GET /health          - Health check
```

## API Endpoints

### 1. Health Check
**GET** `/health`

Returns server health status and log file availability.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-07T12:06:49.128Z",
  "logFileExists": true
}
```

### 2. Log File Information
**GET** `/api/logs/info`

Returns metadata about the backup log file.

**Response:**
```json
{
  "path": "C:\\Users\\vincha\\nodejs\\tasks\\backups\\backup_log.txt",
  "size": 1265,
  "totalLines": 9,
  "lastModified": "2025-10-06T06:44:51.871Z",
  "created": "2025-10-06T06:35:41.851Z",
  "exists": true
}
```

### 3. Stream Log Entries
**GET** `/api/logs/stream`

Streams log entries as JSON objects separated by newlines.

**Response:** Stream of JSON objects
```json
{"lineNumber":1,"timestamp":"2025-10-06T06:38:23.682Z","level":"SUCCESS","type":"BACKUP_CREATED","message":"SUCCESS: Backup created at C:\\Users\\vincha\\nodejs\\tasks\\backups\\backup-2025-10-06T06-38-23.466Z.tar.gz, SIZE: 5690 bytes, HASH: c0e873a9f54ced939bfca14311f7533386b2651e1ee05a0b057d092d7cc1e58d","details":{"backupPath":"C:\\Users\\vincha\\nodejs\\tasks\\backups\\backup-2025-10-06T06-38-23.466Z.tar.gz","sizeBytes":5690,"hash":"c0e873a9f54ced939bfca14311f7533386b2651e1ee05a0b057d092d7cc1e58d"}}
{"lineNumber":2,"timestamp":"2025-10-06T06:38:37.774Z","level":"INFO","type":"BACKUP_SKIPPED","message":"SKIPPED: No changes detected since last backup, HASH: c0e873a9f54ced939bfca14311f7533386b2651e1ee05a0b057d092d7cc1e58d","details":{"reason":"No changes detected","hash":"c0e873a9f54ced939bfca14311f7533386b2651e1ee05a0b057d092d7cc1e58d"}}
```

## JSON Structure

Each log entry is parsed into the following JSON structure:

```json
{
  "lineNumber": 1,
  "timestamp": "2025-10-06T06:38:23.682Z",
  "level": "SUCCESS|INFO|ERROR|RAW",
  "type": "BACKUP_CREATED|BACKUP_SKIPPED|BACKUP_FAILED|UNPARSED",
  "message": "Original log message",
  "details": {
    // Extracted structured data based on log type
    "backupPath": "path/to/backup.tar.gz",
    "sizeBytes": 5690,
    "hash": "sha256hash",
    "reason": "reason for skip",
    "error": "error details"
  }
}
```

## Log Types

### BACKUP_CREATED (SUCCESS)
Indicates a successful backup creation.
- **Details**: `backupPath`, `sizeBytes`, `hash`

### BACKUP_SKIPPED (INFO)
Indicates backup was skipped due to no changes.
- **Details**: `reason`, `hash`

### BACKUP_FAILED (ERROR)
Indicates backup creation failed.
- **Details**: `error`

### UNPARSED (RAW)
Raw log lines that couldn't be parsed with standard format.
- **Details**: Empty object

## Testing

### Run All Tests
```bash
node test-client.js
```

### Test Individual Endpoints
```bash
# Health check
curl http://localhost:3000/health

# Log info
curl http://localhost:3000/api/logs/info

# Stream logs (shows first few entries)
curl http://localhost:3000/api/logs/stream | head -20
```

### Test Streaming
```bash
node test-stream.js
```

## Example Client Implementation

```javascript
const http = require('http');

// Stream log entries
const req = http.get('http://localhost:3000/api/logs/stream', (res) => {
    let buffer = '';
    
    res.on('data', (chunk) => {
        buffer += chunk.toString();
        
        // Process complete JSON lines
        const lines = buffer.split('\\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
            if (line.trim()) {
                const entry = JSON.parse(line);
                console.log(`[${entry.level}] ${entry.message}`);
            }
        }
    });
    
    res.on('end', () => {
        console.log('Stream completed');
    });
});
```

## Configuration

- **Port**: 3000 (configurable via `PORT` environment variable)
- **Log File Path**: `../tasks/backups/backup_log.txt` (relative to module2 directory)
- **Content Type**: `application/json`
- **CORS**: Enabled for all origins

## Files

- `api.js` - Main Express server with streaming API
- `package.json` - Dependencies and scripts
- `test-client.js` - Comprehensive test client
- `test-stream.js` - Streaming endpoint test
- `simple-test.js` - Basic functionality test

## Dependencies

- **express**: ^4.18.2 - Web framework
- **stream**: Built-in Node.js streams
- **fs**: Built-in file system operations
- **path**: Built-in path utilities

## Real-World Usage

This API is perfect for:
- **Log Monitoring Dashboards**: Real-time backup status monitoring
- **DevOps Tools**: Integration with CI/CD pipelines
- **Alerting Systems**: Real-time failure detection
- **Data Analysis**: Historical backup pattern analysis
- **Web Interfaces**: Live log viewing in browsers

The streaming nature makes it efficient for processing large log files without loading everything into memory at once.