"""Prospective browser interaction smoke checks. Requires an already usable Playwright browser.
No downloads/install. Not executed successfully in creating the handoff."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[];requests=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda req: requests.append(req.url))
    page.goto((root/'learner/start_here.html').as_uri())
    page.select_option('#fpreset','challenge');page.click('#fcalc')
    assert 'World point: (3, 5)' in page.locator('#fout').inner_text()
    page.fill('#px','');page.click('#fcalc')
    assert 'Invalid input' in page.locator('#fout').inner_text()
    page.select_option('#rpreset','unreachable');page.click('#rcalc')
    assert 'UNREACHABLE' in page.locator('#rout').inner_text()
    for scene,expected in [('detour','6 edges'),('barrier','NO_PATH'),('unknown_wall','NO_PATH'),('invalid_start','INVALID_ENDPOINTS'),('same_cell','0 edges')]:
        page.select_option('#mpreset',scene);page.click('#search');page.click('#show')
        assert expected in page.locator('#mout').inner_text()
    page.select_option('#mpreset','worked');page.click('#search');page.click('#next')
    assert 'Expanded 1' in page.locator('#mout').inner_text()
    page.select_option('#mode','#');page.locator('[data-cell="0,1"]').click()
    assert 'Predict' in page.locator('#mout').inner_text()
    page.click('#search');page.click('#show')
    assert '6 edges' in page.locator('#mout').inner_text()
    with page.expect_download() as d:
        page.click('#mexport')
    assert d.value.suggested_filename=='L05_synthetic_results.json'
    assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
    assert not errors,errors
    assert not any(u.startswith(('http://','https://')) for u in requests),requests
    browser.close()
print('PASS: prospective UI, mobile width, export and network smoke checks')
