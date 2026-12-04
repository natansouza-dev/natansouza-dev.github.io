# German. Strings are in data/de.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "de", "de", "de_DE"
NAME, EN_NAME = "Deutsch", "German"
NAMES = {"en": "Englisch", "pt": "Portugiesisch", "es": "Spanisch", "fr": "Französisch", "de": "Deutsch", "it": "Italienisch",
         "nl": "Niederländisch", "ja": "Japanisch", "ko": "Koreanisch", "zh": "Chinesisch"}
UI = {"language": "Sprache", "find": "Sprache suchen", "placeholder": "Buchstaben tippen…", "none": "Keine Sprache beginnt so."}
JS = {"scores": ["Tempo", "Barriere­freiheit", "Best Practices"], "scoresLabel": "Google-Lighthouse-Werte auf dem Handy",
      "try": "Live ausprobieren", "live": "Live-Website", "locale": "de-DE"}
HOUR = "{h} Uhr"
DAYS = {"Monday": "Montag", "Tuesday": "Dienstag", "Wednesday": "Mittwoch", "Thursday": "Donnerstag", "Friday": "Freitag", "Saturday": "Samstag", "Sunday": "Sonntag",
        "Mon": "Mo", "Tue": "Di", "Wed": "Mi", "Thu": "Do", "Fri": "Fr", "Sat": "Sa", "Sun": "So"}
MONTHS = {"January": "Januar", "February": "Februar", "March": "März", "April": "April", "May": "Mai", "June": "Juni", "July": "Juli",
          "August": "August", "September": "September", "October": "Oktober", "November": "November", "December": "Dezember",
          "Jan": "Jan.", "Feb": "Feb.", "Mar": "März", "Apr": "Apr.", "Jun": "Juni", "Jul": "Juli", "Aug": "Aug.", "Sep": "Sept.", "Oct": "Okt.", "Nov": "Nov.", "Dec": "Dez."}
DATE_RE = [[r"\b(\d{1,2}) (Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jan\.|Feb\.|Apr\.|Aug\.|Sept\.|Okt\.|Nov\.|Dez\.)", r"\1. \2"],
           [r"\bTomorrow\b", "Morgen"], [r"\btomorrow\b", "morgen"], [r"\btoday\b", "heute"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"Jetzt geöffnet · bis \1"],
  [r"^Opens today at (.+)$", r"Öffnet heute um \1"],
  [r"^Closed · opens today at (.+)$", r"Geschlossen · öffnet heute um \1"],
  [r"^Closed · opens tomorrow at (.+)$", r"Geschlossen · öffnet morgen um \1"],
  [r"^Closed now · opens tomorrow at (.+)$", r"Jetzt geschlossen · öffnet morgen um \1"],
  [r"^Closed now · opens (\w+) at (.+)$", r"Jetzt geschlossen · öffnet \1 um \2"],
  [r"^Open now$", "Jetzt geöffnet"],
  [r"· today", "· heute"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"Danke, \1! Dein Tisch für \2 am \3 um \4 ist angefragt. Wir bestätigen per E-Mail."]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"Gebucht, \1! \2 am \3 um \4. Am Vortag schicken wir dir eine Erinnerung per SMS."]],
 "vanilla": [
  [r"^1 tier · ", "1 Etage · "], [r"^(\d) tiers · ", r"\1 Etagen · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with ", r"\1-Boden mit "],
  [r"Vanilla-Boden", "Vanille-Boden"], [r"Chocolate-Boden", "Schokoladen-Boden"],
  [r"Red velvet-Boden", "Red-Velvet-Boden"], [r"Pistachio-Boden", "Pistazien-Boden"],
  [r"mit fresh cream", "mit frischer Sahne"], [r"mit chocolate ganache", "mit Schokoladen-Ganache"],
  [r"mit salted caramel", "mit Salzkaramell"], [r"mit berry", "mit Beeren"],
  [r" · caramel drip$", " · Karamell-Drip"], [r" · chocolate drip$", " · Schokoladen-Drip"], [r" · gold drip$", " · Gold-Drip"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"Gefällt mir: \2, \3 Likes"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"Danke, \1! Tippe hier, um deine Anfrage zu senden, und wir antworten mit Ideen und einem Preis."],
  [r"^Thank you, (.+)!$", r"Danke, \1!"],
  [r"^Tap here to send your request$", "Tippe hier, um deine Anfrage zu senden"],
  [r"^and we'll reply with ideas and a price\.$", "und wir antworten mit Ideen und einem Preis."]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"Anfrage \1 für \2 am \3"]],
}
