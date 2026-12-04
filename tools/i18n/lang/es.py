# Spanish. Strings are in data/es.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "es", "es", "es_ES"
NAME, EN_NAME = "Español", "Spanish"
NAMES = {"en": "Inglés", "pt": "Portugués", "es": "Español", "fr": "Francés", "de": "Alemán", "it": "Italiano",
         "nl": "Neerlandés", "ja": "Japonés", "ko": "Coreano", "zh": "Chino"}
UI = {"language": "Idioma", "find": "Buscar un idioma", "placeholder": "Escribe una letra…", "none": "Ningún idioma empieza así."}
JS = {"scores": ["Velocidad", "Accesibi­lidad", "Buenas prácticas"], "scoresLabel": "Puntuaciones de Google Lighthouse en móvil",
      "try": "Probar en vivo", "live": "sitio en vivo", "locale": "es-ES"}
HOUR = "{h}:00"
DAYS = {"Monday": "lunes", "Tuesday": "martes", "Wednesday": "miércoles", "Thursday": "jueves", "Friday": "viernes", "Saturday": "sábado", "Sunday": "domingo",
        "Mon": "lun", "Tue": "mar", "Wed": "mié", "Thu": "jue", "Fri": "vie", "Sat": "sáb", "Sun": "dom"}
MONTHS = {"January": "enero", "February": "febrero", "March": "marzo", "April": "abril", "May": "mayo", "June": "junio", "July": "julio",
          "August": "agosto", "September": "septiembre", "October": "octubre", "November": "noviembre", "December": "diciembre",
          "Jan": "ene", "Feb": "feb", "Mar": "mar", "Apr": "abr", "Jun": "jun", "Jul": "jul", "Aug": "ago", "Sep": "sept", "Oct": "oct", "Nov": "nov", "Dec": "dic"}
DATE_RE = [[r"\b(\d{1,2}) (de )?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|jun|jul|ago|sept|oct|nov|dic)\b", r"\1 de \3"],
           [r"\bTomorrow\b", "Mañana"], [r"\btomorrow\b", "mañana"], [r"\btoday\b", "hoy"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"Abierto ahora · hasta las \1"],
  [r"^Opens today at (.+)$", r"Abre hoy a las \1"],
  [r"^Closed · opens today at (.+)$", r"Cerrado · abre hoy a las \1"],
  [r"^Closed · opens tomorrow at (.+)$", r"Cerrado · abre mañana a las \1"],
  [r"^Closed now · opens tomorrow at (.+)$", r"Cerrado ahora · abre mañana a las \1"],
  [r"^Closed now · opens (\w+) at (.+)$", r"Cerrado ahora · abre el \1 a las \2"],
  [r"^Open now$", "Abierto ahora"],
  [r"· today", "· hoy"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"¡Gracias, \1! Tu mesa para \2 el \3 a las \4 está solicitada. Te confirmaremos por e-mail."]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"¡Cita reservada, \1! \2 el \3 a las \4. Te enviaremos un recordatorio por SMS el día antes."]],
 "vanilla": [
  [r"^1 tier · ", "1 piso · "], [r"^(\d) tiers · ", r"\1 pisos · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with ", r"bizcocho \1 con "],
  [r"bizcocho Vanilla", "bizcocho de vainilla"], [r"bizcocho Chocolate", "bizcocho de chocolate"],
  [r"bizcocho Red velvet", "bizcocho red velvet"], [r"bizcocho Pistachio", "bizcocho de pistacho"],
  [r"con fresh cream", "con nata fresca"], [r"con chocolate ganache", "con ganache de chocolate"],
  [r"con salted caramel", "con caramelo salado"], [r"con berry", "con frutos rojos"],
  [r" · caramel drip$", " · chorreado de caramelo"], [r" · chocolate drip$", " · chorreado de chocolate"], [r" · gold drip$", " · chorreado dorado"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"Me gusta: \2, \3 me gusta"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"¡Gracias, \1! Toca aquí para enviar tu pedido y te responderemos con ideas y un precio."],
  [r"^Thank you, (.+)!$", r"¡Gracias, \1!"],
  [r"^Tap here to send your request$", "Toca aquí para enviar tu pedido"],
  [r"^and we'll reply with ideas and a price\.$", "y te responderemos con ideas y un precio."]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"Solicitud de \1 para \2 el \3"]],
}
