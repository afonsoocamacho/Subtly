"""Validate file links and exercise documentation in Chromium.

Normal mode: serve docs on port 8765, then run this script.
Offline fixture mode: pass --offline to load HTML, CSS and original ES modules
as in-memory browser fixtures. It does not test HTTP navigation, storage origin,
prefetch network behavior, or clipboard permissions.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from functools import lru_cache
import argparse, base64, re, shutil
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--offline',action='store_true')
parser.add_argument('--screenshots',type=Path)
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]/'docs'
class Links(HTMLParser):
 def handle_starttag(self,tag,attrs):
  for key,val in attrs:
   if key in ['href','src'] and val and not val.startswith('#') and not urlsplit(val).scheme:
    assert (root/urlsplit(val).path).exists(),val
for file in root.glob('*.html'): Links().feed(file.read_text())
print('All local file links resolve.')

@lru_cache(maxsize=None)
def module_url(path):
 # Preserve actual module code, rewriting only relative import specifiers so
 # the graph can execute without a local HTTP server in fixture mode.
 source=path.read_text()
 def replace(match):
  relative=match.group(2)
  return match.group(1)+module_url((path.parent/relative).resolve())+match.group(3)
 source=re.sub(r"((?:from\s*|import\s*\(\s*|import\s*)['\"])(\.[^'\"]+)(['\"])",replace,source)
 return 'data:text/javascript;base64,'+base64.b64encode(source.encode()).decode()

with sync_playwright() as p:
 opts={'args':['--no-sandbox']}
 system=shutil.which('chromium')
 if system: opts['executable_path']=system
 browser=p.chromium.launch(**opts)
 page=browser.new_page(viewport={'width':1440,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def load(name):
  if not args.offline:
   page.goto('http://127.0.0.1:8765/'+name,wait_until='load')
   page.wait_for_function("document.querySelector('.toc a') !== null")
   return
  page.goto('about:blank')
  raw=(root/name).read_text()
  raw=re.sub(r'<script type="module" src="[^"]+"></script>','',raw)
  raw=re.sub(r'<link rel="stylesheet" href="[^"]+">','',raw)
  styles=(root/'assets/site.css').read_text()+(root/'assets/kit/interactions.css').read_text()
  page.set_content(raw.replace('</head>','<style>'+styles+'</style></head>'))
  for mod in ['site.js','demos.js']:
   page.evaluate('async url => { await import(url); }',module_url((root/'assets'/mod).resolve()))
 def screenshot(name):
  if args.screenshots:
   args.screenshots.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(args.screenshots/name))
 for file in sorted(root.glob('*.html')):
  load(file.name);assert page.locator('main h1').count()>=1,file
  assert not page.locator('.demo-status').filter(has_text='Demo could not initialize').count(),file
 print('All pages loaded in Chromium'+(' (offline fixtures).' if args.offline else '.'))
 load('index.html');screenshot('subtly-home.png')
 page.locator('#search-open').click();page.locator('#search').fill('optimistic');expect(page.locator('#search-results')).to_contain_text('optimistic()');expect(page.locator('#search-results a').first).to_have_attribute('href','api-optimistic.html')
 if args.offline: load('api-optimistic.html')
 else: page.locator('#search-results a').first.click()
 expect(page.locator('main h1')).to_have_text('optimistic()');page.locator('.demo input').check();page.locator('.demo button').click();expect(page.locator('.demo-status')).to_have_text('Failed · rolled back');expect(page.locator('.demo button')).to_have_text('Save item')
 load('api-menuaim.html');screenshot('subtly-api.png')
 load('playground.html');d=page.locator('[data-demo="menuAim"]');d.locator('[data-ix-menu-trigger="solutions"]').click();expect(d.locator('#solutions')).to_be_visible();expect(d.locator('#products')).to_be_hidden()
 d=page.locator('[data-demo="fieldValidation"]');d.locator('input').fill('bad');d.locator('button').click();expect(d.locator('input')).to_have_attribute('aria-invalid','true');d.locator('input').fill('valid@example.com');expect(d.locator('input')).to_have_attribute('aria-invalid','false')
 d=page.locator('[data-demo="rovingFocus"]');d.locator('button').first.focus();page.keyboard.press('ArrowRight');expect(d.locator('button').nth(1)).to_be_focused()
 d=page.locator('[data-demo="latestRequest"]');d.locator('[data-ms="1200"]').click();d.locator('[data-ms="150"]').click();expect(d.locator('.demo-status')).to_have_text('150 ms result');page.wait_for_timeout(1250);expect(d.locator('.demo-status')).to_have_text('150 ms result')
 d=page.locator('[data-demo="undoAction"]');d.locator('[data-remove]').click();d.locator('[data-undo]').click();expect(d.locator('.demo-status')).to_have_text('Restored')
 d=page.locator('[data-demo="typeahead"]');d.locator('button').first.focus();page.keyboard.press('b');expect(d.locator('button').nth(1)).to_be_focused()
 d=page.locator('[data-demo="focusInvalid"]');d.locator('button').click();expect(d.locator('input').first).to_be_focused()
 page.set_viewport_size({'width':390,'height':844});load('index.html');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');page.locator('#mobile-nav').click();expect(page.locator('.sidebar')).to_be_visible();page.keyboard.press('Escape');expect(page.locator('.sidebar')).to_be_hidden();screenshot('subtly-mobile.png')
 assert not errors,errors
 print('Search, menu, validation, keyboard navigation, async race, undo, typeahead, invalid focus, responsive layout passed; no uncaught page errors.')
 browser.close()
