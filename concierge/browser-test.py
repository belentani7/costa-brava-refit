from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent.parent
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for brand in ['catamaran','despedidas']:
  for lang in ['es','ca','en','fr','de','it','pt','nl','pl','cs','ru']:
   page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda route:route.abort())
   try:
    f=root/'apps'/brand/lang/'index.html';s=BeautifulSoup(f.read_text(),'html.parser');base=s.new_tag('base',href='https://preview.invalid/'+brand+'/'+lang+'/index.html');s.head.insert(0,base)
    for link in s.select('link[rel=stylesheet]'):
     x=s.new_tag('style');x.string=(f.parent/link['href']).read_text();link.replace_with(x)
    for js in s.select('script[src]'):
     x=s.new_tag('script');x.string=(f.parent/js['src']).read_text();js.decompose();s.body.append(x)
    for img in s.select('img'):img.attrs.pop('srcset',None);img.attrs.pop('src',None)
    page.set_content(str(s),wait_until='domcontentloaded');page.locator('.cb-chat-open').click();assert page.locator('#cb-chat-panel').is_visible();q=page.evaluate(f'CB_CHAT_DATA["{lang}"].price.queries[0]');page.locator('.cb-chat-form input').fill(q);page.locator('.cb-chat-form button').click();assert page.locator('.cb-chat-log .bot').count()==2;assert page.locator('.cb-chat-log .bot').last.inner_text()==page.evaluate(f'CB_CHAT_DATA["{lang}"].price.answer');page.locator('.cb-chat-form input').fill('<img src=x onerror=alert(1)>');page.locator('.cb-chat-form button').click();assert page.locator('.cb-chat-log img').count()==0;page.locator('.cb-chat-foot button').click();assert page.locator('.cb-chat-log .bot').count()==1;page.keyboard.press('Escape');assert not page.locator('#cb-chat-panel').is_visible();assert not errors,errors
    results.append({'brand':brand,'lang':lang,'status':'pass'})
   except Exception as e:results.append({'brand':brand,'lang':lang,'status':'fail','error':str(e),'browserErrors':errors})
   page.close()
 browser.close()
(root/'docs'/'CONCIERGE-BROWSER-V6.json').write_text(json.dumps({'method':'Chromium inline local assets on actual homepage HTML; image/network requests blocked; no real booking', 'results':results},indent=2,ensure_ascii=False));print('browser',sum(r['status']=='pass' for r in results),'/',len(results));print([r for r in results if r['status']!='pass'])
