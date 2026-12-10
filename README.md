# Allikukivi Veinimõisa testikoopia

Avaliku veebilehe 10. detsembri 2026 seis brauseris testimiseks. Kaasas on 70 eesti- ja ingliskeelset lehte, kujundus, fotod ja fondid.

## Ava arvutis

Paki ZIP lahti. Käivita terminalis selles kaustas, kus asub `index.html`:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ava brauseris [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

## Muuda ja katseta

- Avalehe fail on `index.html` ja ingliskeelne avaleht on `en/index.html`.
- Poe fail on `pood/index.html`. Iga toote, blogiloo ja menüülehe kaust sisaldab oma `index.html`-faili.
- Välimust saad muuta failides `assets/site.css` ja `assets/test.css`. Fotod on kaustas `images/`.
- Poe filtrid, ostukorv, keelevalik ja testvormid töötavad brauseris. Testtellimus tühjendab testostukorvi. Vormid kuvavad kinnituse brauseris. Testi jaoks kasuta näidisandmeid.

See staatiline koopia pärineb saidi avalikest vaadetest. Päris saidi Next.js-i projekt, andmebaas, tellimused ja maksete seadistus asuvad eraldi. Testikassa ja broneeringu suunamine kontaktivormile on siin simulatsioonid. Siin tehtud muudatuste viimiseks päris veebilehele tuleb vastav muudatus teha ka selle lähteprojektis.

## Lisa hiljem GitHubi

Lisa ZIPi **sisu** repositooriumi juurkausta koos peidetud failiga `.nojekyll`. Avaldamiseks GitHub Pagesis vali **Settings → Pages → Deploy from a branch → main → /(root)**. Suhtelised lingid töötavad ka repositooriuminimega alamkataloogis.

GitHub Pagesi seadistus võib teha testilehe avalikuks. Hoia testimiseks mõeldud materjal privaatses keskkonnas, kui soovid ligipääsu piirata.
