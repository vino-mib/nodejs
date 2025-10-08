const http = require('http');
const url = require('url');

http.createServer((req, res) => {
  const { query} = url.parse(req.url, true);
  const year = query.year || '';
  const month = query.month || '';
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: `Hello ${year} ${month}` }));
}).listen(8080);