# Hotel Duca degli Abruzzi — nuovo sito

È un sito statico **bilingue (IT/EN)**: HTML semantico, CSS e JavaScript senza librerie. Ci sono 7 pagine per lingua e una 404.

```
IT                        EN                      contenuto
/                         /en/                    Home: hero, benvenuto, esperienze, camere, recensioni, FAQ
/all-inclusive/           /en/all-inclusive/      formula, cosa comprende, #ristorante, non inclusi, servizi extra, FAQ
/family-hotel/            /en/family-hotel/       Famiglie: servizi family, #animazione, #game (Game Experience)
/spiaggia-e-piscina/      /en/beach-and-pool/     #spiaggia e Open Bar, noleggi, #piscina
/camere/                  /en/rooms/              4 tipologie, #offerte (Bimbi gratis), altre foto
/gallery/                 /en/gallery/            foto con filtri e lightbox
/contatti/                /en/contacts/           contatti, #dove-siamo (mappa), #preventivo (unico modulo)
```

I vecchi indirizzi del sito attuale (`/ristorante/`, `/animazione/`, `/virtual-room/`, `/open-bar-in-spiaggia/`, `/piscina-panoramica/`, `/offerte/`, `/dove-siamo/`, `/commenti/` e gli equivalenti `/en/`) fanno un **redirect permanente** alla sezione giusta. I redirect sono in `vercel.json`.

Il modulo preventivo è **solo nella pagina Contatti**. Le altre pagine chiudono con una riga minima, «Pronto a partire? → Richiedi un preventivo». Se dalla pagina Camere si clicca «Richiedi questa camera», la scelta arriva già scritta nelle note del modulo.

## Come si lavora
```
src/layout.html       testa, header, menu, icone, script: una volta sola; i testi fissi sono {{t:...}} (STRINGS in build.py)
src/partials/it|en/   blocchi comuni tradotti (preventivo, recensioni, cta, footer)
src/partials/hotel*.json  dati strutturati dell'hotel (hotel.en.json sovrascrive i testi in inglese)
src/pages/it|en/      una pagina per file, con <!--meta {...}--> in cima; "alt" = stessa pagina nell'altra lingua
assets/               css, js, logo (vengono copiati in site/)
build.py              genera site/ (anche sitemap.xml e robots.txt)
site/                 il sito pronto da pubblicare: non modificarlo a mano
```

Per rigenerare il sito: `python build.py`. Per l'anteprima c'è la configurazione `duca-abruzzi` in `.claude/launch.json` (porta 5210), oppure:

```
python -m http.server 5210 --directory duca-abruzzi/site
```

Il build si ferma con un errore se una pagina ha un `alt` che non esiste nell'altra lingua o se rimane un segnaposto non sostituito. Ai link di CSS e JS aggiunge una versione automatica (`?v=…`), così dopo ogni modifica i browser scaricano i file nuovi.

Il menu e le etichette di `main.js` (errori del form, età dei bambini, lightbox, newsletter) seguono la lingua di `<html lang>`. Il messaggio WhatsApp della versione inglese è scritto in inglese. Il telefono si scrive con il prefisso internazionale.

Nelle pagine, `{{img:nome-file.jpg}}` diventa l'URL completo della foto reale sul server dell'hotel. `{{crumbs}}` diventa il percorso «Home / Pagina».

## Linee morbide
- **Raggi.** Ci sono raggi di 12, 18, 28 e 40 px. Card, foto, form e FAQ sono arrotondati. I pulsanti sono a pillola. Le fasce sabbia, bianche e scure sono riquadri con gli angoli arrotondati. Gli hero hanno gli angoli inferiori arrotondati.
- **Ombre.** Sono calde e leggere, nel colore espresso, al posto dei bordi netti.
- **Barra mobile.** È una pillola sospesa in basso.

## Movimento (come su METODOS, tutto spento con «riduci movimento»)
- **Hero della home:** slideshow delle 5 foto reali con dissolvenza, zoom lento (Ken Burns) e indicatori che si riempiono. Il titolo entra parola per parola, il resto passa da sfocato a nitido.
- **Hero delle pagine interne:** stesso zoom lento e parallasse leggero allo scorrimento.
- **Entrate allo scorrimento:** i blocchi passano da sfocati a nitidi, uno dopo l'altro. Le foto si scoprono con una tendina morbida.
- **«Divertimento in famiglia»:** quattro pannelli che si impilano scorrendo (desktop). Quello sotto si rimpicciolisce e si scurisce.
- **Fasce di testo** che scorrono da sole, sotto l'hero e nel footer.
- **Recensioni** che scorrono in continuo. Si fermano al tocco e si trascinano col mouse.
- **Offerte su mobile:** carosello a trascinamento con card in 3D.
- **Card e pulsanti (desktop):** le card si inclinano con una luce che segue il puntatore e i pulsanti sono magnetici.
- **Contatori, slider e cambio pagina:** contatori animati (80 m, 100 %…) e slider delle camere con tendina e barra di avanzamento. Tra una pagina e l'altra c'è una dissolvenza morbida (View Transitions).
- **Header:** si compatta, si nasconde scendendo e ricompare salendo. Il menu mobile si apre a tendina.

