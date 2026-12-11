#!/usr/bin/env python3
"""Publish only the four existing noindex Firebase review sites from GitHub.
Dry-run by default; --apply is required to create releases. No credentials stored.
"""
import argparse, base64, concurrent.futures, gzip, hashlib, json, os, re, shutil
import subprocess, time, urllib.error, urllib.parse, urllib.request

PROJECT = "costa-brava-refit-b7-2026"
REPO = "belentani7/costa-brava-refit"
TARGETS = {
    "catamaran-costa-brava-b7": ("main", "catamaran"),
    "despedidas-costa-brava-b7": ("main", "despedidas"),
    "catamaran-editorial-b7": ("v7-editorial-alternative", "catamaran"),
    "despedidas-editorial-b7": ("v7-editorial-alternative", "despedidas"),
}
LANGS = "es ca en fr de it pt nl pl cs ru".split()
EXTS = {".html",".css",".js",".json",".webp",".svg",".txt",".xml",".png",".jpg",".jpeg",".avif"}
GH = "https://api.github.com/repos/" + REPO
FB = "https://firebasehosting.googleapis.com/v1beta1/"
HEADERS = {
    "X-Robots-Tag":"noindex, nofollow, noarchive",
    "X-Content-Type-Options":"nosniff",
    "Referrer-Policy":"strict-origin-when-cross-origin",
    "Permissions-Policy":"camera=(), microphone=(), geolocation=()",
    "X-Frame-Options":"SAMEORIGIN",
    "Content-Security-Policy":"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'",
    "Cache-Control":"no-cache",
}
def cli(name, *args):
    exe=shutil.which(name) or shutil.which(name+".cmd")
    if not exe: raise RuntimeError(name+" CLI unavailable")
    return subprocess.check_output([exe,*args],text=True,timeout=90).strip()
