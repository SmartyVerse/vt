#!/usr/bin/env python3
"""Download the files the reference page uses that were not in use_asset.zip
(cover video, hero art, doves, scroll frame, seal, music, Poppins fonts ...),
save them to assets/remote/ and point index.html at the local copies.
Run once, with internet:   python3 fetch_missing_assets.py"""
import re, os, urllib.request, urllib.parse
HERE=os.path.dirname(os.path.abspath(__file__))
idx=os.path.join(HERE,"index.html")
html=open(idx,encoding="utf-8").read()
urls=set(re.findall(r'https://myinvitations\.io/wp-content/uploads/[^"\'\)\s&<>]+',html))
fonts=["Poppins-Regular","Poppins-Medium","Poppins-SemiBold","Poppins-Bold"]
jobs=[(u,"assets/remote/"+urllib.parse.unquote(u.rsplit("/",1)[1])) for u in sorted(urls)]
for f in fonts:
    jobs.append((f"https://myinvitations.io/wp-content/themes/my-invitations/fonts/{f}.woff2",f"assets/fonts/{f}.woff2"))
os.makedirs(os.path.join(HERE,"assets/remote"),exist_ok=True); os.makedirs(os.path.join(HERE,"assets/fonts"),exist_ok=True)
ok=0
for url,rel in jobs:
    dest=os.path.join(HERE,rel)
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"})
        with urllib.request.urlopen(req,timeout=60) as r, open(dest,"wb") as o: o.write(r.read())
        if url in urls: html=html.replace(url,rel)
        ok+=1; print("ok  ",rel)
    except Exception as e:
        print("FAIL",url,e)
open(idx,"w",encoding="utf-8").write(html)
print(f"{ok}/{len(jobs)} downloaded; index.html updated.")
