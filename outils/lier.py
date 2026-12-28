"""Relie des cadeaux à leur cagnotte dans liste-de-mariage-v2.html, après avoir vérifié titre et objectif.
Usage : python3 outils/lier.py "Titre du cadeau=CODE" ["Autre cadeau=CODE" ...]"""
import html, re, sys, time, urllib.request
from pathlib import Path

PAGE = Path(__file__).resolve().parent.parent / "liste-de-mariage-v2.html"
s = PAGE.read_text("utf-8")
net = lambda t: re.sub(r"\s+", " ", html.unescape(t).replace("’", "'")).strip()

for n, arg in enumerate(sys.argv[1:]):
    titre, code = arg.rsplit("=", 1)
    code = code.strip().rstrip("/").split("/c/")[-1]
    li = next((l for l in re.findall(r"<li [^\n]*</li>", s) if net(re.search(r"<h3>(.*?)</h3>", l)[1]) == net(titre)), None)
    if not li or not re.fullmatch(r"\w{8}", code):
        print("IGNORÉ, cadeau ou code inconnu :", arg); continue
    if f'data-c="{code}"' in s:
        print("déjà relié" if f'data-c="{code}"' in li else "IGNORÉ, code déjà pris par un autre cadeau", ":", arg); continue
    if n: time.sleep(1)
    req = urllib.request.Request(f"https://www.onparticipe.fr/c/{code}", headers={"User-Agent": "jauges-liste-de-mariage/1.0"})
    p = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")
    nom = net(re.search(r"<title>(.*?)</title>", p, re.S)[1]).removesuffix(" - OnParticipe")
    objectif = re.search(r"kitty-block-amount-value.*?sur\s+([\d\s\u202f\xa0]+)", p, re.S)
    objectif = int(re.sub(r"\D", "", objectif[1])) if objectif else None
    prix = int(re.search(r'data-prix="(\d+)"', li)[1])
    if nom != net(titre): print(f"ATTENTION, la cagnotte s'appelle « {nom} »")
    if objectif != prix: print(f"ATTENTION, objectif {objectif} € sur la cagnotte, {prix} € sur le site")
    neuf = re.sub(r'^<li (?:data-c="\w+" )?', f'<li data-c="{code}" ', li)
    neuf = re.sub(r'><a(?: href="[^"]*" target="_blank" rel="noopener")?><span class="im">', f'><a href="https://www.onparticipe.fr/c/{code}/participe" target="_blank" rel="noopener"><span class="im">', neuf)
    s = s.replace(li, neuf.replace("<span>Bientôt</span>", "<span>Participer</span>"))
    print("relié :", titre, code, f"({nom}, {objectif} €)")
PAGE.write_text(s, "utf-8")
