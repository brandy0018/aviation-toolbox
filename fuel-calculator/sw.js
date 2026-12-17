const CACHE_PREFIX='aviation-toolbox-fuel-calculator-';
const CACHE_NAME=CACHE_PREFIX+'v1.36.0';
const APP_SHELL=['./index.html','./icons/apple-touch-icon.png',
  './icons/icon-192.png','./icons/icon-512.png','./manifest.webmanifest',
  './ocr/eng.traineddata.gz',
  './ocr/tesseract-core-lstm.js',
  './ocr/tesseract-core-lstm.wasm',
  './ocr/tesseract-core-lstm.wasm.js',
  './ocr/tesseract-core-relaxedsimd-lstm.js',
  './ocr/tesseract-core-relaxedsimd-lstm.wasm',
  './ocr/tesseract-core-relaxedsimd-lstm.wasm.js',
  './ocr/tesseract-core-relaxedsimd.js',
  './ocr/tesseract-core-relaxedsimd.wasm',
  './ocr/tesseract-core-relaxedsimd.wasm.js',
  './ocr/tesseract-core-simd-lstm.js',
  './ocr/tesseract-core-simd-lstm.wasm',
  './ocr/tesseract-core-simd-lstm.wasm.js',
  './ocr/tesseract-core-simd.js',
  './ocr/tesseract-core-simd.wasm',
  './ocr/tesseract-core-simd.wasm.js',
  './ocr/tesseract.min.js',
  './ocr/worker.min.js'];

self.addEventListener('install',event=>{
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)));
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX) && key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

// Only installation replaces the offline copy. Never persist navigation errors.
self.addEventListener('fetch',event=>{
  const request=event.request;
  const scope=self.registration.scope;
  if(request.method!=='GET' || !request.url.startsWith(scope)) return;

  if(request.mode==='navigate'){
    const path=request.url.split('?')[0];
    if(path!==scope && path!==scope+'index.html') return;
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      try{
        const response=await fetch(request);
        if(response.ok && !response.redirected &&
           response.headers.get('content-type')?.startsWith('text/html')) return response;
        return await cache.match('./index.html') || response;
      }catch{
        return await cache.match('./index.html') || Response.error();
      }
    })());
    return;
  }

  event.respondWith(caches.open(CACHE_NAME).then(async cache=>
    await cache.match(request) || fetch(request)));
});
