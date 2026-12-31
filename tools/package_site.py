"""Build the personal site without legacy journal sources or generators."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
files = ['library-v1.css','library-v1.js','library.json','index.html','404.html','profile-v1.css','booking.css','booking.js','growth.svg','robots.txt','sitemap.xml',
         'assets/site-images/07_WEB/logo-192.webp',
         'assets/fonts/vazirmatn-arabic.woff2',
         'assets/site-images/04_BRAND/about-bahar-real-photo-transparent.png',
         'start/index.html']
files.extend(f'assets/site-images/07_WEB/art-{name}.svg'
             for name in ('reflect', 'steps', 'magazine'))
for route in ('about','coaching','faq','contact','privacy','terms'):
    files.extend([route+'.html',route+'/index.html'])
with ZipFile(root.parent/'baharkamaly-site.zip','w',ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root/name,name)

editor = (root/'tools/editor.html').read_text()
entries = (root/'library.json').read_text().replace('<', r'\u003c')
(root.parent/'bahar-editor.html').write_text(editor.replace('id="initial">[]', 'id="initial">'+entries))
