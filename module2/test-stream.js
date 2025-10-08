// Test the streaming endpoint
const http = require('http');

console.log('Testing log streaming endpoint...\n');

const req = http.get('http://localhost:3000/api/logs/stream', (res) => {
    console.log('Status:', res.statusCode);
    console.log('Content-Type:', res.headers['content-type']);
    console.log('\nStreaming log entries:\n');
    
    let entryCount = 0;
    let buffer = '';
    
    res.on('data', (chunk) => {
        buffer += chunk.toString();
        
        // Process complete JSON lines
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer
        
        for (const line of lines) {
            if (line.trim()) {
                try {
                    const entry = JSON.parse(line);
                    entryCount++;
                    
                    console.log(`Entry ${entryCount}:`);
                    console.log(`  Timestamp: ${entry.timestamp}`);
                    console.log(`  Level: ${entry.level}`);
                    console.log(`  Type: ${entry.type}`);
                    console.log(`  Message: ${entry.message.substring(0, 80)}${entry.message.length > 80 ? '...' : ''}`);
                    
                    if (entry.details && Object.keys(entry.details).length > 0) {
                        console.log(`  Details:`);
                        Object.entries(entry.details).forEach(([key, value]) => {
                            if (value !== null && value !== undefined) {
                                console.log(`    ${key}: ${value}`);
                            }
                        });
                    }
                    console.log('');
                    
                } catch (parseError) {
                    console.log(`❌ Failed to parse JSON line: ${line}`);
                }
            }
        }
    });
    
    res.on('end', () => {
        console.log(`\n✅ Stream completed successfully!`);
        console.log(`Total log entries processed: ${entryCount}`);
        process.exit(0);
    });
    
    res.on('error', (error) => {
        console.error('❌ Stream error:', error.message);
        process.exit(1);
    });
});

req.on('error', (error) => {
    console.error('❌ Request failed:', error.message);
    console.log('\n💡 Make sure the API server is running on port 3000');
    process.exit(1);
});

// Set timeout
req.setTimeout(10000, () => {
    console.log('❌ Request timeout');
    req.destroy();
    process.exit(1);
});