# Hotel Duca degli Abruzzi — nuovo sito

È un sito statico **bilingue (IT/EN)**: HTML semantico, CSS e JavaScript senza librerie. Ha 14 pagine italiane, 14 inglesi e una 404. Ogni pagina sta **allo stesso indirizzo del sito attuale**, in tutte e due le lingue, così l'albero degli URL non cambia e non servono redirect.

```
/                       Home
/offerte/               Offerte
/all-inclusive/         All Inclusive – Tutto compreso   ┐
/family-hotel/          Family Hotel                     │
/open-bar-in-spiaggia/  Spiaggia & Open Bar              │ nel menu, raggruppate
/piscina-panoramica/    Piscina panoramica               │ sotto «Il soggiorno»
/animazione/            Animazione                       │
/virtual-room/          Game Experience                  ┘
/camere/                Camere
/ristorante/            Ristorante
/gallery/               Gallery (filtri + lightbox)
/dove-siamo/            Dove siamo (mappa + percorsi)
/contatti/              Contatti
/commenti/              Commenti e recensioni (link «Tutte le recensioni»)
/404.html               pagina non trovata (noindex)

/en/                    Home           /en/rooms/              Rooms
/en/offers/             Offers         /en/restaurant/         Restaurant
/en/all-inclusive/      All Inclusive  /en/entertainment/      Entertainment
/en/family-hotel/       Family Hotel   /en/virtual-room/       Game Experience
/en/open-bar-on-the-beach/  Beach & Open Bar                   /en/gallery/  Gallery
/en/panoramic-pool/     Panoramic Pool /en/our-location/       Our location
/en/contacts/           Contacts       /en/comments/           Reviews
```

Ogni pagina IT è collegata alla sua versione EN, e viceversa. Il collegamento passa per `hreflang` (con `x-default` sull'italiano), per il selettore IT | EN nella barra in alto, che porta alla stessa pagina nell'altra lingua, e per la sitemap con le alternative di lingua.

L'ordine dei blocchi segue quello del sito attuale. Ogni pagina ha prima il suo contenuto, poi i blocchi comuni: Offerte → Modulo di contatto → Dicono di noi → Newsletter → Footer.

## Come si lavora
```
src/layout.html       testa, header, menu, icone, script: una volta sola; i testi fissi sono {{t:...}} (STRINGS in build.py)
src/partials/it|en/   blocchi comuni tradotti (offerte, preventivo, recensioni, newsletter, footer)
src/partials/hotel*.json  dati strutturati dell'hotel (hotel.en.json sovrascrive i testi in inglese)
src/pages/it|en/      una pagina per file, con <!--meta {...}--> in cima; "alt" = stessa pagina nell'altra lingua
assets/               css, js, logo (vengono copiati in site/)
api/preventivo.js     funzione Vercel: preventivi e newsletter → email (Resend)
build.py              genera site/ (anche sitemap.xml e robots.txt)
site/                 il sito pronto da pubblicare: non modificarlo a mano
```

Per rigenerare il sito: `python build.py`. Per l'anteprima c'è la configurazione `duca-abruzzi` in `.claude/launch.json` (porta 5210), oppure:

```
python -m http.server 5210 --directory duca-abruzzi/site
```

Il build si ferma con un errore se una pagina ha un `alt` che non esiste nell'altra lingua o se rimane un segnaposto non sostituito. Ai link di CSS e JS aggiunge una versione automatica (`?v=…`), così dopo ogni modifica i browser scaricano i file nuovi.

Il menu e le etichette di `main.js` (errori del form, età dei bambini, lightbox, newsletter) seguono la lingua di `<html lang>`. Il modulo inglese manda all'hotel gli stessi valori di quello italiano (trattamento, «come ci hai conosciuto»), più il campo `lingua: en`. Il telefono si scrive con il prefisso internazionale.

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
2. **aggregateRating 4.2 / 500.** Sono i valori del brief, non verificati. Vanno sostituiti con i dati reali.
3. **Check-in 14:00 / check-out 10:00.** Il sito attuale non li pubblica.
4. **Offerte.** Il sito attuale pubblica solo «Bimbi gratis». «Prenota Prima» e «Speciale All Inclusive» sono testi di esempio.
5. **Dove siamo.** Tempi e percorsi sono indicativi e le coordinate geo sono approssimate.
6. **Celiachia.** La risposta rimanda al campo Note: va confermata con la cucina.
7. **Modulo preventivo e newsletter.** Arrivano per email tramite la funzione `api/preventivo.js` (Vercel) e il servizio Resend. Su Vercel servono due variabili: `PREVENTIVO_EMAIL` (chi riceve) e `RESEND_API_KEY` (chiave del proprio account Resend). Opzionale: `RESEND_FROM` dopo aver verificato un dominio su Resend. Il sito scrive "inviata" solo se l'email è partita davvero. Se l'invio non riesce propone WhatsApp con il messaggio già compilato verso lo 085 4450700. Nessun dato viene salvato.
8. **Testi in inglese.** Sono tradotti da me dai testi italiani: conviene una rilettura madrelingua prima della pubblicazione. Le recensioni restano citate in italiano, con un riassunto in inglese.
9. **Privacy e cookie.** Le pagine Privacy e Cookie policy restano quelle del sito attuale (link esterni).
