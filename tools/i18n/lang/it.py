# Italian. Strings are in data/it.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "it", "it", "it_IT"
NAME, EN_NAME = "Italiano", "Italian"
NAMES = {"en": "Inglese", "pt": "Portoghese", "es": "Spagnolo", "fr": "Francese", "de": "Tedesco", "it": "Italiano",
         "nl": "Olandese", "ja": "Giapponese", "ko": "Coreano", "zh": "Cinese"}
UI = {"language": "Lingua", "find": "Cerca una lingua", "placeholder": "Digita una lettera…", "none": "Nessuna lingua inizia così."}
JS = {"scores": ["Velocità", "Accessi­bilità", "Buone pratiche"], "scoresLabel": "Punteggi Google Lighthouse su mobile",
      "try": "Prova dal vivo", "live": "sito dal vivo", "locale": "it-IT"}
HOUR = "{h}:00"
DAYS = {"Monday": "lunedì", "Tuesday": "martedì", "Wednesday": "mercoledì", "Thursday": "giovedì", "Friday": "venerdì", "Saturday": "sabato", "Sunday": "domenica",
        "Mon": "lun", "Tue": "mar", "Wed": "mer", "Thu": "gio", "Fri": "ven", "Sat": "sab", "Sun": "dom"}
MONTHS = {"January": "gennaio", "February": "febbraio", "March": "marzo", "April": "aprile", "May": "maggio", "June": "giugno", "July": "luglio",
          "August": "agosto", "September": "settembre", "October": "ottobre", "November": "novembre", "December": "dicembre",
          "Jan": "gen", "Feb": "feb", "Mar": "mar", "Apr": "apr", "Jun": "giu", "Jul": "lug", "Aug": "ago", "Sep": "set", "Oct": "ott", "Nov": "nov", "Dec": "dic"}
DATE_RE = [[r"\bTomorrow\b", "Domani"], [r"\btomorrow\b", "domani"], [r"\btoday\b", "oggi"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"Aperto ora · fino alle \1"],
  [r"^Opens today at (.+)$", r"Apre oggi alle \1"],
  [r"^Closed · opens today at (.+)$", r"Chiuso · apre oggi alle \1"],
  [r"^Closed · opens tomorrow at (.+)$", r"Chiuso · apre domani alle \1"],
  [r"^Closed now · opens tomorrow at (.+)$", r"Ora chiuso · apre domani alle \1"],
  [r"^Closed now · opens (\w+) at (.+)$", r"Ora chiuso · apre \1 alle \2"],
  [r"^Open now$", "Aperto ora"],
  [r"· today", "· oggi"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"Grazie, \1! Il tuo tavolo per \2 il \3 alle \4 è richiesto. Confermeremo via e-mail."]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"Prenotato, \1! \2 il \3 alle \4. Ti manderemo un promemoria via SMS il giorno prima."]],
 "vanilla": [
  [r"^1 tier · ", "1 piano · "], [r"^(\d) tiers · ", r"\1 piani · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with ", r"base \1 con "],
  [r"base Vanilla", "base alla vaniglia"], [r"base Chocolate", "base al cioccolato"],
  [r"base Red velvet", "base red velvet"], [r"base Pistachio", "base al pistacchio"],
  [r"con fresh cream", "con panna fresca"], [r"con chocolate ganache", "con ganache al cioccolato"],
  [r"con salted caramel", "con caramello salato"], [r"con berry", "con frutti di bosco"],
  [r" · caramel drip$", " · colata di caramello"], [r" · chocolate drip$", " · colata di cioccolato"], [r" · gold drip$", " · colata dorata"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"Mi piace: \2, \3 mi piace"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"Grazie, \1! Tocca qui per inviare la richiesta e ti risponderemo con idee e un prezzo."],
  [r"^Thank you, (.+)!$", r"Grazie, \1!"],
  [r"^Tap here to send your request$", "Tocca qui per inviare la richiesta"],
  [r"^and we'll reply with ideas and a price\.$", "e ti risponderemo con idee e un prezzo."]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"Richiesta \1 per \2 il \3"]],
}
