"""Relève le montant récolté affiché sur chaque cagnotte de la liste et l'enregistre dans jauges.json."""
import json, re, sys, time, urllib.request
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
FICHIER = RACINE / "jauges.json"

codes = re.findall(r'data-c="(\w+)"', (RACINE / "liste-de-mariage-v2.html").read_text("utf-8"))
avant = json.loads(FICHIER.read_text()) if FICHIER.exists() else {}
recu, erreurs = {}, []

for n, code in enumerate(codes):
    if n:
        time.sleep(2)
    try:
        req = urllib.request.Request(f"https://www.onparticipe.fr/c/{code}", headers={"User-Agent": "jauges-liste-de-mariage/1.0"})
        page = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")
        centimes = re.search(r"centsAnimation\((\d+), *'kitty-block-amount-value'\)", page)
        if not centimes:
            raise ValueError("montant introuvable sur la page")
        euros = int(centimes[1]) / 100
        recu[code] = int(euros) if euros.is_integer() else euros
    except Exception as e:
        erreurs.append(f"{code} : {e}")
        if code in avant:
            recu[code] = avant[code]  # on garde le dernier montant connu

if recu != avant:
    FICHIER.write_text(json.dumps(recu, indent=2) + "\n")
print(f"{len(codes) - len(erreurs)} cagnottes relevées sur {len(codes)}", recu)
if erreurs:
    sys.exit("Échecs :\n" + "\n".join(erreurs))
