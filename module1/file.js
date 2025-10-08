const fs = require('fs');
const http = require('http');


http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });

  fs.readFile('./hello.txt', 'utf8', (err, data) => {
    console.log('Reading file...', data);
    if (err) {
      // Handle the error gracefully    
        res.write('Error reading file: ' + err.message + '\n');
        res.end('Hello, World!');
        return;
    }
    res.write('File content: ' + data + '\n');
    res.end('Hello, World!');
  });
}).listen(3000, () => {
  console.log('Server is listening on port 3000');
});