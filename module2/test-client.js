// Test client to demonstrate the backup log streaming API
const http = require('http');

console.log('Testing Backup Log Streaming API...\n');

// Test 1: Health Check
function testHealthCheck() {
    return new Promise((resolve, reject) => {
        console.log('1. Testing Health Check Endpoint:');
        
        const req = http.get('http://localhost:3000/health', (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const health = JSON.parse(data);
                    console.log('   Status:', res.statusCode);
                    console.log('   Response:', JSON.stringify(health, null, 2));
                    console.log('   ✅ Health check passed\n');
                    resolve();
                } catch (error) {
                    console.log('   ❌ Health check failed:', error.message);
                    reject(error);
                }
            });
        });
        
        req.on('error', (error) => {
            console.log('   ❌ Health check failed:', error.message);
            reject(error);
        });
        
        req.setTimeout(5000, () => {
            console.log('   ❌ Health check timeout');
            req.destroy();
            reject(new Error('Timeout'));
        });
    });
}

// Test 2: Log Info
function testLogInfo() {
    return new Promise((resolve, reject) => {
        console.log('2. Testing Log Info Endpoint:');
        
        const req = http.get('http://localhost:3000/api/logs/info', (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const info = JSON.parse(data);
                    console.log('   Status:', res.statusCode);
                    console.log('   Response:', JSON.stringify(info, null, 2));
                    console.log('   ✅ Log info retrieved\n');
                    resolve();
                } catch (error) {
                    console.log('   ❌ Log info failed:', error.message);
                    reject(error);
                }
            });
        });
        
        req.on('error', (error) => {
            console.log('   ❌ Log info failed:', error.message);
            reject(error);
        });
        
        req.setTimeout(5000, () => {
            console.log('   ❌ Log info timeout');
            req.destroy();
            reject(new Error('Timeout'));
        });
    });
}

// Test 3: Stream Logs
function testLogStream() {
    return new Promise((resolve, reject) => {
        console.log('3. Testing Log Stream Endpoint:');
        console.log('   Streaming log entries...\n');
        
        const req = http.get('http://localhost:3000/api/logs/stream', (res) => {
            let entryCount = 0;
            let buffer = '';
            
            console.log('   Status:', res.statusCode);
            console.log('   Content-Type:', res.headers['content-type']);
            console.log('   Entries:\n');
            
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
                            console.log(`   [${entryCount}] ${entry.timestamp} - ${entry.level}: ${entry.type}`);
                            if (entry.details && Object.keys(entry.details).length > 0) {
                                console.log(`       Details:`, JSON.stringify(entry.details, null, 6));
                            }
                        } catch (parseError) {
                            console.log(`   ❌ Failed to parse line: ${line}`);
                        }
                    }
                }
            });
            
            res.on('end', () => {
                console.log(`\n   ✅ Stream completed. Total entries: ${entryCount}\n`);
                resolve();
            });
        });
        
        req.on('error', (error) => {
            console.log('   ❌ Log stream failed:', error.message);
            reject(error);
        });
        
        req.setTimeout(10000, () => {
            console.log('   ❌ Log stream timeout');
            req.destroy();
            reject(new Error('Timeout'));
        });
    });
}

// Run all tests
async function runTests() {
    try {
        await testHealthCheck();
        await testLogInfo();
        await testLogStream();
        
        console.log('🎉 All tests completed successfully!');
        console.log('\nAPI Endpoints available:');
        console.log('- http://localhost:3000/health');
        console.log('- http://localhost:3000/api/logs/info');
        console.log('- http://localhost:3000/api/logs/stream');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.log('\n💡 Make sure the API server is running:');
        console.log('   cd /c/Users/vincha/nodejs/module2 && node api.js');
    }
}

// Start tests
runTests();