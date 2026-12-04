# Portuguese (Brazil). Strings are in data/pt.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "pt", "pt-BR", "pt_BR"
NAME, EN_NAME = "Português", "Portuguese"
# the ten languages, named in Portuguese
NAMES = {"en": "Inglês", "pt": "Português", "es": "Espanhol", "fr": "Francês", "de": "Alemão", "it": "Italiano",
         "nl": "Holandês", "ja": "Japonês", "ko": "Coreano", "zh": "Chinês"}
UI = {"language": "Idioma", "find": "Encontrar um idioma", "placeholder": "Digite uma letra…", "none": "Nenhum idioma começa assim."}
JS = {"scores": ["Velocidade", "Acessibi\u00adlidade", "Boas práticas"], "scoresLabel": "Notas do Google Lighthouse no celular",
      "try": "Ver ao vivo", "live": "site ao vivo", "locale": "pt-BR"}
# live view: clock, dates and sentences built from data
HOUR = "{h}h"
DAYS = {"Monday": "segunda", "Tuesday": "terça", "Wednesday": "quarta", "Thursday": "quinta", "Friday": "sexta", "Saturday": "sábado", "Sunday": "domingo",
        "Mon": "seg", "Tue": "ter", "Wed": "qua", "Thu": "qui", "Fri": "sex", "Sat": "sáb", "Sun": "dom"}
MONTHS = {"January": "janeiro", "February": "fevereiro", "March": "março", "April": "abril", "May": "maio", "June": "junho", "July": "julho",
          "August": "agosto", "September": "setembro", "October": "outubro", "November": "novembro", "December": "dezembro",
          "Jan": "jan", "Feb": "fev", "Mar": "mar", "Apr": "abr", "Jun": "jun", "Jul": "jul", "Aug": "ago", "Sep": "set", "Oct": "out", "Nov": "nov", "Dec": "dez"}
DATE_RE = [[r"\b(\d{1,2}) (de )?(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|jan|fev|mar|abr|jun|jul|ago|set|out|nov|dez)\b", r"\1 de \3"],
           [r"\bTomorrow\b", "Amanhã"], [r"\btomorrow\b", "amanhã"], [r"\btoday\b", "hoje"]]
RE = {
 "common": [
  [
   "^Open now · until (.+)$",
   "Aberto agora · até \\1"
  ],
  [
   "^Opens today at (.+)$",
   "Abre hoje às \\1"
  ],
  [
   "^Closed · opens today at (.+)$",
   "Fechado · abre hoje às \\1"
  ],
  [
   "^Closed · opens tomorrow at (.+)$",
   "Fechado · abre amanhã às \\1"
  ],
  [
   "^Closed now · opens tomorrow at (.+)$",
   "Fechado agora · abre amanhã às \\1"
  ],
  [
   "^Closed now · opens (\\w+) at (.+)$",
   "Fechado agora · abre \\1 às \\2"
  ],
  [
   "^Open now$",
   "Aberto agora"
  ],
  [
   "· today",
   "· hoje"
  ]
 ],
 "fogo": [
  [
   "^Thanks, (.+)! Your table for (\\d+) on (.+) at (.+) is requested\\. We'll confirm by email\\.$",
   "Obrigado, \\1! Sua mesa para \\2 em \\3 às \\4 foi pedida. Confirmamos por e-mail."
  ]
 ],
 "lumen": [
  [
   "^You're booked, (.+)! (.+) on (.+) at (.+)\\. We'll text you a reminder the day before\\.$",
   "Consulta marcada, \\1! \\2 em \\3 às \\4. Enviamos um lembrete por mensagem na véspera."
  ]
 ],
 "vanilla": [
  [
   "^1 tier · ",
   "1 andar · "
  ],
  [
   "^(\\d) tiers · ",
   "\\1 andares · "
  ],
  [
   "(Vanilla|Chocolate|Red velvet|Pistachio) sponge with ",
   "massa \\1 com "
  ],
  [
   "massa Vanilla",
   "massa de baunilha"
  ],
  [
   "massa Chocolate",
   "massa de chocolate"
  ],
  [
   "massa Red velvet",
   "massa red velvet"
  ],
  [
   "massa Pistachio",
   "massa de pistache"
  ],
  [
   "com fresh cream",
   "com creme fresco"
  ],
  [
   "com chocolate ganache",
   "com ganache de chocolate"
  ],
  [
   "com salted caramel",
   "com caramelo salgado"
  ],
  [
   "com berry",
   "com frutas vermelhas"
  ],
  [
   " · caramel drip$",
   " · escorrido de caramelo"
  ],
  [
   " · chocolate drip$",
   " · escorrido de chocolate"
  ],
  [
   " · gold drip$",
   " · escorrido dourado"
  ],
  [
   "^(Love|Unlike) (.+), (\\d+) likes?$",
   "Curtir \\2, \\3 curtida(s)"
  ],
  [
   "^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\\.$",
   "Obrigado, \\1! Toque aqui para enviar seu pedido e respondemos com ideias e um preço."
  ],
  [
   "^Thank you, (.+)!$",
   "Obrigado, \\1!"
  ],
  [
   "^Tap here to send your request$",
   "Toque aqui para enviar seu pedido"
  ],
  [
   "^and we'll reply with ideas and a price\\.$",
   "e respondemos com ideias e um preço."
  ]
 ],
 "munal": [
  [
   "^(.+) request for (\\d+) on (.+)$",
   "Pedido de \\1 para \\2 em \\3"
  ]
 ]
}
