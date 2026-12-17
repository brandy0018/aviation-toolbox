const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = { png: 'image/png', html: 'text/html', js: 'text/javascript', wasm: 'application/wasm',
  webmanifest: 'application/manifest+json', gz: 'application/gzip' };

http.createServer((req, res) => {
  if (req.url === '/fixture/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('<title>Fixture</title>');
  if (['/fuel-calculator/sw.js', '/fixture/sw.js', '/aviation-toolbox/fuel-calculator/previous.js'].includes(req.url))
    return res.writeHead(200, { 'Content-Type': 'text/javascript' }).end('// inert test worker');
  if (req.url === '/aviation-toolbox/fuel-calculator/?failure')
    return res.writeHead(503, { 'Content-Type': 'text/html' }).end('Unavailable');
  const match = /^\/aviation-toolbox\/fuel-calculator\/(index\.html|manifest\.webmanifest|sw\.js|icons\/[\w-]+\.png|ocr\/[\w.-]+\.(?:js|wasm|gz))?$/.exec(req.url);
  if (!match) return res.writeHead(404).end();
  const file = match[1] || 'index.html';
  fs.readFile(path.join(__dirname, '..', file), (error, data) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(4173, '127.0.0.1');
