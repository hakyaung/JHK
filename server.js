const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2'
};
const server = http.createServer((req, res) => {
  const route = req.url.split('?')[0];
  const file = route === '/' ? '/index.html' : route;
  if (!/^\/(?:index\.html|style\.css|(?:content|app)\.js|assets\/[a-z\d_-]+\.(?:webp|woff2))$/.test(file)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, file), (error, contents) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-cache' });
    res.end(contents);
  });
});
server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
