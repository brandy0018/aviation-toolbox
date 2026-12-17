const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = { html: 'text/html', js: 'text/javascript', wasm: 'application/wasm',
  webmanifest: 'application/manifest+json', gz: 'application/gzip' };

http.createServer((req, res) => {
  const match = /^\/fuel-calculator\/(index\.html|manifest\.webmanifest|sw\.js|ocr\/[\w.-]+\.(?:js|wasm|gz))?$/.exec(req.url);
  if (!match) return res.writeHead(404).end();
  const file = match[1] || 'index.html';
  fs.readFile(path.join(__dirname, '..', file), (error, data) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(4173, '127.0.0.1');
