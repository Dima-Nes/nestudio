#!/bin/bash
# Включает онлайн-чат nestudio.by одной командой:  bash tools/chat-worker/setup.sh
# Что нужно заранее: бот от @BotFather (его токен) и доступ к аккаунту Cloudflare, где домен nestudio.by.
# Токен вводится здесь, в терминале, и хранится только в Cloudflare. Никому его не пересылайте.
# Сервер получает адрес https://chat.nestudio.by (если домен в этом аккаунте Cloudflare), иначе – адрес на workers.dev.
# NS_SKIP_SITE=1 – не трогать index.html и не пересобирать сайт (адрес сервера впишет тот, кто выкладывает).
set -euo pipefail
cd "$(dirname "$0")"
WR="npx -y wrangler@4"
DOMAIN="chat.nestudio.by"
say() { printf '\n\033[1m%s\033[0m\n' "$1"; }
# python3 on Windows is often a Microsoft Store stub that does nothing: take the first Python that really runs.
PY=""; for p in python3 python py; do "$p" -c "import sys" >/dev/null 2>&1 && { PY=$p; break; }; done
[ -n "$PY" ] || { echo "Нужен Python 3: https://www.python.org"; exit 1; }
json() { "$PY" -I -c "import json,sys; d=json.load(sys.stdin); print($1)"; }

command -v node >/dev/null || { echo "Нужен Node.js: https://nodejs.org"; exit 1; }

say "1/7 Вход в Cloudflare – откроется браузер, подтвердите вход аккаунтом, где домен nestudio.by"
$WR whoami 2>/dev/null | grep -q "associated with the email" || $WR login

if grep -q PUT_KV_ID_HERE wrangler.toml; then
  say "2/7 Создаю хранилище для переписки"
  out=$($WR kv namespace create CHAT --binding CHAT </dev/null 2>&1 || true); echo "$out" | tail -3
  id=$(echo "$out" | grep -oE '[0-9a-f]{32}' | head -1)
  [ -n "$id" ] || { echo "Не получилось создать хранилище. Пришлите этот вывод разработчику."; exit 1; }
  sed -i.bak "s/PUT_KV_ID_HERE/$id/" wrangler.toml && rm -f wrangler.toml.bak
else
  say "2/7 Хранилище уже есть"
fi

say "3/7 Токен бота"
# no typing needed (some terminals cannot paste): the script waits until the token appears in the clipboard
echo "В Telegram, в чате с @BotFather, нажмите на токен бота – он скопируется. Больше ничего нажимать не нужно, жду до 10 минут…"
TOKEN=""
for i in $(seq 1 300); do
  c=$(tr -cd "A-Za-z0-9:_-" < /dev/clipboard 2>/dev/null || true)
  if echo "$c" | grep -Eq "^[0-9]{6,}:[A-Za-z0-9_-]{30,}$"; then TOKEN=$c; break; fi
  sleep 2
done
[ -n "$TOKEN" ] && printf "" > /dev/clipboard   # the token leaves the clipboard at once
echo "$TOKEN" | grep -Eq "^[0-9]{6,}:[A-Za-z0-9_-]{30,}$" || { echo "Это не токен бота: в буфере обмена что-то другое. Нажмите на токен в чате с @BotFather и запустите заново."; exit 1; }
echo "Токен получен."
ME=$(curl -s -m 20 "https://api.telegram.org/bot${TOKEN}/getMe")
[ -n "$ME" ] || { echo "Нет связи с api.telegram.org. Проверьте интернет и запустите заново."; exit 1; }
echo "$ME" | grep -q '"ok":true' || { echo "Telegram не принял токен. Проверьте и запустите заново."; exit 1; }
BOT=$(echo "$ME" | json 'd["result"]["username"]')
curl -s "https://api.telegram.org/bot${TOKEN}/deleteWebhook" >/dev/null

say "4/7 Куда приходят сообщения"
echo "Напишите боту @${BOT} сообщение /start (в личке)."
echo "Или добавьте @${BOT} в группу «Заявки с сайта» и напишите там /id. Жду до 5 минут…"
CHAT=""
for i in $(seq 1 60); do
  CHAT=$(curl -s "https://api.telegram.org/bot${TOKEN}/getUpdates?timeout=5" | "$PY" -I -c '
import json,sys
d=json.load(sys.stdin); ids=[u["message"]["chat"]["id"] for u in d.get("result",[]) if "message" in u and str(u["message"].get("text","")).startswith(("/start","/id"))]
print(ids[-1] if ids else "")')
  [ -n "$CHAT" ] && break
done
[ -n "$CHAT" ] || { echo "Сообщение /start не пришло. Запустите скрипт заново."; exit 1; }
echo "Чат найден: $CHAT"

say "5/7 Выкладываю сервер чата"
if DEP=$($WR deploy --domain "$DOMAIN" </dev/null 2>&1); then
  echo "$DEP" | tail -4; URL="https://$DOMAIN"
else
  echo "$DEP" | tail -6
  echo "Адрес $DOMAIN не подключился (домен не в этом аккаунте Cloudflare?) – выкладываю на workers.dev"
  DEP=$($WR deploy </dev/null 2>&1) || true; echo "$DEP" | tail -4
  URL=$(echo "$DEP" | grep -oE 'https://[a-z0-9.-]+\.workers\.dev' | head -1)
fi
[ -n "$URL" ] || { echo "Не нашёл адрес сервера в выводе. Если просит поддомен workers.dev – задайте его в dash.cloudflare.com → Workers & Pages и запустите скрипт снова."; exit 1; }

say "6/7 Секреты и связь с ботом"
SECRET=$("$PY" -c "import secrets; print(secrets.token_hex(24))")
printf '%s' "$TOKEN"  | $WR secret put BOT_TOKEN >/dev/null
printf '%s' "$SECRET" | $WR secret put WEBHOOK_SECRET >/dev/null
printf '%s' "$CHAT"   | $WR secret put CHAT_ID >/dev/null
curl -s "https://api.telegram.org/bot${TOKEN}/setWebhook" --data-urlencode "url=${URL}/tg" --data-urlencode "secret_token=${SECRET}" | grep -q '"ok":true' \
  || { echo "Не получилось связать бота с сервером."; exit 1; }
curl -s "https://api.telegram.org/bot${TOKEN}/sendMessage" --data-urlencode "chat_id=${CHAT}" \
  --data-urlencode "text=Готово: сюда будут приходить сообщения из чата на nestudio.by. Чтобы ответить посетителю, нажмите «Ответить» на его сообщении." >/dev/null

if [ "${NS_SKIP_SITE:-}" = "1" ]; then
  echo; echo "Готово. Сервер чата: ${URL}"; echo "Сайт не трогал (NS_SKIP_SITE=1): впишите этот адрес в data-endpoint чата и выложите."; exit 0
fi

say "7/7 Включаю чат на сайте"
cd ../..
"$PY" -I - "$URL" <<'PY'
import sys, re
url = sys.argv[1]
p = "index.html"; s = open(p, encoding="utf-8").read()
s, n = re.subn(r'(<section class="chat" id="chat"[^>]*data-endpoint=")[^"]*(")', lambda m: m.group(1) + url + m.group(2), s, count=1)
assert n == 1, "chat section not found"
open(p, "w", encoding="utf-8", newline="\n").write(s)
PY
"$PY" -I -X utf8 tools/build_video_pages.py | tail -1
echo
echo "Готово. Сервер чата: ${URL}"
echo "Осталось выложить сайт: git add -A && git commit -m 'Online chat on' && git push  (или скажите Claude «выложи»)."