def request(url, token, method="GET", body=None, raw=False, google=False):
    parsed=urllib.parse.urlsplit(url)
    allowed={"firebasehosting.googleapis.com","upload-firebasehosting.googleapis.com"} if google else {"api.github.com"}
    if parsed.scheme!="https" or parsed.hostname not in allowed: raise RuntimeError("Unexpected API origin")
    headers={"Authorization":"Bearer "+token,"User-Agent":"CostaBrava-Preview-Deploy"}
    if google: headers["x-goog-user-project"]=PROJECT
    else: headers["Accept"]="application/vnd.github+json"
    payload=None
    if raw: payload=body;headers["Content-Type"]="application/octet-stream"
    elif body is not None: payload=json.dumps(body).encode();headers["Content-Type"]="application/json"
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,data=payload,headers=headers,method=method),timeout=90) as r:
                d=r.read()
                return {} if raw or not d else json.loads(d)
        except urllib.error.HTTPError as e:
            if e.code not in (429,500,502,503,504) or attempt==2:
                raise RuntimeError(f"{method} {parsed.path}: HTTP {e.code}") from None
        except (TimeoutError,urllib.error.URLError):
            if attempt==2:raise RuntimeError(f"Network error: {parsed.path}") from None
        time.sleep(2**attempt)
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--site",choices=TARGETS,action="append")
    args=parser.parse_args()
    selected=args.site or list(TARGETS)
    gh=cli("gh","auth","token")
    def github(path):return request(GH+path,gh)
    assert github("")["private"],"Repository is not private"
    cache={}
    branch_data={}
    for branch in {TARGETS[s][0] for s in selected}:
        head=github("/git/ref/heads/"+urllib.parse.quote(branch,safe=""))["object"]["sha"]
        tree=github("/git/commits/"+head)["tree"]["sha"]
        listing=github("/git/trees/"+tree+"?recursive=1")
        if listing.get("truncated"):raise RuntimeError("Incomplete source tree")
        branch_data[branch]=(head,listing["tree"])
    def get_blob(sha):
        if sha not in cache:
            obj=github("/git/blobs/"+sha)
            if obj.get("encoding")!="base64":raise RuntimeError("Unexpected blob encoding")
            data=base64.b64decode(obj["content"])
            if hashlib.sha1(("blob "+str(len(data))+"\0").encode()+data).hexdigest()!=sha:raise RuntimeError("Blob hash mismatch")
            cache[sha]=data
        return cache[sha]
    packages={}
    for site in selected:
        branch,brand=TARGETS[site];head,tree=branch_data[branch]
        prefix="apps/"+brand+"/"; files={}
        for entry in tree:
            path=entry["path"]
            if entry["type"]!="blob" or not path.startswith(prefix):continue
            rel=path[len(prefix):]
            if any(part.startswith(".") for part in rel.split("/")) or rel in ("vercel.json","sitemap.xml"):continue
            ext=os.path.splitext(rel)[1].lower()
            if ext not in EXTS:continue
            if ext==".json" and rel!="booking-config.json":raise RuntimeError("Unexpected JSON "+rel)
            if ext==".txt" and rel!="robots.txt":continue
            if entry["mode"]!="100644":raise RuntimeError("Unexpected file mode")
            files["/"+rel]=get_blob(entry["sha"])
        assert len(files)>=100 and all("/"+l+"/index.html" in files for l in LANGS)
        assert "/404.html" in files and "/assets/gsap-motion.js" in files
        for path,data in files.items():
            if path.endswith(".html"):
                assert b"noindex" in data
                if path!="/404.html":
                    assert b"cb-seo-schema" in data and b"hreflang=" in data and site.encode() in data
        assert b"SplitText.create" in files["/assets/max.js"]
        assert b"GSAP 3.15.1" in files["/assets/gsap-motion.js"]
        assert b"Allow: /" in files["/robots.txt"] and b"Disallow: /" not in files["/robots.txt"]
        packages[site]=(head,files)
        print("VALIDATED",site,head,len(files),flush=True)
    if not args.apply:
        print("DRY RUN ONLY: no cloud changes made")
        return
    if cli("gcloud","billing","projects","describe",PROJECT,"--format=value(billingEnabled)","--quiet").lower()!="false":
        raise RuntimeError("Billing is not verified disabled")
    token=cli("gcloud","auth","print-access-token","--quiet")
    def firebase(path,method="GET",body=None,raw=False):
        return request(path if path.startswith("https://") else FB+path,token,method,body,raw,True)
    sites={x["name"].split("/")[-1]:x for x in firebase("projects/"+PROJECT+"/sites").get("sites",[])}
    if not all(s in sites for s in selected):raise RuntimeError("An existing preview site is missing; will not create sites")
    for site in selected:
        head,files=packages[site]; branch=TARGETS[site][0]
        if github("/git/ref/heads/"+branch)["object"]["sha"]!=head:raise RuntimeError("Branch changed since verification")
        hashes={};blobs={}
        for path,data in files.items():
            packed=gzip.compress(data,compresslevel=6,mtime=0);h=hashlib.sha256(packed).hexdigest()
            hashes[path]=h;blobs[h]=packed
        version=firebase("sites/"+site+"/versions","POST",{"config":{"headers":[{"glob":"**","headers":HEADERS}]}})
        name=version["name"]
        need=firebase(name+":populateFiles","POST",{"files":hashes})
        upload=need["uploadUrl"]
        if not upload.startswith("https://upload-firebasehosting.googleapis.com/"):raise RuntimeError("Unexpected upload origin")
        required=need.get("uploadRequiredHashes",[])
        def put(h):firebase(upload+"/"+h,"POST",blobs[h],True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(put,required))
        assert firebase(name+"?update_mask=status","PATCH",{"status":"FINALIZED"})["status"]=="FINALIZED"
        if github("/git/ref/heads/"+branch)["object"]["sha"]!=head:raise RuntimeError("Branch advanced before release")
        release=firebase("sites/"+site+"/releases?"+urllib.parse.urlencode({"versionName":name}),"POST",{"message":"Motion and Google Ready review "+head[:12]})
        assert release["version"]["name"]==name
        base=sites[site]["defaultUrl"]
        if base!="https://"+site+".web.app":raise RuntimeError("Unexpected preview URL")
        checks=["/"]+["/"+l+"/index.html" for l in LANGS]+["/assets/max.js","/assets/gsap-motion.js","/assets/chat-engine.js","/robots.txt"]
        for path in checks:
            for attempt in range(5):
                try:
                    with urllib.request.urlopen(urllib.request.Request(base+path,headers={"Cache-Control":"no-cache"}),timeout=25) as r:
                        data=r.read()
                        assert r.status==200
                        assert hashlib.sha256(data).digest()==hashlib.sha256(files["/index.html" if path=="/" else path]).digest()
                        assert "noindex" in r.headers.get("X-Robots-Tag","")
                    break
                except Exception:
                    if attempt==4:raise RuntimeError("Readback failed "+site+path) from None
                    time.sleep(3)
        print("VERIFIED",base,name,len(files),len(checks),flush=True)
if __name__=="__main__":main()
