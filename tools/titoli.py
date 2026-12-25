"""Scarica i titoli del giorno per il gioco dei mimi e scrive titoli.json (solo libreria standard)."""
import collections
import datetime as dt
import html
import json
import pathlib
import re
import subprocess
import urllib.parse
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

def gnews(q):
    return "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": q + " when:7d", "hl": "it", "gl": "IT", "ceid": "IT:it"})

# Solo sezioni leggere: spettacoli, sport, cultura, scienza, tecnologia, costume.
FONTI = [
    ("Sky TG24", "https://tg24.sky.it/rss/tg24_spettacolo.xml"),
    ("Sky TG24", "https://tg24.sky.it/rss/tg24_scienze.xml"),
    ("Sky TG24", "https://tg24.sky.it/rss/tg24_lifestyle.xml"),
    ("Sky Sport", "https://sport.sky.it/rss/sport.xml"),
    ("la Repubblica", "https://www.repubblica.it/rss/spettacoli/rss2.0.xml"),
    ("Corriere della Sera", gnews("site:corriere.it/sport")),
    ("il Centro", gnews("site:ilcentro.it (mostra OR concerto OR festival OR teatro OR calcio)")),
    ("La Gazzetta dello Sport", "https://www.gazzetta.it/dynamic-feed/rss/section/last.xml"),
    ("Corriere dello Sport", "https://www.corrieredellosport.it/rss/calcio"),
    ("Il Sole 24 Ore", "https://www.ilsole24ore.com/rss/cultura.xml"),
    ("ANSA", "https://www.ansa.it/sito/notizie/cultura/cultura_rss.xml"),
    ("ANSA", "https://www.ansa.it/canale_lifestyle/notizie/lifestyle_rss.xml"),
    ("ANSA", "https://www.ansa.it/canale_viaggiart/it/notizie/viaggiart_rss.xml"),
    ("ANSA", "https://www.ansa.it/canale_terraegusto/notizie/terraegusto_rss.xml"),
    ("ANSA", "https://www.ansa.it/canale_scienza/notizie/scienza_rss.xml"),
    ("ANSA", "https://www.ansa.it/canale_ambiente/notizie/ambiente_rss.xml"),
    ("Sky TG24", "https://tg24.sky.it/rss/tg24_tecnologia.xml"),
]
# Ricerche su temi leggeri nelle stesse testate: i titoli senza nomi sono pochi, serve un bacino ampio.
TESTATE = {"Sky TG24": "tg24.sky.it", "la Repubblica": "repubblica.it", "Corriere della Sera": "corriere.it",
           "il Centro": "ilcentro.it", "La Gazzetta dello Sport": "gazzetta.it",
           "Corriere dello Sport": "corrieredellosport.it", "Il Sole 24 Ore": "ilsole24ore.com"}
TEMI = ["(animali OR cane OR gatto)", "(cucina OR ricetta OR cibo)", "(viaggio OR vacanze OR montagna)",
        "(festa OR regali OR albero)", "(bambini OR scuola OR gioco)", "(allenamento OR bicicletta OR palestra)"]
FONTI += [(nome, gnews(f"site:{sito} {tema}")) for nome, sito in TESTATE.items() for tema in TEMI]

SEZIONI_GAZZETTA = ("/Calcio/", "/Volley/", "/Tennis/", "/Basket/", "/Ciclismo/", "/Sport-Vari/", "/Formula-1/", "/Moto/", "/Nuoto/", "/Atletica/")

# Inizi di parola che escludono un titolo: cronaca nera, giustizia, guerra, malattie, finanza, politica, non-notizie.
VIETATI = r"""mort[oaie]\b|morire|muor|decess|uccis|uccid|omicid|assassin|suicid|cadaver|vittim|ferit|sangue|strage|
violen|stupr|abus[oi]|molest|aggred|aggress|accoltell|coltell|spar[aoò]|pistola|arrest|carcer|condann|process[oi]|indag|
inchiest|tribunal|giudi[cz]|procura|polizi|carabinier|denunc|truff|rapin|furt|ladr|droga|cocain|mafi|camorr|
sequestr|rapit|scompars|incident|schiant|travolt|annegat|incendi|crollo|alluvion|terremot|tragedi|dramma|choc|shock|
botte|rissa|insult|razzis|follia|testata|squalific|sospes|doping|guerra|bomb|missil|attentat|terroris|
tumor|cancro|malatt|ricover|ospedal|infart|lutto|funeral|addio|
borsa|spread|titol[oi] di stato|azioni\b|bilancio|banc[ah]|mutu[oi]|tass[ae]\b|inflazion|euro\b|milion|miliard|montepremi|
govern|ministr|meloni|schlein|salvini|trump|putin|elezion|
oroscopo|diretta|dove vedere|in tv|streaming|pagelle|probabili formazioni|orari|classifica|meteo|foto\b|video\b|comunicato|risultati|preview|share\b|porn|sesso|sessual|killer|lotto|superenalotto|estrazion|buongiorno|tutte le|condono|manovra|pension|obesit|burnout|rischio|disabilit|impres[ae]|aziend|sondaggio|prime pagine|rassegna"""
FILTRO = re.compile(r"(?<!\w)(?:" + VIETATI.replace("\n", "") + ")", re.I)


