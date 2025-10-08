// Simple test for the backup log API
const path = require('path');
const fs = require('fs');

// Test the log file path resolution
const logFilePath = path.resolve(__dirname, '..', 'tasks', 'backups', 'backup_log.txt');
console.log('Log file path:', logFilePath);
console.log('File exists:', fs.existsSync(logFilePath));

if (fs.existsSync(logFilePath)) {
    const stats = fs.statSync(logFilePath);
    console.log('File size:', stats.size, 'bytes');
    console.log('Last modified:', stats.mtime);
    
    // Read a few lines
    const content = fs.readFileSync(logFilePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim());
    console.log('Total lines:', lines.length);
    console.log('First few lines:');
    lines.slice(0, 3).forEach((line, i) => {
        console.log(`  ${i + 1}: ${line}`);
    });
}

console.log('\nStarting API server test...');

// Start the API server
const app = require('./api.js');

// Give it a moment to start, then test
setTimeout(() => {
    const http = require('http');
    
    console.log('Testing health endpoint...');
    
    const req = http.get('http://localhost:3000/health', (res) => {
        console.log('Status:', res.statusCode);
        
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            console.log('Response:', data);
            process.exit(0);
        });
    });
    
    req.on('error', (error) => {
        console.error('Request failed:', error.message);
        process.exit(1);
    });
    
}, 1000);