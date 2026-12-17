"""Touch workflow at small viewport sizes. Run from rest-calculator."""
import os
import shutil
import subprocess
import time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

url = 'http://127.0.0.1:4318/'
server = subprocess.Popen(['python3', '-m', 'http.server', '4318', '--bind', '127.0.0.1'],
                          stderr=subprocess.DEVNULL)
try:
    for _ in range(50):
        try:
            urlopen(url).close()
            break
        except OSError:
            time.sleep(.1)
    with sync_playwright() as pw:
        browser = (pw.webkit.launch() if os.getenv('WEBKIT') else
                   pw.chromium.launch(executable_path=shutil.which('chromium')))
        for width, height in [(320,568),(375,667),(390,844),(430,932)]:
            page = browser.new_page(viewport=dict(width=width,height=height),
                                    is_mobile=True,has_touch=True)
            page.set_default_timeout(5000)
            page.clock.set_fixed_time('2026-12-17T15:00:00Z')
            page.goto(url)
            page.fill('#ato','1000')
            page.fill('#eta','2230')
            for i in [2,1,0]:
                page.locator('select').nth(i).select_option('3')
            def overwrite(field, digits, expected):
                page.tap(field)
                page.keyboard.type(digits)
                assert page.input_value(field)==expected,field
            overwrite('#ato','1000','10:00')
            overwrite('#offset0','12','12')
            overwrite('#offset0','15','15')
            overwrite('#final','30','30')
            overwrite('#part01','0140','01:40')
            assert page.input_value('#part00')=='01:40'
            def rename(i, value):
                page.locator('#crew .tag').nth(i).tap()
                page.fill('#pilotName',value)
                page.tap('#saveName')
            rename(0,'Alexandra')
            rename(1,'Maximilian')
            rename(2,'Sophie')
            page.reload()
            assert page.locator('#crew .tag').all_inner_texts()==['Alexandra','Maximilian','Sophie']
            assert page.locator('tbody .tag').first.inner_text()=='Alexandra 1'
            for name in ['planning','live']:
                if name=='live':
                    page.tap('#activate')
                    page.wait_for_selector('#hero b')
                    assert page.locator('#hero b').bounding_box()['y']<height
                    overwrite('#newTime','2300','2300')
                    page.eval_on_selector('#update button',"el=>el.scrollIntoView({block:'start'})")
                    before=page.evaluate('window.scrollY')
                    assert before>0
                    page.tap('#update button')
                    assert page.evaluate('window.scrollY')==before
                    assert page.inner_text('tbody tr:last-child td:last-child')=='23:00'
                    assert page.input_value('#newTime')=='23:00' and page.is_disabled('#applyEta')
                    assert 'Maximilian 2' in page.inner_text('#hero')
                for w,h in [(height,width),(width,height)]:
                    page.set_viewport_size(dict(width=w,height=h))
                    assert page.locator('tbody tr').count()==9
                    widths = page.locator("tbody .tag").evaluate_all("tags => tags.map(t => t.getBoundingClientRect().width)")
                    assert len(set(widths)) == 1, (name, w, widths)
                    if name=='planning':
                        assert page.evaluate("""[...document.querySelectorAll('#crew .row')].every(row=>{
                            const cells=[...row.querySelectorAll(':scope > .tag,:scope > label > :is(select,output,input)')]
                            const boxes=cells.map(el=>el.getBoundingClientRect())
                            return boxes.length===4 && boxes[0].width>=86 &&
                                boxes.every(b=>b.height===44 && b.top===boxes[0].top)
                        })"""),w
                    else:
                        assert page.locator('#hero + #liveSchedule #liveTimeline .track').is_visible()
                        assert page.locator('.track').count()==1
                        # Read both boxes in the same frame before the next live refresh.
                        timeline, schedule = page.evaluate("""() =>
                            ['#liveTimeline section', '#results section'].map(selector =>
                                document.querySelector(selector).getBoundingClientRect().toJSON())
                        """)
                        assert schedule['x']==timeline['x']
                        assert abs(schedule['y']-timeline['y']-timeline['height']-12)<1
                        assert page.eval_on_selector("tr.current", "e=>getComputedStyle(e).boxShadow==='none' && getComputedStyle(e).backgroundColor===getComputedStyle(document.body).backgroundColor")
                        assert page.eval_on_selector('tr.current td:first-child',"e=>getComputedStyle(e,'::before').content")=='none'
                        assert page.locator('#awake').count()==0
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(name,w)
                    assert page.evaluate("""[...document.querySelectorAll('input,select,button')].every(
                    el=>!el.offsetWidth || el.offsetHeight>=44)""")
                if width==375:
                    page.screenshot(path='/tmp/phone-'+name+'.png',full_page=True)
            assert page.locator('#theme').count()==0
            page.tap('#planning')
            rename(0,'')
            assert page.locator('tbody .tag').first.inner_text()=='W1'
            page.tap('#edit')
            assert page.is_enabled('#ato')
            page.fill('#offset0','10')
            assert page.is_enabled('#activate')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.tap('#edit')
            assert page.is_visible('#hero')
            page.tap('#planning')
            assert page.is_disabled('#activate')
            page.tap('#reset')
            page.reload()
            assert page.is_disabled('#live')
            assert page.input_value('#ato')==page.input_value('#eta')==''
            assert page.locator('#crew .tag').all_inner_texts()==['W','X','V']
            assert page.input_value('#final')=='30'
            assert page.input_value('#offset0')=='15'
            assert page.locator('select').first.input_value()=='1'
            page.close()
            print(width, 'portrait and landscape OK')
        browser.close()
finally:
    server.terminate()
    server.wait()