def pulisci(t):
    t = html.unescape(html.unescape(t or ""))
    t = re.sub(r"<[^>]+>", "", t)
    return re.sub(r"\s+", " ", t).strip()


PAROLA = re.compile(r"[^\W\d_]+")
VOCABOLARIO = collections.Counter()  # parole viste in minuscolo: sono nomi comuni, verbi, aggettivi
ARTICOLI = set("il lo la i gli le l un uno una in nel nella nei nelle dal dalla dai dalle per con come quando dove se ecco così tra fra su sul sulla sui sulle a al alla ai alle di da non c è ora più tutti tutto".split())


def senza_nomi(t):
    """Vero se il titolo non ha nomi propri, che non si possono mimare.
    Maiuscole ammesse solo a inizio frase e su parole che esistono anche in minuscolo."""
    inizio = True
    for m in re.finditer(r"[^\W_]+|[.:!?…]", t):
        w = m[0]
        if w in ".:!?…":
            inizio = True
            continue
        if any(c.isupper() for c in w):
            minuscola = w.lower()
            if not inizio or (len(w) > 1 and w.isupper()) or not (minuscola in ARTICOLI or VOCABOLARIO[minuscola] >= 3):
                return False
        inizio = False
    return True


def adatto(t):
    return 12 <= len(t) <= 45 and 3 <= len(t.split()) <= 7 and "?" not in t and "|" not in t and "%20" not in t and not re.search(r"\b\d+-\d+\b", t) and "€" not in t and not FILTRO.search(t)


MESI = dict(zip("gen feb mar apr mag giu lug ago set ott nov dic".split(),
                "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()))


def data_rss(s):
    """Sky scrive le date in italiano ("mar, 22 dic 2026 ..."): traduce il mese."""
    s = (s or "").split(",", 1)[-1].strip()
    return parsedate_to_datetime(re.sub(r"(?<=\d )[a-z]{3}(?= )", lambda m: MESI.get(m[0], m[0]), s))


def accorcia(t):
    """Se il titolo è lungo tiene la prima parte, fino a due punti, virgola o trattino."""
    if len(t) <= 45 and len(t.split()) <= 7:
        return t
    return re.split(r"\s*[:,;(]\s+|\s+[-–—]\s+|[.!]\s+", t, maxsplit=1)[0].strip(' "«»“”')


def leggi(fonte, url, limite):
    """Tutti i titoli recenti e adatti di un feed; raccoglie intanto il vocabolario."""
    # curl usa i certificati di sistema anche dove Python non li trova
    xml = subprocess.run(["curl", "-sSLf", "-m", "20", "-A", "Mozilla/5.0 (RSS reader)", url],
                         capture_output=True, check=True).stdout
    radice = ET.fromstring(xml)
    out = []
    for item in radice.iter("item"):
        t = pulisci(item.findtext("title"))
        for testo in (t, pulisci(item.findtext("description"))):
            VOCABOLARIO.update(w for w in PAROLA.findall(re.sub(r"\S*(?:://|www\.)\S*", " ", testo)) if w.islower())
        if "news.google.com" in url:
            t = t.rsplit(" - ", 1)[0]
        if "gazzetta" in url and not any(s in (item.findtext("link") or "") for s in SEZIONI_GAZZETTA):
            continue
        try:
            if data_rss(item.findtext("pubDate")) < limite:
                continue
        except (TypeError, ValueError):
            continue
        t = accorcia(t)
        if adatto(t):
            out.append({"titolo": t, "fonte": fonte})
    return out


def main():
    adesso = dt.datetime.now(dt.timezone.utc)
    candidati, titoli, visti = [], [], set()
    for fonte, url in FONTI:
        try:
            candidati += leggi(fonte, url, adesso - dt.timedelta(days=7))
        except Exception as e:  # una testata irraggiungibile non ferma le altre
            print("saltata", fonte, e)
    for x in candidati:  # il vocabolario è completo solo ora
        if x["titolo"].lower() not in visti and senza_nomi(x["titolo"]):
            visti.add(x["titolo"].lower())
            titoli.append(x)
    if len(titoli) < 20:
        raise SystemExit(f"Solo {len(titoli)} titoli: tengo il file precedente.")
    dest = pathlib.Path(__file__).resolve().parent.parent / "titoli.json"
    dest.write_text(json.dumps({"data": adesso.date().isoformat(), "titoli": titoli}, ensure_ascii=False, indent=0), encoding="utf-8")
    print(len(titoli), "titoli in", dest.name)


if __name__ == "__main__":
    main()