## SEO / GEO
- **Ogni pagina:** title e description propri, canonical, hreflang IT/EN (URL `/en/...` del sito attuale), Open Graph e un solo `<h1>`.
- **JSON-LD:** in home c'è `Hotel` + `WebSite`. In ogni pagina ci sono `WebPage` (o `CollectionPage`/`ContactPage`) + `BreadcrumbList`. In home e in /all-inclusive/ c'è anche `FAQPage`. Il FAQPage **viene generato dal testo visibile**, quindi non può andare fuori sincrono.
- **Altri file:** `sitemap.xml` e `robots.txt` vengono generati a ogni build.

## Dati presi dal sito attuale
Pasti, Open Bar, servizi inclusi e non, prezzi dei servizi aggiuntivi, supplementi delle camere, Sala Dudù, club, Baby Menù dello chef Mirko, parcheggio, bici, telo mare, animali, noleggi in spiaggia e Virtual Playroom: tutto viene dalle pagine dell'attuale hotelducadegliabruzzi.it, letto il 29/11/2026.

## ⚠ Da verificare prima di andare online
1. **Immagini.** Sono caricate dal server dell'hotel. Per la produzione conviene scaricarle in `assets/img/` e convertirle in WebP/AVIF.
7. **Modulo preventivo.** Al clic su «Invia richiesta su WhatsApp» il sito apre WhatsApp verso il numero dell'hotel (+39 085 4450700) con tutta la richiesta già scritta. L'ospite deve solo premere Invia. Nessun dato passa da server o email. La newsletter è stata tolta perché non avrebbe una destinazione: al suo posto ci sono i link ai social e a WhatsApp.
8. **Testi in inglese.** Sono tradotti da me dai testi italiani: conviene una rilettura madrelingua prima della pubblicazione. Le recensioni restano citate in italiano, con un riassunto in inglese.
9. **Privacy e cookie.** Le pagine Privacy e Cookie policy restano quelle del sito attuale (link esterni).

## Solo dati veri (revisione del 29/11)
Ogni informazione del sito viene dalle pagine ufficiali di hotelducadegliabruzzi.it. Ho tolto tutto ciò che non c'era:
- **Valutazione e stelle:** il voto aggregato e le stelle delle recensioni.
- **Orari:** check-in e check-out.
- **Offerte inventate:** «Prenota Prima» e «Speciale All Inclusive». Resta solo «Bimbi gratis».
- **Cucina:** la FAQ e la nota su celiachia e intolleranze.
- **Percorsi:** i tempi di percorrenza.
- **Frasi senza fonte:** «100% family friendly» e la didascalia «Sala Dudù» su una foto che il sito non indica come Sala Dudù.
- **Dati strutturati:** fascia di prezzo e coordinate stimate.

Le foto delle camere seguono l'abbinamento della pagina Camere ufficiale. Le altre foto (hall, esterno con piscina sul tetto, camere senza tipologia indicata) vengono dalla gallery ufficiale e non sono attribuite a una tipologia.

## Design (v3, 03/12)
Lo stile è «quiet luxury»: palette del brand kit (avorio, espresso, un solo accento bordeaux), bordi sottili al posto delle ombre e molto spazio tra le sezioni.
- **Elementi:** header flottante in vetro con una pillola che scivola tra le voci del menu, hero incorniciato, etichette a pillola con un punto che pulsa.
- **Home:** fascia di numeri (solo dati verificati: 80 m, 100 m, 7 bevande, 5 posti letto), griglia a blocchi asimmetrica 7+5 / 5+7.
- **Interazioni:** alone di luce che segue il puntatore sulle schede, pulsanti con pressione e riflesso.
- **Chiusura:** grande blocco prima del footer e logotipo oversize nel footer.
- **Movimento:** Lenis (scorrimento morbido) e GSAP + ScrollTrigger (parallasse e uscita dell'hero), caricati da cdn.jsdelivr.net. Se non si caricano o con «riduci movimento», il sito funziona uguale, senza effetti.
