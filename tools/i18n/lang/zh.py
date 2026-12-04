# Chinese (Simplified). Strings are in data/zh.tsv; this file holds what is not a plain string.
CODE, HTML_LANG, OG_LOCALE = "zh", "zh-CN", "zh_CN"
NAME, EN_NAME = "中文", "Chinese"
NAMES = {"en": "英语", "pt": "葡萄牙语", "es": "西班牙语", "fr": "法语", "de": "德语", "it": "意大利语",
         "nl": "荷兰语", "ja": "日语", "ko": "韩语", "zh": "中文"}
UI = {"language": "语言", "find": "查找语言", "placeholder": "输入首字母…", "none": "没有以这个字母开头的语言。"}
JS = {"scores": ["性能", "无障碍", "最佳做法"], "scoresLabel": "Google Lighthouse 移动端评分",
      "try": "在线试用", "live": "在线网站", "locale": "zh-CN"}
HOUR = "{h}:00"
DAYS = {"Monday": "星期一", "Tuesday": "星期二", "Wednesday": "星期三", "Thursday": "星期四", "Friday": "星期五", "Saturday": "星期六", "Sunday": "星期日",
        "Mon": "周一", "Tue": "周二", "Wed": "周三", "Thu": "周四", "Fri": "周五", "Sat": "周六", "Sun": "周日"}
MONTHS = {m: f"{i}月" for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], 1)}
MONTHS.update({m: f"{i}月" for i, m in enumerate(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], 1)})
DATE_RE = [[r"\b(\d{1,2}) (\d{1,2}月)", r"\2\1日"], [r"\bTomorrow\b", "明天"], [r"\btomorrow\b", "明天"], [r"\btoday\b", "今天"]]
RE = {
 "common": [
  [r"^Open now · until (.+)$", r"营业中 · 至 \1"],
  [r"^Opens today at (.+)$", r"今天 \1 开门"],
  [r"^Closed · opens today at (.+)$", r"未营业 · 今天 \1 开门"],
  [r"^Closed · opens tomorrow at (.+)$", r"已打烊 · 明天 \1 开门"],
  [r"^Closed now · opens tomorrow at (.+)$", r"已打烊 · 明天 \1 开门"],
  [r"^Closed now · opens (\w+) at (.+)$", r"已打烊 · \1 \2 开门"],
  [r"^Open now$", "营业中"],
  [r"· today", "· 今天"]],
 "fogo": [[r"^Thanks, (.+)! Your table for (\d+) on (.+) at (.+) is requested\. We'll confirm by email\.$",
           r"谢谢，\1！已为您提交 \3 \4 的 \2 人餐桌预订请求。我们会通过电子邮件确认。"]],
 "lumen": [[r"^You're booked, (.+)! (.+) on (.+) at (.+)\. We'll text you a reminder the day before\.$",
            r"预约成功，\1！\3 \4，\2。我们会在前一天发短信提醒您。"]],
 "vanilla": [
  [r"^1 tier · ", "1 层 · "], [r"^(\d) tiers · ", r"\1 层 · "],
  [r"(Vanilla|Chocolate|Red velvet|Pistachio) sponge with (.+?)( · |$)", r"\1蛋糕胚，\2\3"],
  [r"Vanilla蛋糕胚", "香草蛋糕胚"], [r"Chocolate蛋糕胚", "巧克力蛋糕胚"],
  [r"Red velvet蛋糕胚", "红丝绒蛋糕胚"], [r"Pistachio蛋糕胚", "开心果蛋糕胚"],
  [r"，fresh cream", "，鲜奶油"], [r"，chocolate ganache", "，巧克力甘纳许"],
  [r"，salted caramel", "，海盐焦糖"], [r"，berry", "，莓果"],
  [r" · caramel drip$", " · 焦糖淋面"], [r" · chocolate drip$", " · 巧克力淋面"], [r" · gold drip$", " · 金色淋面"],
  [r"^(Love|Unlike) (.+), (\d+) likes?$", r"喜欢：\2，\3 个赞"],
  [r"^Thank you, (.+)! Tap here to send your request and we'll reply with ideas and a price\.$",
   r"谢谢，\1！点这里发送请求，我们会回复创意和报价。"],
  [r"^Thank you, (.+)!$", r"谢谢，\1！"],
  [r"^Tap here to send your request$", "点这里发送请求"],
  [r"^and we'll reply with ideas and a price\.$", "我们会回复创意和报价。"]],
 "munal": [[r"^(.+) request for (\d+) on (.+)$", r"\1请求：\2 人，\3"]],
}
