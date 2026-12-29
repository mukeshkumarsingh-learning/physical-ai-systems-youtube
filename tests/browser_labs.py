"""Browser checks for the eight labs. Needs Playwright with Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parents[1]/'practice'
def has(p,s): t=p.inner_text('#out'); assert s in t, (s,t[:300])
with sync_playwright() as pw:
    b=pw.chromium.launch(); errors=[]; checks=0
    for n in ["L01","L03","L04","L06","L07","L08","L09","L10"]:
        for w,h in ((1280,720),(390,844)):
            p=b.new_page(viewport={'width':w,'height':h}); p.on('pageerror',lambda e,n=n:errors.append(n+str(e)))
            p.goto((D/f'{n}.html').as_uri())
            if n=="L01":
                for i,v in enumerate("input estimate decision command observation input estimate ambiguous".split()): p.select_option(f'#c{i+1}',v)
                p.click('#run'); has(p,'8 of 8')
            if n=="L03":
                p.click('#run'); has(p,'Age now: 40 ms'); p.select_option('#set','missing'); p.click('#run'); has(p,'140 ms'); p.fill('#now','10'); p.click('#run'); has(p,'NO_DATA')
            if n=="L04":
                p.click('#run'); has(p,'0.4'); p.click('#mix'); has(p,'3.4'); p.fill('#va','0'); p.click('#mix'); has(p,'INVALID')
            if n=="L06":
                p.click('#run'); has(p,'SETTLES'); p.select_option('#mode','delayed'); p.fill('#K','3'); p.click('#run'); has(p,'ERROR GROWS')
            if n=="L07":
                p.click('#run'); has(p,'UNCHANGED at 55 ms'); p.check('#drop'); p.click('#run'); has(p,'UNKNOWN')
            if n=="L08":
                p.click('#run'); has(p,'100/100'); p.select_option('#policy','table'); p.select_option('#cond','changed'); p.click('#run'); has(p,'72/100')
            if n=="L09":
                p.click('#run'); has(p,'6 passed of 6'); p.select_option('#fault','zero_for_none'); p.click('#run'); has(p,'1 failed'); p.uncheck('.t[value=T3]'); p.click('#run'); has(p,'5 passed of 5')
            if n=="L10":
                p.click('#run'); has(p,'Reference run'); p.select_option('#case','C'); p.click('#run'); has(p,'rejected')
                p.select_option('#dx','reply')
                with p.expect_download() as d: p.click('#exp')
                assert d.value.suggested_filename=='L10_my_diagnosis.json'
            assert p.evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),(n,w,'sideways scroll')
            checks+=1; p.close()
    assert not errors,errors
    print('PASS',checks,'lab/viewport runs')
