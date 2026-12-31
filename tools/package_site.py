"""Build the personal site without legacy journal sources or generators."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
files = ['index.html','404.html','profile-v1.css','profile-v1.js','robots.txt','sitemap.xml',
         'assets/site-images/07_WEB/logo-192.webp',
         'assets/fonts/vazirmatn-arabic.woff2',
         'assets/site-images/04_BRAND/about-bahar-real-photo-transparent.png',
         'start/index.html']
for route in ('about','coaching','faq','contact','privacy','terms'):
    files.extend([route+'.html',route+'/index.html'])
with ZipFile(root.parent/'baharkamaly-site.zip','w',ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root/name,name)
