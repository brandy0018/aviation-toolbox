"""Run from rest-calculator with Python Playwright and system Chromium."""
import http.server
import threading
import shutil
from playwright.sync_api import sync_playwright

class Handler(http.server.SimpleHTTPRequestHandler):
    failed = False
    def do_GET(self):
        if Handler.failed:
            return self.send_error(503)
        if not self.path.startswith('/aviation-toolbox/rest-calculator/'):
            return self.send_error(404)
        self.path = self.path.removeprefix('/aviation-toolbox/rest-calculator')
        super().do_GET()
    def log_message(self,*args): pass

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/aviation-toolbox/rest-calculator/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    context=browser.new_context(viewport={'width':1024,'height':768})
    def open_page():
        page=context.new_page()
        page.set_default_timeout(5000)
        page.clock.set_fixed_time('2026-12-17T15:00:00Z')
        page.goto(url)
        page.wait_for_selector('#crew select',state='attached')
        return page
    seed=context.new_page()
    seed.goto(url+'style.css')
    seed.evaluate("caches.open('aviation-toolbox-fuel-calculator-test').then(()=>true)")
    seed.close()
    p=open_page()
    assert p.evaluate('async()=> (await navigator.serviceWorker.ready).scope')==url
    p.evaluate("""async()=>{localStorage.setItem('aviation-toolbox:fuel-calculator:test','ok')
    if(!await caches.has('aviation-toolbox-fuel-calculator-test'))throw Error()
    const m=await (await fetch('./manifest.webmanifest')).json()
    if(m.id!=='./'||m.start_url!=='./'||m.scope!=='./'||m.display!=='standalone')throw Error()
    for(const icon of m.icons){const img=new Image();img.src=icon.src;await img.decode()
    if(img.width+'x'+img.height!==icon.sizes)throw Error()}}""")
    Handler.failed=True
    assert p.evaluate("async()=> (await fetch('./?failure')).status")==503
    p.reload()
    p.wait_for_selector('#crew select')
    p.close()
    context.set_offline(True)
    p=open_page()
    p.fill('#ato','10:00')
    p.fill('#eta','22:30')
    for i in range(3):
        p.locator('select').nth(i).select_option('2')
        if i<2: assert p.is_disabled('#activate')
    assert p.locator('tbody tr').count()==6
    p.screenshot(path='/tmp/planning.png',full_page=True)
    p.click('#activate')
    assert 'X1' in p.inner_text('#hero')
    p.screenshot(path='/tmp/live.png',full_page=True)
    assert p.is_disabled('#applyEta')
    for value in ['','221','2460','2230','22:30']:
        p.fill('#newTime',value)
        assert p.is_disabled('#applyEta')
    p.fill('#newTime','22:00')
    assert p.is_enabled('#applyEta')
    p.click('#update button')
    p.close()
    p=open_page()
    assert p.input_value('#newTime')=='22:00'
    assert p.evaluate("localStorage.getItem('aviation-toolbox:fuel-calculator:test')")=='ok'
    assert p.evaluate("caches.has('aviation-toolbox-fuel-calculator-test')")
    for width in [320,390,768,820,1180]:
        p.set_viewport_size({'width':width,'height':800})
        for tab in ['#planning','#live']:
            p.click(tab)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,tab)
    # Editing after a live ETA update starts from the current arrival.
    p.click('#edit')
    assert p.input_value('#eta')=='22:00'
    p.fill('#ato','11:00')
    p.fill('#offset0','999')
    assert p.is_disabled('#activate')
    p.fill('#offset0','10')
    p.click('#live')
    assert p.inner_text('tbody tr:first-child td:nth-child(3)')=='10:00'
    p.reload()
    assert p.inner_text('tbody tr:first-child td:nth-child(3)')=='10:00'
    p.click('#edit')
    assert p.input_value('#ato')=='11:00'
    dialogs=[]
    p.on('dialog',lambda dialog:(dialogs.append(dialog.message),dialog.dismiss()))
    assert p.locator('#editNotice').count()==0
    assert p.inner_text('#activate')=='Apply Full Plan'
    p.click('#activate')
    assert not dialogs and p.is_visible('#hero')
    assert p.eval_on_selector('#hero .grid strong','el=>getComputedStyle(el).color')=='rgb(255, 191, 89)'
    assert p.eval_on_selector('tbody td:nth-child(4)','el=>getComputedStyle(el).color')=='rgb(255, 191, 89)'
    p.reload()
    assert p.inner_text('tbody tr:first-child td:nth-child(3)')=='11:00'
    assert p.input_value('#newTime')=='22:00'
    assert p.locator('tbody tr').first.locator('td').all_inner_texts()==['W1','02:50','11:00','13:40','13:50']
    assert p.locator('tbody tr').nth(1).locator('td').nth(2).inner_text()=='13:50'
    p.evaluate("localStorage.setItem('aviation-toolbox:rest-calculator:state:v1','{')")
    p.reload()
    p.wait_for_selector('#storage')
    assert p.is_disabled('#activate')
    p.click('#reset')
    assert not dialogs and p.input_value('#ato')==''
    p.clock.set_fixed_time('2026-12-18T01:00:00Z')
    p.fill('#ato','2200')
    p.fill('#eta','1000')
    assert p.locator('input[type=date],sup').count()==0
    p.click('#activate')
    assert p.inner_text('#hero h2')=='W — ON REST'
    assert p.locator('tbody .tag').all_inner_texts()==['W','X','V']
    assert p.locator('#liveTimeline .bar').all_inner_texts()==['W','X','V']
    assert p.inner_text('#hero .grid small:last-child strong')=='X'
    p.fill('#newTime','0930')
    p.click('#update button')
    assert p.input_value('#newTime')=='09:30' and p.is_disabled('#applyEta')
    assert p.locator('sup').count()==0
    p.clock.set_fixed_time('2026-12-18T23:00:00Z')
    p.reload()
    assert 'FLIGHT COMPLETE' in p.inner_text('#hero')
    browser.close()
    print('Offline, storage, manifest, responsive UI OK')
