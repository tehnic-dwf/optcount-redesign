# Redesign optcount.com: inventarul designului actual

Am deschis optcount.com pe desktop și pe mobil și am citit pagina de start, foaia de stil și fișierele ei. Mai jos este tot ce am găsit, apoi pașii prin care îl salvez în proiect când aprobi planul. Direcția noului design nu este încă stabilită; o discutăm după acest pas.

## Ce am găsit pe site

### Culori

Marca (cinci culori):

| Rol | Cod |
|---|---|
| Bleumarin: titluri, butoane secundare pline, secțiuni închise | `#023047` |
| Albastru de marcă (inelul din logo) | `#219EBC` |
| Albastru închis: linkuri, etichete | `#126985` |
| Albastru mediu: a doua linie din titlul principal | `#1783A0` |
| Bleu deschis | `#8ECAE6`, trepte `#B6E0F1`, `#D9F0F8`, `#EEF8FC` |
| Chihlimbar: doar butonul principal | `#FFB703` |
| Portocaliu: accent rar | `#FB8500` |

Suprafețe și text:

| Rol | Cod |
|---|---|
| Fundalul paginii | `#F1F6F9` (mai închis `#E6EEF3`) |
| Carduri | `#FFFFFF` |
| Umplutură discretă în carduri | `#F5F9FB` |
| Text curent | `#3F5968` |
| Text mic, legende | `#566D7B` |
| A doua linie gri din titluri | `#6C8391` |
| Linii | bleumarin 10% și 6%, `#CFD9DF`, margini de câmp `#7A8C97` |
| Bleumarin de card pe fundal închis | `#0B3C55`, `#0C5069` |
| Text pe bleumarin | `#C9DBE5`, `#A9C3D1`, `#8FB3C6` |
| Fundalul subsolului | `#01202F` |

Stări: verde `#0F7A4F` pe `#E2F6EC`, roșu `#B4232A` pe `#FDE8E8`, galben `#8A5A00` pe `#FFF1CC`, albastru `#126985` pe `#E2F3F9`, violet `#4B3FC4` pe `#ECEBFD`.

Grafice: `#1B8FB3`, `#FB8500`, `#12B08A`, `#F2A600`, `#E84F8A`, `#6C5CE7`.

### Culoarea de acțiune (butonul principal)

- Fundal chihlimbar `#FFB703`, text bleumarin `#023047`, la trecerea cu mouse-ul `#F0A900`.
- Formă complet rotunjită, înălțime 44 px (54 px varianta mare din partea de sus a paginii), text Inter 600 de 15 px.
- Luciu fin sus și umbră chihlimbarie dedesubt; la trecerea cu mouse-ul urcă 1 px.
- Butonul secundar: alb, text bleumarin, contur fin. Al treilea: bleumarin plin cu text alb. Pe fundal închis, secundarul devine transparent cu contur alb.

### Fonturi

- Titluri: Plus Jakarta Sans, 800, spațiere strânsă (-0,03em). Titlul principal 38–58 px, titlurile de secțiune 30–44 px, subtitluri 20 px la 700.
- Text: Inter, 17 px, interlinie 1,6. Paragraful introductiv 19 px.
- Cod: JetBrains Mono.
- Toate trei sunt fișiere variabile găzduite pe site (latin și latin extins, deci cu diacritice românești).

### Forme, umbre, spațiere

- Colțuri: 8, 12, 14, 18, 22 px; butoane și etichete complet rotunjite; caseta finală de îndemn 28 px.
- Adâncime prin umbre moi bleumarin, nu prin contururi (trei trepte).
- Lățimea conținutului: cel mult 1240 px. Secțiuni cu 64–112 px sus și jos.
- Fundalul primei secțiuni: pete difuze de bleu, chihlimbar și verde peste fundalul paginii. Secțiunile închise: bleumarin cu pete de albastru și verde.

### Imagini și ilustrații

- Logo: semn rotund cu bifă (inel `#219EBC`, bifă `#FFB703`) plus numele „OptCount” scris cu Plus Jakarta Sans. Există și pictograme de 96 px și pentru iPhone.
- Ilustrațiile de produs nu sunt poze: sunt desenate direct în pagină (fereastra de browser cu bannerul demonstrativ, cardurile „Ask / Prove / Answer”, tabelul de semnale Google). Se refac ca elemente de pagină, nu se descarcă.
- Singura imagine propriu-zisă: prăjiturile-mascotă din bannerul de cookies al site-ului.
- Pictograme: sigla Google și steagul UE desenate în pagină, plus patru pictograme de linie (săgeată în jos, săgeată, plus, meniu).

### Antetul pe mobil și meniul burger

