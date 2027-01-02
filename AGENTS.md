# Guide för dig som hjälper till med slktriathlon.se

Gäller både människor och AI-verktyg. Om ditt verktyg inte läser filen själv, be det läsa `AGENTS.md` innan det ändrar något. Filen är offentlig, precis som allt annat i projektet.

## Det viktigaste

1. Det som sparas i `main` syns på slktriathlon.se inom någon minut. Det finns inget mellansteg.
2. Visa större ändringar för en människa innan de hamnar i `main`. AI-verktyg publicerar bara när personen de arbetar för har sagt ja.
3. Lägg aldrig medlemskoden, lösenord eller nycklar i projektet, och klistra inte in dem i en AI-tjänst.
4. Publicera bara bilder på personer som har sagt ja. För barn krävs vårdnadshavarens ja.
5. Hitta inte på fakta. Fråga klubben om datum, priser, banor och namn.

## Så här jobbar du

1. Hämta senaste versionen av `main`.
2. Gör ändringen i en egen gren.
3. Titta på sidan lokalt: kör `python3 -m http.server` i projektmappen och öppna http://localhost:8000.
4. Kontrollera i mobilbredd (360 och 375 px) och på dator (1280 px). Inget får sticka ut i sidled, och länkarna ska fungera.
5. Öppna en pull request med en bild på hur det blir. När någon annan har sagt ja slås den ihop med `main`.
6. Öppna slktriathlon.se och kontrollera att ändringen syns.

Rena stavfel och små textändringar som klubben har bett om får gå direkt till `main`. Blev något fel går det att backa med `git revert`. Skriv inte över historiken i `main`.

## Vad sidan ska vara

En tight och snyggt paketerad infosida. Nyheter hör hemma på Instagram och i Facebookgruppen.

- Håll sidan kort. Lägg detaljer bakom ett klick och ta hellre bort än lägg till.
- Skriv på svenska, kort och vänligt, så att även den som aldrig har provat förstår. Inga emojier eller hashtaggar.
- Samma uppgift kan stå på flera ställen. Sök igenom `index.html` innan du ändrar en tid, ett pris eller ett datum.

## Utseende

| Färg | Kod |
| --- | --- |
| Mörk botten och text | `#0a2428` |
| Orange | `#ff6a2b` |
| Havsgrön | `#2b6f6c` |
| Ljus bakgrund | `#eef2ee` |

- Rubriker: Barlow Condensed, fet kursiv, versaler. Övrig text: Barlow. Typsnitten ligger i `typsnitt/`.
- Raka hörn, inga skuggor och inga runda kort.
- Bilderna är egna foton med dämpade färger. Använd inte AI-skapade bilder på personer.

## Teknik

- Vanlig HTML, CSS och JavaScript, utan byggsteg, ramverk eller paket. Behåll det så.
- Text på sidan skrivs på svenska, kod och kodkommentarer på engelska.
- Förminska bilder innan du lägger in dem. Ange `alt` och `loading="lazy"`.

| Plats | Innehåll |
| --- | --- |
| `index.html` | Hela startsidan |
| `resultat/` | Resultat, cup, KM och rekord |
| `oxeloloppet/` | Separat utkast med egen design. Ändra det inte utan att fråga. |
| `bilder/`, `typsnitt/` | Bilder och typsnitt |

## Rör inte utan att fråga

- `CNAME`, `.nojekyll` och `google….html`. De behövs för adressen, publiceringen och Google.
- `noindex` i `resultat/index.html` och medlemskoden. Resultaten är dolda tills klubben bestämmer något annat.
- Adressen i `resultat/config.js`.
- Texten om personuppgifter på resultatsidan.

Resultaten ligger i klubbens kalkylark, inte här. Tillgång till projektet ger inte tillgång till kalkylarket.
