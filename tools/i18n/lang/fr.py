# French. Strings are in data/fr.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "fr", "fr", "fr_FR"
NAME, EN_NAME = "Français", "French"
NAMES = {"en": "Anglais", "pt": "Portugais", "es": "Espagnol", "fr": "Français", "de": "Allemand", "it": "Italien",
         "nl": "Néerlandais", "ja": "Japonais", "ko": "Coréen", "zh": "Chinois"}
UI = {"language": "Langue", "find": "Trouver une langue", "placeholder": "Tapez une lettre…", "none": "Aucune langue ne commence ainsi."}
JS = {"scores": ["Vitesse", "Accessi­bilité", "Bonnes pratiques"], "scoresLabel": "Scores Google Lighthouse sur mobile",
      "try": "Essayer en direct", "live": "site en direct", "locale": "fr-FR"}
HOUR = "{h} h"
DAYS = {"Monday": "lundi", "Tuesday": "mardi", "Wednesday": "mercredi", "Thursday": "jeudi", "Friday": "vendredi", "Saturday": "samedi", "Sunday": "dimanche",
        "Mon": "lun.", "Tue": "mar.", "Wed": "mer.", "Thu": "jeu.", "Fri": "ven.", "Sat": "sam.", "Sun": "dim."}
MONTHS = {"January": "janvier", "February": "février", "March": "mars", "April": "avril", "May": "mai", "June": "juin", "July": "juillet",
          "August": "août", "September": "septembre", "October": "octobre", "November": "novembre", "December": "décembre",
          "Jan": "janv.", "Feb": "févr.", "Mar": "mars", "Apr": "avr.", "Jun": "juin", "Jul": "juil.", "Aug": "août", "Sep": "sept.", "Oct": "oct.", "Nov": "nov.", "Dec": "déc."}
DATE_RE = [[r"\bTomorrow\b", "Demain"], [r"\btomorrow\b", "demain"], [r"\btoday\b", "aujourd'hui"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"Ouvert · jusqu'à \1"],
  [r"^Opens today at (.+)$", r"Ouvre aujourd'hui à \1"],
  [r"^Closed · opens today at (.+)$", r"Fermé · ouvre aujourd'hui à \1"],
  [r"^Closed · opens tomorrow at (.+)$", r"Fermé · ouvre demain à \1"],
  [r"^Closed now · opens tomorrow at (.+)$", r"Fermé · ouvre demain à \1"],
  [r"^Closed now · opens (\w+) at (.+)$", r"Fermé · ouvre \1 à \2"],
  [r"^Open now$", "Ouvert"],
  [r"· today", "· aujourd'hui"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"Merci, \1 ! Votre table pour \2 le \3 à \4 est demandée. Nous confirmerons par e-mail."]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"C'est réservé, \1 ! \2 le \3 à \4. Nous vous enverrons un rappel par SMS la veille."]],
 "vanilla": [
  [r"^1 tier · ", "1 étage · "], [r"^(\d) tiers · ", r"\1 étages · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with ", r"génoise \1, "],
  [r"génoise Vanilla", "génoise vanille"], [r"génoise Chocolate", "génoise chocolat"],
  [r"génoise Red velvet", "génoise red velvet"], [r"génoise Pistachio", "génoise pistache"],
  [r", fresh cream", ", crème fraîche"], [r", chocolate ganache", ", ganache au chocolat"],
  [r", salted caramel", ", caramel salé"], [r", berry", ", fruits rouges"],
  [r" · caramel drip$", " · coulis de caramel"], [r" · chocolate drip$", " · coulis de chocolat"], [r" · gold drip$", " · coulis doré"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"J'aime : \2, \3 j'aime"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"Merci, \1 ! Touchez ici pour envoyer votre demande et nous répondrons avec des idées et un prix."],
  [r"^Thank you, (.+)!$", r"Merci, \1 !"],
  [r"^Tap here to send your request$", "Touchez ici pour envoyer votre demande"],
  [r"^and we'll reply with ideas and a price\.$", "et nous répondrons avec des idées et un prix."]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"Demande \1 pour \2 le \3"]],
}
