# Korean. Strings are in data/ko.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "ko", "ko", "ko_KR"
NAME, EN_NAME = "한국어", "Korean"
NAMES = {"en": "영어", "pt": "포르투갈어", "es": "스페인어", "fr": "프랑스어", "de": "독일어", "it": "이탈리아어",
         "nl": "네덜란드어", "ja": "일본어", "ko": "한국어", "zh": "중국어"}
UI = {"language": "언어", "find": "언어 찾기", "placeholder": "첫 글자를 입력하세요…", "none": "그 글자로 시작하는 언어가 없습니다."}
JS = {"scores": ["속도", "접근성", "모범 사례"], "scoresLabel": "모바일 Google Lighthouse 점수",
      "try": "라이브로 보기", "live": "라이브 사이트", "locale": "ko-KR"}
HOUR = "{h}시"
DAYS = {"Monday": "월요일", "Tuesday": "화요일", "Wednesday": "수요일", "Thursday": "목요일", "Friday": "금요일", "Saturday": "토요일", "Sunday": "일요일",
        "Mon": "월", "Tue": "화", "Wed": "수", "Thu": "목", "Fri": "금", "Sat": "토", "Sun": "일"}
MONTHS = {m: f"{i}월" for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], 1)}
MONTHS.update({m: f"{i}월" for i, m in enumerate(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], 1)})
DATE_RE = [[r"\b(\d{1,2}) (\d{1,2}월)", r"\2 \1일"], [r"\bTomorrow\b", "내일"], [r"\btomorrow\b", "내일"], [r"\btoday\b", "오늘"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"영업 중 · \1까지"],
  [r"^Opens today at (.+)$", r"오늘 \1 오픈"],
  [r"^Closed · opens today at (.+)$", r"영업 전 · 오늘 \1 오픈"],
  [r"^Closed · opens tomorrow at (.+)$", r"영업 종료 · 내일 \1 오픈"],
  [r"^Closed now · opens tomorrow at (.+)$", r"영업 종료 · 내일 \1 오픈"],
  [r"^Closed now · opens (\w+) at (.+)$", r"영업 종료 · \1 \2 오픈"],
  [r"^Open now$", "영업 중"],
  [r"· today", "· 오늘"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"감사합니다, \1님! \3 \4, \2명 테이블을 요청했습니다. 이메일로 확인해 드릴게요."]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"예약 완료, \1님! \3 \4, \2. 전날 문자로 알려 드릴게요."]],
 "vanilla": [
  [r"^1 tier · ", "1단 · "], [r"^(\d) tiers · ", r"\1단 · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with (.+?)( · |$)", r"\1 시트, \2\3"],
  [r"Vanilla 시트", "바닐라 시트"], [r"Chocolate 시트", "초콜릿 시트"],
  [r"Red velvet 시트", "레드벨벳 시트"], [r"Pistachio 시트", "피스타치오 시트"],
  [r", fresh cream", ", 생크림"], [r", chocolate ganache", ", 초콜릿 가나슈"],
  [r", salted caramel", ", 솔티드 캐러멜"], [r", berry", ", 베리"],
  [r" · caramel drip$", " · 캐러멜 드립"], [r" · chocolate drip$", " · 초콜릿 드립"], [r" · gold drip$", " · 골드 드립"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"좋아요: \2, \3개"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"감사합니다, \1님! 여기를 탭해 요청을 보내시면 아이디어와 가격으로 답장드릴게요."],
  [r"^Thank you, (.+)!$", r"감사합니다, \1님!"],
  [r"^Tap here to send your request$", "여기를 탭해 요청 보내기"],
  [r"^and we'll reply with ideas and a price\.$", "아이디어와 가격으로 답장드릴게요."]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"\1 요청: \2명, \3"]],
}
