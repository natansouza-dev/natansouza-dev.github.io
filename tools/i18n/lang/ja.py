# Japanese. Strings are in data/ja.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "ja", "ja", "ja_JP"
NAME, EN_NAME = "日本語", "Japanese"
NAMES = {"en": "英語", "pt": "ポルトガル語", "es": "スペイン語", "fr": "フランス語", "de": "ドイツ語", "it": "イタリア語",
         "nl": "オランダ語", "ja": "日本語", "ko": "韓国語", "zh": "中国語"}
UI = {"language": "言語", "find": "言語を探す", "placeholder": "頭文字を入力…", "none": "その文字で始まる言語はありません。"}
JS = {"scores": ["速度", "アクセシビリティ", "ベストプラクティス"], "scoresLabel": "Google Lighthouseのモバイルスコア",
      "try": "ライブで試す", "live": "ライブサイト", "locale": "ja-JP"}
HOUR = "{h}時"
DAYS = {"Monday": "月曜日", "Tuesday": "火曜日", "Wednesday": "水曜日", "Thursday": "木曜日", "Friday": "金曜日", "Saturday": "土曜日", "Sunday": "日曜日",
        "Mon": "月", "Tue": "火", "Wed": "水", "Thu": "木", "Fri": "金", "Sat": "土", "Sun": "日"}
MONTHS = {m: f"{i}月" for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], 1)}
MONTHS.update({m: f"{i}月" for i, m in enumerate(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], 1)})
DATE_RE = [[r"\b(\d{1,2}) (\d{1,2}月)", r"\2\1日"], [r"\bTomorrow\b", "明日"], [r"\btomorrow\b", "明日"], [r"\btoday\b", "今日"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"営業中 · \1まで"],
  [r"^Opens today at (.+)$", r"本日\1から営業"],
  [r"^Closed · opens today at (.+)$", r"準備中 · 本日\1から営業"],
  [r"^Closed · opens tomorrow at (.+)$", r"営業時間外 · 明日\1から営業"],
  [r"^Closed now · opens tomorrow at (.+)$", r"営業時間外 · 明日\1から営業"],
  [r"^Closed now · opens (\w+) at (.+)$", r"営業時間外 · \1 \2から営業"],
  [r"^Open now$", "営業中"],
  [r"· today", "· 今日"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"\1さん、ありがとうございます！\3 \4、\2名様のお席をリクエストしました。メールで確認をお送りします。"]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"\1さん、予約が完了しました！\3 \4、\2。前日にSMSでお知らせします。"]],
 "vanilla": [
  [r"^1 tier · ", "1段 · "], [r"^(\d) tiers · ", r"\1段 · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with (.+?)( · |$)", r"\1スポンジ、\2\3"],
  [r"Vanillaスポンジ", "バニラスポンジ"], [r"Chocolateスポンジ", "チョコレートスポンジ"],
  [r"Red velvetスポンジ", "レッドベルベットスポンジ"], [r"Pistachioスポンジ", "ピスタチオスポンジ"],
  [r"、fresh cream", "、生クリーム"], [r"、chocolate ganache", "、チョコレートガナッシュ"],
  [r"、salted caramel", "、塩キャラメル"], [r"、berry", "、ベリー"],
  [r" · caramel drip$", " · キャラメルドリップ"], [r" · chocolate drip$", " · チョコレートドリップ"], [r" · gold drip$", " · ゴールドドリップ"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"いいね：\2、\3件"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"\1さん、ありがとうございます！ここをタップしてリクエストを送ると、アイデアと価格をお返事します。"],
  [r"^Thank you, (.+)!$", r"\1さん、ありがとうございます！"],
  [r"^Tap here to send your request$", "ここをタップしてリクエストを送信"],
  [r"^and we'll reply with ideas and a price\.$", "アイデアと価格をお返事します。"]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"\1のリクエスト：\2名、\3"]],
}