- Bară fixă sus, înaltă de 72 px, albă semitransparentă cu efect de sticlă și o linie fină dedesubt.
- Stânga: logo și nume. Dreapta: butonul chihlimbar „Start free”, apoi butonul de meniu.
- Butonul de meniu: cerc alb de 44 px cu contur fin și trei linii; când e deschis devine bleumarin cu linii albe.
- Meniul se deschide sub bară, pe toată lățimea, alb, cu colțurile de jos rotunjite și umbră; se derulează dacă e lung.
- Conținut: „Product” și „Solutions” (se desfac, cu săgeată care se rotește), „Pricing”, „Learn”, „Resources” (se desface). Rânduri cu Plus Jakarta Sans 700 de 17 px, separate de linii fine; în interior, grupuri cu etichetă mică gri.
- Jos, trei butoane pe toată lățimea: „Start free”, „Book a demo”, „Sign in”.
- Pe desktop: aceleași trei grupuri se deschid ca panouri late pe coloane, cu „Sign in”, „Book a demo” și „Start free” în dreapta.

### Secțiunile paginii de start, în ordine

1. Partea de sus: etichetă, titlu pe două culori, paragraf, două butoane, două repere (Google Consent Mode v2, date păstrate în UE), bannerul demonstrativ cu alegerea poziției, caseta „Check my website”.
2. „Ask, prove and answer”: trei carduri.
3. Google Consent Mode v2: tabel de semnale și lista de unelte.
4. Reguli fixe: șase rânduri care se desfac.
5. Platforma: nouă legături către funcții și patru tipuri de echipe.
6. Securitate și date: secțiune bleumarin cu patru carduri și trei legături.
7. Planuri: Free €0, Starter €9, Pro €29 (evidențiat pe bleumarin), Business €79, Enterprise la cerere.
8. Întrebări: patru întrebări.
9. Caseta finală de îndemn, bleumarin, cu cele două butoane.

### Subsolul

- Fundal `#01202F`, text bleu-gri, titluri de coloană albe.
- Prima coloană: logo, nume și fraza „Cookie consent for any website, with Google Consent Mode v2 built in.”
- Product (10 legături): Cookie banner, Custom banner design, Google Consent Mode v2, Script blocking, A/B tests and countries, Consent log, Cookie scanner, Cookie policy page, Reports, Data requests.
- Solutions (9): Any website, WordPress, Google Tag Manager, Marketing, Developers, Legal and privacy, Agencies, GDPR and ePrivacy, Romania: Law 506/2004.
- Resources (6): Install guide, Learn, Help centre, Website check, Pricing, System status.
- Company (3): Security and data, Contact, Plan a meeting.
- Legal (6): Privacy policy, Terms of service, Withdraw from the contract here, Cookie policy, Data processing agreement, Anti-spam policy.
- Linia de jos: „© 2026 OptCount” în stânga, „Cookie settings” în dreapta.
- Pe desktop: șase coloane. Pe mobil: logo pe toată lățimea, apoi legăturile pe două coloane.

## Ce fac după aprobare

1. Creez aplicația web în acest proiect (acum proiectul este gol).
2. Aduc fișierele de pe site: cele trei fonturi, logoul și pictogramele, imaginea mascotă.
3. Scriu regulile de design ale proiectului cu tot inventarul de mai sus (culori, fonturi, colțuri, umbre, butoane), ca fiecare pagină nouă să pornească de la ele.
4. Refac fidel antetul (desktop și mobil, cu meniul burger) și subsolul, ca bază a redesignului.
5. Pun o pagină de referință cu paleta, fonturile și butoanele, ca să le vezi laolaltă.
6. Verific în previzualizare pe desktop și pe mobil.

## Ce nu am verificat

- Doar pagina de start; celelalte pagini (prețuri, funcții, ghiduri) nu le-am deschis încă.
- Subsolul pe mobil l-am văzut parțial, acoperit de bannerul de cookies; așezarea pe două coloane este confirmată și din foaia de stil.
- Panourile de meniu de pe desktop le-am citit din structura paginii, nu dintr-o captură.

## De stabilit cu tine după acest pas

- Ce se schimbă în redesign: doar aspectul, sau și structura și textele.
- Ce pagini intră, pe lângă pagina de start.
- Dacă paleta și fonturile actuale rămân sau se schimbă.

## Detalii tehnice

- Sursa stilurilor: `https://optcount.com/assets/ui.css` (aprox. 224 KB), cu variabilele în `:root`.
- Fonturi: `/assets/fonts/{inter,plus-jakarta-sans,jetbrains-mono}-latin[-ext]-wght-normal.woff2`.
- Logo: `/assets/img/logo-mark.svg`; pictograme `icon-96.png`, `apple-touch-icon.png`.
- Praguri de lățime principale: 640, 768, 896, 960, 1024, 1200 px; meniul burger apare sub 1024 px.
- Meniul mobil este construit cu `details/summary`, fără cod suplimentar; în aplicația nouă îl refac ca element React cu aceeași înfățișare.
- Variabilele devin culori și fonturi de temă în `src/styles.css`; fonturile se încarcă local cu `@font-face`.
