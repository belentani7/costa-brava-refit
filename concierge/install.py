from pathlib import Path
import shutil, os
p=Path(__file__).parent; root=p.parent
for brand in ['catamaran','despedidas']:
 site=root/'apps'/brand; assets=site/'assets'
 for a,b in [('data.js','chat-data.js'),('engine.js','chat-engine.js'),('widget.js','chat-widget.js'),('widget.css','chat.css')]:shutil.copyfile(p/a,assets/b)
 for f in site.rglob('*.html'):
  s=f.read_text(); rel=os.path.relpath(assets,f.parent).replace(os.sep,'/')
  if 'chat-widget.js' in s:continue
  # Root is redirect page without content; no widget needed.
  if f.parent==site:continue
  s=s.replace('</head>',f'<link href="{rel}/chat.css" rel="stylesheet"/><script defer src="{rel}/chat-data.js"></script><script defer src="{rel}/chat-engine.js"></script><script defer src="{rel}/chat-widget.js"></script></head>'); f.write_text(s)
