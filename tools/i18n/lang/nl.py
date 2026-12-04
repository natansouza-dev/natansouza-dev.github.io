# Dutch. Strings are in data/nl.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "nl", "nl", "nl_NL"
NAME, EN_NAME = "Nederlands", "Dutch"
NAMES = {"en": "Engels", "pt": "Portugees", "es": "Spaans", "fr": "Frans", "de": "Duits", "it": "Italiaans",
         "nl": "Nederlands", "ja": "Japans", "ko": "Koreaans", "zh": "Chinees"}
UI = {"language": "Taal", "find": "Zoek een taal", "placeholder": "Typ een letter…", "none": "Geen taal begint zo."}
JS = {"scores": ["Snelheid", "Toegan­kelijkheid", "Best practices"], "scoresLabel": "Google Lighthouse-scores op mobiel",
      "try": "Live proberen", "live": "live website", "locale": "nl-NL"}
HOUR = "{h}.00 uur"
DAYS = {"Monday": "maandag", "Tuesday": "dinsdag", "Wednesday": "woensdag", "Thursday": "donderdag", "Friday": "vrijdag", "Saturday": "zaterdag", "Sunday": "zondag",
        "Mon": "ma", "Tue": "di", "Wed": "wo", "Thu": "do", "Fri": "vr", "Sat": "za", "Sun": "zo"}
MONTHS = {"January": "januari", "February": "februari", "March": "maart", "April": "april", "May": "mei", "June": "juni", "July": "juli",
          "August": "augustus", "September": "september", "October": "oktober", "November": "november", "December": "december",
          "Jan": "jan", "Feb": "feb", "Mar": "mrt", "Apr": "apr", "Jun": "jun", "Jul": "jul", "Aug": "aug", "Sep": "sep", "Oct": "okt", "Nov": "nov", "Dec": "dec"}
DATE_RE = [[r"\bTomorrow\b", "Morgen"], [r"\btomorrow\b", "morgen"], [r"\btoday\b", "vandaag"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"Nu open · tot \1"],
  [r"^Opens today at (.+)$", r"Vandaag open om \1"],
  [r"^Closed · opens today at (.+)$", r"Gesloten · vandaag open om \1"],
  [r"^Closed · opens tomorrow at (.+)$", r"Gesloten · morgen open om \1"],
  [r"^Closed now · opens tomorrow at (.+)$", r"Nu gesloten · morgen open om \1"],
  [r"^Closed now · opens (\w+) at (.+)$", r"Nu gesloten · \1 open om \2"],
  [r"^Open now$", "Nu open"],
  [r"· today", "· vandaag"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"Bedankt, \1! Je tafel voor \2 op \3 om \4 is aangevraagd. We bevestigen per e-mail."]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"Geboekt, \1! \2 op \3 om \4. We sturen je de dag ervoor een herinnering per sms."]],
 "vanilla": [
  [r"^1 tier · ", "1 laag · "], [r"^(\d) tiers · ", r"\1 lagen · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with ", r"\1biscuit met "],
  [r"Vanillabiscuit", "vanillebiscuit"], [r"Chocolatebiscuit", "chocoladebiscuit"],
  [r"Red velvetbiscuit", "red velvet-biscuit"], [r"Pistachiobiscuit", "pistachebiscuit"],
  [r"met fresh cream", "met verse room"], [r"met chocolate ganache", "met chocoladeganache"],
  [r"met salted caramel", "met gezouten karamel"], [r"met berry", "met bessen"],
  [r" · caramel drip$", " · karameldrip"], [r" · chocolate drip$", " · chocoladedrip"], [r" · gold drip$", " · gouden drip"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"Vind ik leuk: \2, \3 likes"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"Bedankt, \1! Tik hier om je aanvraag te versturen en we antwoorden met ideeën en een prijs."],
  [r"^Thank you, (.+)!$", r"Bedankt, \1!"],
  [r"^Tap here to send your request$", "Tik hier om je aanvraag te versturen"],
  [r"^and we'll reply with ideas and a price\.$", "en we antwoorden met ideeën en een prijs."]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"Aanvraag \1 voor \2 op \3"]],
}
