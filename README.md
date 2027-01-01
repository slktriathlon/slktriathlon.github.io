# SLK Oxelösund – hemsida

En enda sida, `index.html`, utan byggsteg eller beroenden. Bilder ligger i `bilder/` och typsnitt i `typsnitt/`.

- Resultatsidan ligger i `resultat/` och hämtar resultaten från klubbens kalkylark. Skriptets adress står i `resultat/config.js`. Skriptet självt och tidtagningsappen finns i projektet Tidtagen (perehall/tidtagen).
- Ändra text direkt i `index.html`. Sidan uppdateras någon minut efter att ändringen är sparad.
- Hemsidan syns i sökmotorer. Resultatsidan är dold med `noindex` i `resultat/index.html`. Spärra den inte i `robots.txt`, för då kan Google inte läsa `noindex`.
- `googleeaa693dd09f0fe94.html` visar Google Search Console att klubben äger sidan. Ta inte bort den.
