#!/usr/bin/env python3
"""One place for the studio's details, counters and the tags every page gets in <head>.

Used by build_video_pages.py (head of every page, markup of the video pages) and build_site_pages.py
(markup of the portfolio and the other pages). After a change run:  python -I tools/build_video_pages.py

Counters: paste the number or id and rebuild – the tag appears on every page, the goals start counting.
Empty value = not installed, nothing is added. Goal names for the counters' settings – assets/track.js.
"""
import json

SITE = "https://nestudio.by"

# ---------------------------------------------------------------- counters and pixels
METRIKA_ID = ""        # Яндекс Метрика: номер счётчика, например "98765432"
GA4_ID = ""            # Google Analytics 4: "G-XXXXXXXXXX"
GOOGLE_ADS_ID = "AW-18640448735"     # Google Ads: "AW-XXXXXXXXX" (если конверсии ставим прямо в Ads, а не через GA4)
GOOGLE_ADS_LABELS = {"lead": "5GZcCOHrtc4dEN_ZurhF", "contact": "6_hUCMbk4M4dEN_ZurhF"}   # метки конверсий Ads для заявки и для любого контакта
META_PIXEL_ID = ""     # пиксель Meta (Instagram, Facebook)
VK_PIXEL_ID = ""       # пиксель VK Рекламы (счётчик Top.Mail.Ru)
# How counters start: "off" – at once, no banner; "notice" – at once plus a cookie notice with a refusal;
# "opt-in" – only after «Принять» in the cookie notice. The notice needs a privacy policy page.
CONSENT = "opt-in"
PRIVACY_URL = "/politika-konfidentsialnosti/"   # страница политики (tools/privacy_policy.md) – ссылка в уведомлении о cookie

# ---------------------------------------------------------------- the studio
PHONE, PHONE_HUMAN = "+375447138869", "+375 44 713-88-69"
EMAIL, TELEGRAM = "nestudiowork@gmail.com", "https://t.me/nestudiopro"
LEGAL_NAME, UNP = "ООО «Нестудио»", "194055643"
ADDRESS = "220117, г. Минск, пр-т Газеты Звязда, д. 16, пом. 26"   # место нахождения по ЕГР
HOURS = ("09:00", "21:00")          # every day – as in the Yandex Business card
# Profiles of the same studio elsewhere: search engines and AI assistants join them into one company.
SAME_AS = [
    TELEGRAM,
    "https://www.youtube.com/@nestudiomusic",
    "https://nestudio.site/",
    "https://yandex.ru/profile/183415466656",
]
ORG_DESC = ("Студия из Минска с тремя направлениями: видеопродакшн (рекламные ролики, музыкальные клипы и песни, "
            "корпоративное видео, анимация, AI-аватары, видеосъёмка; съёмка и генеративный ИИ, своя музыка), разработка сайтов "
            "(сайты компаний, госорганизаций и учреждений образования, демо для тендеров, CMS) и 3D-макеты (дизайн интерьеров, "
            "архитектурная 3D-визуализация зданий и территорий, планировки и альбомы А3).")
KNOWS_ABOUT = ["видеопродакшн", "рекламный ролик", "AI-видео", "генеративное видео", "музыкальный клип", "песня на заказ",
               "корпоративное видео", "анимация", "AI-аватар", "видеосъёмка", "аэросъёмка", "разработка сайтов", "веб-разработка",
               "сайт для государственной организации", "сайт по Положению № 645", "сайт для учреждения образования",
               "сайт доставки", "лендинг", "CMS", "3D-макеты", "дизайн интерьеров", "3D-визуализация",
               "архитектурная визуализация", "планировочное решение", "ведомость отделки", "альбом А3"]


def org(full=False, offers=()):
    """schema.org Organization of the studio. Every page gets the short one, so «provider» and «publisher»
    references resolve on the page itself; the portfolio gets the full one with the catalogue of services.
    offers: [(name, url)] of the services."""
    o = {"@type": ["Organization", "ProfessionalService"], "@id": f"{SITE}/#org", "name": "nestudio",
         "alternateName": ["Нестудио", "нестудио", "NeStudio", LEGAL_NAME], "legalName": LEGAL_NAME, "taxID": UNP,
         "url": f"{SITE}/",
         "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/icon-512.png", "width": 512, "height": 512},
         "image": f"{SITE}/assets/og-cover.png",
         "telephone": PHONE, "email": EMAIL,
         "address": {"@type": "PostalAddress", "addressLocality": "Минск", "addressCountry": "BY"},
         "openingHoursSpecification": {"@type": "OpeningHoursSpecification",
                                       "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                                       "opens": HOURS[0], "closes": HOURS[1]},
         "contactPoint": {"@type": "ContactPoint", "contactType": "sales", "telephone": PHONE, "email": EMAIL,
                          "url": TELEGRAM, "areaServed": ["BY", "RU", "KZ"], "availableLanguage": ["ru", "en"]},
         "sameAs": SAME_AS}
    if full:
        o.update({"description": ORG_DESC, "foundingLocation": "Минск", "founder": {"@type": "Person", "name": "Сергей Нестерук"},
                  "areaServed": ["Беларусь", "Россия", "Казахстан", "Европа", "США"], "knowsAbout": KNOWS_ABOUT})
        if offers:
            o["hasOfferCatalog"] = {"@type": "OfferCatalog", "name": "Услуги nestudio", "itemListElement": [
                {"@type": "Offer", "itemOffered": {"@type": "Service", "name": n, "url": u}} for n, u in offers]}
    return o


def website():
    return {"@type": "WebSite", "@id": f"{SITE}/#site", "url": f"{SITE}/", "name": "nestudio",
            "alternateName": ["Нестудио", "nestudio.by"], "inLanguage": "ru", "publisher": {"@id": f"{SITE}/#org"}}


def ld_json(data):
    """JSON for a <script type="application/ld+json">, safe inside HTML."""
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def head_tags():
    """Icons, manifest and the counters' loader – the same on every page (inside <head>)."""
    esc = lambda s: s.replace("&", "&amp;").replace('"', "&quot;")
    data = {"ym": METRIKA_ID, "ga": GA4_ID, "aw": GOOGLE_ADS_ID, "aw-lead": GOOGLE_ADS_LABELS.get("lead", ""),
            "aw-contact": GOOGLE_ADS_LABELS.get("contact", ""), "fb": META_PIXEL_ID, "vk": VK_PIXEL_ID, "consent": CONSENT,
            "policy": PRIVACY_URL}
    attrs = "".join(f' data-{k}="{esc(v)}"' for k, v in data.items() if v)
    return ('<link rel="icon" href="/favicon.ico" sizes="48x48">\n'
            '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n'
            '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
            '<link rel="manifest" href="/site.webmanifest">\n'
            f'<script src="/assets/track.js" defer{attrs}></script>\n')
