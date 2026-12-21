#!/usr/bin/env python3
"""Service pages (/uslugi/...), the clients page (/klienty/), the studio page (/o-studii/) and /llms.txt.

They answer what people type into search and ask AI assistants ("рекламный ролик Минск", "кто делал ролик для Palazzo"),
and link to the real works. Called from build_video_pages.py, which also puts these pages into sitemap.xml.
Texts follow cases/README.md: facts only, no deadlines, short dash only. Prices – only the approved «from» prices in PRICES.
"""
import json, os, re

import build_video_pages as B
import site_config as C   # the studio's details, counters, icons

SITE, ROOT = B.SITE, B.ROOT
e, inline, attr = B.e, B.inline, B.attr
TODAY = "2026-11-14"
CONTACT = {"telegram": "https://t.me/nestudiopro", "phone": "+375 44 713-88-69", "email": "nestudiowork@gmail.com"}

# ---------------------------------------------------------------- services
# slug: (menu name, title, description, h1, lead, categories, featured works, body, faq)
SERVICES = {
"reklamnyy-rolik": ("Рекламный ролик",
  "Рекламный ролик на заказ в Минске от 1 500 BYN | nestudio",
  "Рекламные ролики для ТВ, экранов, соцсетей и таргета: сценарий, съёмка или AI-видео, своя музыка. ИИ-ролик от 1 500 BYN, со съёмкой – от 2 500 BYN.",
  "Рекламный ролик на заказ: идея, съёмка и AI-видео",
  "Делаем рекламные ролики, которые понятны с первых секунд: для телевидения, экранов в ТРЦ и жилых комплексах, соцсетей и таргетированной рекламы. Снимаем на месте, создаём сцены с помощью искусственного интеллекта или совмещаем оба подхода, пишем свою музыку и озвучку.",
  ["ads"], ["srdouble-lift", "foresto-biznes-tsentr-palatstso-reklamnyy-rolik", "tehneks-promyshlennyy-rolik", "geely-ex5-samokat-dlya-goroda", "znay-ih-v-litso-sotsialnyy-eko-rolik", "anzibel-reklamnyy-klip", "zagibay-paltsy-aaronpharm"],
  """## Какие ролики мы делаем
- **Имиджевые ролики** для компаний, торговых центров, производств и регионов.
- **Продуктовые ролики**: товар крупно, по деталям и в действии.
- **Ролики для экранов без звука**: в лифтовых холлах, ТРЦ, на LED-экранах – с крупными титрами и QR-кодом.
- **Реклама для соцсетей и таргета**: вертикальные ролики, UGC-формат и несколько вариантов первых секунд для тестов.
- **Социальная реклама** с вариантами сценария и версией для согласования.

## Как мы работаем
1. **Задача.** Разбираемся, кто зритель, где он увидит ролик и что должен сделать после просмотра.
2. **Идея и сценарий.** Предлагаем несколько концепций и раскадровку, чтобы вы видели ролик до производства.
3. **Производство.** Съёмка на месте, AI-генерация или их сочетание – выбираем то, что лучше решает задачу.
4. **Звук.** Своя музыка, песня или джингл, озвучка диктором или синтезом речи.
5. **Версии.** Горизонтальная и вертикальная, короткие нарезки, версия без звука и версия под требования оператора экранов.

## Почему с искусственным интеллектом
Нейросети снимают ограничения съёмки: сложные локации, погони, животные, исторические костюмы, масштабные сцены и продукт, который ещё не произведён. Мы проверяем каждый кадр, сохраняем одинаковыми героев и продукт во всех сценах и делаем точные копии фирменных изделий – как пульт управления в [ролике ТЕХНЕКС](/v/tehneks-promyshlennyy-rolik/).""",
  [("Можно ли сделать рекламный ролик без съёмки?", "Да. Героев, места и продукт создаём с помощью искусственного интеллекта по вашим фотографиям и фирменному стилю. Если зритель должен узнать реальное место, основой становится съёмка, а генерация дополняет её."),
   ("Делаете ролики для экранов в ТРЦ и жилых комплексах?", "Да: в нужном разрешении и битрейте, без звука, с крупными титрами и QR-кодом на неподвижном финальном кадре."),
   ("Можно ли заказать ролик из России или другой страны?", "Да. Работаем удалённо с заказчиками из Беларуси, России, Европы и США: созвоны, общая папка с файлами и согласование по этапам.")]),

"ii-video": ("ИИ-видео и AI-ролики",
  "ИИ-видео и реклама с нейросетью на заказ, Минск | nestudio",
  "ИИ-ролики для рекламы, соцсетей и тендеров: сцены, героев и продукт создаёт нейросеть, а сценарий, монтаж и музыка – наши. ИИ-ролик от 1 500 BYN.",
  "ИИ-видео: рекламные ролики с нейросетью",
  "Делаем ролики, в которых сцены, героев и продукт создаёт генеративный искусственный интеллект: без съёмочной группы, актёров и аренды локаций. Сценарий, режиссура, монтаж, цвет, музыка и голос – наши, поэтому ролик выглядит как кино, а не как случайная генерация.",
  ["ads"], ["geely-ex5-samokat-dlya-goroda", "znay-ih-v-litso-sotsialnyy-eko-rolik", "tehneks-promyshlennyy-rolik", "voronovskiy-rayon-kamen-pomnit",
            "myadelskiy-rayon-turisticheskiy-imidzhevyy-rolik", "ugc-huk-istoriya-o-sobake-1", "alexmetrics-spiker", "marsel-hug-sportivnyy-klip-s-anime-vstavkami"],
  """## Что мы делаем с помощью ИИ
- **Рекламные ролики без съёмки**: продукт в действии, сложные локации, путешествия – как ролик [Geely EX5 «Самокат для города?»](/v/geely-ex5-samokat-dlya-goroda/).
- **Имиджевые ролики о компаниях и регионах** для телевидения и тендеров: [«Камень помнит» о Вороновском районе](/v/voronovskiy-rayon-kamen-pomnit/), [туристический ролик о Мядельском районе](/v/myadelskiy-rayon-turisticheskiy-imidzhevyy-rolik/).
- **Социальная реклама**, которую понимают без звука: [«Знай их в лицо»](/v/znay-ih-v-litso-sotsialnyy-eko-rolik/).
- **UGC-ролики и AI-спикеры для таргета и соцсетей**: несколько вариантов без блогеров и новых съёмок – [«История о собаке»](/v/ugc-huk-istoriya-o-sobake-1/), [Alexmetrics](/v/alexmetrics-spiker/).
- **Точные копии продукта и оборудования** по фотографиям – как пульт управления в [ролике ТЕХНЕКС](/v/tehneks-promyshlennyy-rolik/).

## Когда ИИ лучше съёмки
- Нужно показать то, что дорого или невозможно снять камерой: другие страны, историю, масштабные сцены, продукт, которого ещё нет.
- Нужно несколько вариантов ролика для тестов в таргетированной рекламе.
- Нет возможности собрать съёмочную группу, актёров и локации.

Если зритель должен узнать реальное место или людей, основой становится съёмка, а ИИ дополняет её. Подход со съёмкой – на странице [«Рекламный ролик»](/uslugi/reklamnyy-rolik/).

## Как мы работаем
1. **Задача и сценарий.** Разбираемся, кто зритель и где он увидит ролик, пишем сценарий.
2. **Раскадровка.** Показываем стиль и ключевые кадры до производства.
3. **Генерация и отбор.** Создаём сцены, держим героев и продукт одинаковыми во всех кадрах и проверяем каждый кадр.
4. **Монтаж, цвет и звук.** Своя музыка, озвучка диктором или синтезом речи.
5. **Версии** для телевидения, экранов, соцсетей и таргета.""",
  [("Можно ли сделать рекламу с нейросетью без съёмки?", "Да. Героев, места и продукт создаём с помощью искусственного интеллекта по вашим фотографиям и фирменному стилю."),
   ("Будет ли заметно, что ролик сделан нейросетью?", "Мы проверяем каждый кадр, убираем ошибки генерации и держим героев и продукт одинаковыми во всех сценах. Монтаж, цвет, музыку и голос делаем сами, как в обычном продакшне."),
   ("Делаете ИИ-ролики для тендеров и государственных организаций?", "Да. Для закупок райисполкомов и государственных организаций делаем демо-ролики по техническому заданию – например, о Вороновском и Мядельском районах.")]),

"muzykalnyy-klip": ("Музыкальный клип и песня",
  "Музыкальный клип и песня на заказ, AI-клипы | nestudio",
  "Клипы на готовые песни и оригинальные песни на заказ: AI-видео, съёмка, монтаж под ритм, виртуальные артисты. Работаем с артистами, блогерами и брендами.",
  "Музыкальный клип и песня на заказ",
  "Снимаем и создаём клипы на готовые треки, пишем оригинальные песни для брендов и людей и делаем виртуальных артистов. Каждый клип монтируется по тексту и ритму песни, а стиль – от аниме и комикса до кинематографичного реализма.",
  ["clips"], ["marsel-hug-sportivnyy-klip-s-anime-vstavkami", "klip-dlya-muzykalnogo-blogera-iz-ssha-chast-1", "nobel-muzykalnyy-rolik", "razbitye-zerkala", "opa", "margo-shtil-bosikom-po-steklu", "ty-moy-svet"],
  """## Что мы делаем
- **Клип на вашу песню**: идея, раскадровка, AI-сцены или съёмка, монтаж по тексту и ритму.
- **Клип из вашего видеоряда**: собираем историю из архивных или концертных съёмок и дополняем недостающие сцены.
- **Оригинальная песня**: текст и музыка под задачу – корпоративный гимн, рекламный джингл, подарок.
- **Виртуальный артист**: постоянная внешность, голос, обложки и клипы для музыкального проекта.

## Как мы работаем
1. **Трек и задача.** Слушаем песню и обсуждаем, для кого клип и где он будет опубликован.
2. **Концепция.** Предлагаем идею и стиль, показываем раскадровку или демо.
3. **Производство.** Генерируем или снимаем сцены, держим героев одинаковыми во всех кадрах.
4. **Монтаж.** Склейки на сильных долях, текст и образы совпадают.
5. **Версии.** Горизонтальная для YouTube, вертикальные нарезки для Reels и Shorts.

## С кем мы работаем
С артистами и блогерами из разных стран, с брендами, которым нужна своя песня, и с людьми, которые дарят песню близким. Клип «Man on a Mission» о паралимпийском чемпионе Марселе Хуге вышел вместе с официальным CD песни – [кейс](/v/marsel-hug-sportivnyy-klip-s-anime-vstavkami/).""",
  [("Можно ли сделать клип без съёмки артиста?", "Да. Создаём сцены и героя с помощью искусственного интеллекта или соединяем ваши реальные кадры с генерацией."),
   ("Вы пишете песни?", "Да, текст и музыку под задачу: для бренда, события или в подарок."),
   ("Работаете с заказчиками из других стран?", "Да, ведём проекты на русском и английском и работаем полностью удалённо.")]),

"korporativnoe-video": ("Корпоративное видео",
  "Фильм о компании и корпоративное видео на заказ, Минск | nestudio",
  "Фильм о компании от 4 000 BYN, имиджевый ролик, видео для выставки и сайта, корпоративный гимн, обучение с цифровым ведущим. Студия nestudio, Минск.",
  "Корпоративное видео и фильм о компании",
  "Делаем видео, которое работает на репутацию компании и внутри неё: фильмы о компании и производстве, имиджевые ролики для выставок и сайта, корпоративные гимны, обучение персонала с постоянным цифровым ведущим и поздравления, которые сотрудники пересылают друг другу.",
  ["corp"], ["sanatoriy-krinitsa-60-let", "tehneks-promyshlennyy-rolik", "farmatsevt-alisa-obuchenie-personala", "gimn-kompanii-nobel", "apteki-kvartaly-supergeroi-nobel", "promo-nestudio-prodakshn"],
  """## Что мы делаем
- **Фильм о компании** для сайта, выставок, переговоров и найма: история, производство, люди и факты.
- **Имиджевый ролик о компании и производстве** – в том числе без остановки цехов, с помощью AI-генерации.
- **Видео для выставки**: ролик для экрана на стенде без звука, с крупными титрами, и короткие версии для соцсетей.
- **Корпоративный гимн и песня о команде** с клипом для праздников и соцсетей.
- **Обучающие ролики** с цифровым ведущим, который выглядит одинаково во всех выпусках.
- **Поздравления**: Новый год, юбилей компании, профессиональный праздник, поздравление руководителя.
- **Видео для тендеров и презентаций**: демо-концепции и ролики для выступлений.

## Как мы работаем
1. **Бриф.** Узнаём историю компании, ценности, факты и слова, которые важны команде.
2. **Сценарий.** Согласуем текст, а для песни – слова до записи.
3. **Производство.** Съёмка на предприятии, AI-сцены или их сочетание, точное воспроизведение продукции и формы.
4. **Версии** для мероприятий, экранов в офисе, сайта и соцсетей.

## Отзывы заказчиков
Заместитель директора ООО «ТЕХНЕКС» написал о нашем ролике: «динамичный, современный ролик, который полностью передаёт дух нашего бренда». Подробнее – в [кейсе](/v/tehneks-promyshlennyy-rolik/) и на странице [клиентов](/klienty/).""",
  [("Можно ли снять ролик о заводе, не останавливая производство?", "Да. Цеха и оборудование можно создать с помощью искусственного интеллекта по фотографиям, а реальную съёмку провести небольшой группой в рабочем режиме."),
   ("Что такое цифровой ведущий?", "Это персонаж с постоянной внешностью и голосом, который ведёт обучающие ролики, поздравления и рекламу бренда. Его не нужно снимать для каждого нового видео."),
   ("Делаете корпоративные гимны?", "Да: пишем текст по истории и ценностям компании, создаём музыку и клип.")]),

"animatsiya": ("Анимация и мультфильмы",
  "Анимационный ролик и мультфильм на заказ, Минск | nestudio",
  "Анимационные ролики для бизнеса и мультфильмы на заказ: персонажи и маскоты брендов, 3D-анимация, объясняющие ролики, детские серии. Студия nestudio, Минск.",
  "Анимационные ролики и мультфильмы на заказ",
  "Создаём персонажей и мультфильмы: маскотов для брендов, детские серии, рекламу с героями и ролики в стиле комикса или аниме. Герои выглядят одинаково во всех сценах и роликах, поэтому их можно развивать как серию.",
  ["anim"], ["yasik-u-kraine-vershau-pilotnaya-seriya", "korol-peschery-personazh", "anzibel-reklamnyy-klip", "mission-lego-multfilm", "olive-multklip", "game-over"],
  """## Что мы делаем
- **Маскот бренда**: персонаж, который может вести рекламу, соцсети и поздравления.
- **Рекламные ролики с героями** – сложный продукт или болезнь становятся персонажами, за которыми интересно следить.
- **Объясняющие ролики** для сайта и презентаций: услуга или продукт простым языком.
- **Детские мультфильмы и серии**, в том числе на белорусском языке.
- **Комиксы, аниме и мультклипы** для музыки и поздравлений.

## Как мы работаем
1. **Персонаж.** Создаём лист персонажа: внешность, цвета, характер.
2. **Сценарий и раскадровка** с репликами и таймингом.
3. **Анимация** с проверкой героя в каждом кадре.
4. **Звук**: озвучка, музыка, песня.

## Пример
Пилотная серия детского мультсериала [«Ясік у краіне вершаў!»](/v/yasik-u-kraine-vershau-pilotnaya-seriya/) по стихам Якуба Коласа: свой герой, акварельный стиль и белорусский язык.""",
  [("Можно ли сделать персонажа для нашего бренда?", "Да. Создаём героя один раз и используем его во всех роликах: рекламе, соцсетях, обучении и поздравлениях."),
   ("Делаете мультфильмы на белорусском языке?", "Да: текст, озвучку и титры на белорусском, русском и других языках.")]),

"pesnya-pozdravlenie": ("Песня-поздравление",
  "Песня и клип в подарок на заказ: свадьба, юбилей | nestudio",
  "Персональная песня и клип в подарок: на свадьбу, юбилей, день рождения, Новый год и 8 Марта. Текст по вашей истории, клип по фотографиям. Студия nestudio.",
  "Песня и клип в подарок: свадьба, юбилей, день рождения",
  "Пишем песни о конкретном человеке и делаем к ним клипы: отец дарит песню дочери на свадьбу, муж – жене на день рождения, дети – маме на юбилей. Для компаний делаем поздравления клиентам и коллективу.",
  ["greet"], ["vike-desyat", "diana-dochka-pesnya-k-svadbe", "pinsk-valeriy-i-galina-podarok-na-den-rozhdeniya", "koroleva-antopolya", "v-kadre-ilona", "zagaday-zhelanie-novogodnee-pozdravlenie-aaronpharm"],
  """## Как это устроено
1. **Рассказ.** Вы рассказываете о человеке: как познакомились, что он любит, какие слова хотите сказать.
2. **Песня.** Пишем текст с вашими историями и подбираем жанр: баллада, шансон, поп, рок, танцевальная музыка.
3. **Клип.** Собираем видео из фотографий или создаём героев в выбранном стиле – от 3D-мультфильма до аниме.
4. **Подарок.** Готовая песня с клипом для показа на празднике и отправки близким.

## Для компаний
Новогодние поздравления клиентам и партнёрам, корпоративные песни к юбилею, поздравления руководителя от команды – например, [поздравление AARONPHARM](/v/zagaday-zhelanie-novogodnee-pozdravlenie-aaronpharm/).

## Приватность
Частные заказы публикуем в портфолио только без имён и с согласия семьи.""",
  [("Что нужно для песни в подарок?", "Несколько фотографий и короткий рассказ о человеке. Остальное делаем мы."),
   ("Можно ли включить в песню имена близких?", "Да, это обычно самый трогательный момент. Все имена в тексте мы попросим проверить до записи.")]),

"videosemka": ("Видеосъёмка",
  "Видеосъёмка в Минске: события, интерьеры, аэросъёмка | nestudio",
  "Видеосъёмка и монтаж: ТРЦ и заведения, модные показы, интерьеры, аэросъёмка с дрона, свадьбы и события. Короткие ролики для соцсетей из одной съёмки.",
  "Видеосъёмка и монтаж",
  "Снимаем там, где зритель должен узнать настоящее место: торговые центры и фуд-холлы, показы, интерьеры, участки и стройки с высоты, события. Из одной съёмки собираем основной ролик и короткие версии для соцсетей.",
  ["shoot"], ["foresto-biznes-tsentr-palatstso-reklamnyy-rolik", "pad-thai-v-foresto-fud-rolik-dlya-palatstso", "pokaz-sigma-nizhniy-novgorod", "aerosemka-zagorodnyh-uchastkov-podmoskove", "interernaya-semka-mosarh-moskva", "svadebnyy-klip-kolomna"],
  """## Что мы снимаем
- **Торговые центры, рестораны и фуд-холлы** – как ролик о фуд-холле FORESTO в ТРЦ Palazzo.
- **Модные показы и мероприятия.**
- **Интерьеры и недвижимость**, в том числе обзоры с автором проекта.
- **Аэросъёмка** участков, районов и строек.
- **Свадьбы и семейные события.**

## Как мы работаем
1. **План съёмки** и согласование времени с площадкой.
2. **Съёмка** небольшой группой: камера, стабилизатор, свет, дрон, если разрешены полёты.
3. **Монтаж** под музыку, цветокоррекция, при необходимости – AI-апскейлинг и генерация недостающих кадров.
4. **Версии** 16:9 и 9:16 и короткие нарезки.""",
  [("Можно ли снимать в ТРЦ, не мешая посетителям?", "Да. Согласуем съёмку с администрацией и снимаем в утренние часы до потока посетителей."),
   ("Снимаете с дрона?", "Да, если на месте разрешены полёты.")]),

"video-dlya-nedvizhimosti": ("Видео для недвижимости",
  "Видео для недвижимости и застройщиков | nestudio",
  "Видео для застройщиков, агентств и отелей: ход строительства, аэросъёмка, обзоры квартир и интерьеров, ролики для ЖК и экранов в лифтовых холлах.",
  "Видео для недвижимости и застройщиков",
  "Показываем недвижимость так, чтобы покупатель понял её до первого просмотра: ход строительства с земли и с воздуха, район и инфраструктура на инфографике, обзоры квартир и интерьеров, ролики о жизни в жилом комплексе.",
  [], ["dinamika-stroitelstva-moskva", "dinamika-stroitelstva-zhk-yuzhnye-sady", "dinamika-stroitelstva-zhk-planernyy-kvartal-himki", "dinamika-stroitelstva-zhk-moskva", "aerosemka-zagorodnyh-uchastkov-podmoskove", "interernaya-semka-mosarh-moskva", "obzor-detskih-komnat-quattrolime-moskva", "obzor-kvartiry-studii-erevan", "gostevoy-dom-abhaziya", "srdouble-lift"],
  """## Что мы делаем
- **Ход строительства** – регулярная съёмка с одних и тех же точек, с дрона и с земли.
- **Аэросъёмка с инфографикой**: маршруты, станции и объекты рядом прямо на кадре.
- **Обзоры квартир, интерьеров и отелей** для продаж, аренды и бронирований.
- **Ролики о жизни в ЖК**: праздники во дворе, инфраструктура.
- **Реклама для экранов в лифтовых холлах** – как ролики пиццерии [«Сеньор Дубль»](/v/srdouble-lift/) для жилых комплексов в Москве.""",
  [("Как часто снимать ход строительства?", "Обычно раз в месяц или квартал с одних и тех же точек: так видно, как меняется объект."),
   ("Можно ли добавить карту и подписи на видео с дрона?", "Да, подсвечиваем дороги, станции и объекты рядом прямо на кадре.")]),

"ai-avatar": ("AI-аватар и цифровой ведущий",
  "AI-аватар и цифровой ведущий для бизнеса | nestudio",
  "Цифровой ведущий и AI-аватар для бренда: обучающие ролики, реклама, UGC для таргета, ролики для соцсетей без съёмок. Постоянная внешность и голос.",
  "AI-аватар и цифровой ведущий для бизнеса",
  "Создаём цифровых ведущих и AI-аватаров, которые становятся лицом бренда: читают лекции для персонала, ведут ролики в соцсетях, рассказывают о продукте и снимаются в UGC-рекламе. Новый ролик не требует съёмки и поиска спикера.",
  [], ["farmatsevt-alisa-obuchenie-personala", "zagibay-paltsy-aaronpharm", "magniy-kompleksnyy-promo", "alexmetrics-spiker", "ugc-huk-istoriya-o-sobake-1", "labrador-ugc-rolik", "it-promo-kogda-zadach-slishkom-mnogo", "tehneks-promyshlennyy-rolik"],
  """## Где работает цифровой ведущий
- **Обучение персонала**: лекции с правильным произношением отраслевых терминов.
- **Соцсети**: короткие ролики, тесты, тренды, поздравления.
- **Реклама и промо продукта.**
- **UGC для таргета**: ролики «как снятые на телефон» с несколькими вариантами первых секунд.

## Пример
Для AARONPHARM мы создали цифрового фармацевта Алису. Заказчик написал в благодарственном письме: «Алиса стала строгим и компетентным лектором». [Кейс](/v/farmatsevt-alisa-obuchenie-personala/).""",
  [("Будет ли ведущий выглядеть одинаково во всех роликах?", "Да. Внешность и голос создаются один раз и проверяются в каждом новом видео."),
   ("Можно ли сделать аватара по фотографии нашего сотрудника?", "Да, с его письменного согласия на использование образа.")]),

"video-dlya-farmatsevtiki": ("Видео для фармацевтики",
  "Видео для фармацевтических компаний и аптек | nestudio",
  "Видео для фармкомпаний и аптек: обучение фармацевтов, реклама препаратов и БАД, ролики для соцсетей, корпоративные гимны и поздравления.",
  "Видео для фармацевтических компаний и аптек",
  "Работаем с фармацевтическими компаниями: обучающие ролики для фармацевтов с цифровым лектором, реклама препаратов и БАД, ролики для соцсетей, корпоративные песни и поздравления. Тексты и медицинские утверждения согласуем с заказчиком до производства.",
  ["pharma"], ["farmatsevt-alisa-obuchenie-personala", "zagibay-paltsy-aaronpharm", "anzibel-reklamnyy-klip", "magniy-kompleksnyy-promo", "apteki-kvartaly-supergeroi-nobel", "gimn-kompanii-nobel"],
  """## Что мы делаем
- **Обучение фармацевтов** и лекции для врачей с цифровым лектором.
- **Реклама препаратов и БАД** для соцсетей и экранов в аптеках.
- **Ролики для соцсетей** в трендовых форматах.
- **Корпоративные гимны, песни и поздравления** для команды.

## С кем работали
С компаниями AARONPHARM и NOBEL – подробнее на странице [клиентов](/klienty/).""",
  [("Как вы проверяете медицинские формулировки?", "Сценарий пишем по материалам заказчика и согласуем до озвучки. Произношение терминов проверяем отдельно.")]),
}

# ---------------------------------------------------------------- prices
# Only «from» prices approved by Sergey (13.12.2026); the same numbers are in the ads and the Yandex Business card.
# A service without an entry shows no price. Deadlines are not published.
PRICES = {
    "reklamnyy-rolik": [("ИИ-ролик для рекламы", 1500), ("Рекламный ролик со съёмкой", 2500)],
    "ii-video": [("ИИ-ролик под ключ", 1500)],
    "korporativnoe-video": [("Фильм о компании", 4000)],
}
SITES_PRICES = [("Лендинг", 700), ("Корпоративный сайт", 1800)]
PRICE_Q = {"reklamnyy-rolik": "Сколько стоит рекламный ролик?", "ii-video": "Сколько стоит ИИ-ролик?",
           "korporativnoe-video": "Сколько стоит фильм о компании?", "animatsiya": "Сколько стоит анимационный ролик?",
           "ai-avatar": "Сколько стоит AI-аватар?"}
COST_OF = {"reklamnyy-rolik": "длительности, числа сцен, съёмочных дней и версий под площадки",
           "ii-video": "длительности, числа сцен и героев и версий под площадки",
           "korporativnoe-video": "длительности, числа съёмочных дней, интервью и версий",
           "animatsiya": "длительности, числа персонажей и сцен и озвучки",
           "ai-avatar": "числа роликов, языков и длительности текста"}
DEAL = f"Работаем по договору с {C.LEGAL_NAME}, оплата в белорусских рублях."


def byn(n):
    return f"{n:,}".replace(",", " ") + " BYN"


def price_md(prices, cost_of, demo="Раскадровку"):
    """The «Стоимость» section of a page: a short list of «from» prices (a list, not a table: tables scroll on phones)."""
    rows = "\n".join(f"- **{n}** – от {byn(p)}" for n, p in prices)
    return (f"## Стоимость\n{rows}\n\n"
            f"Цена «от» – за базовый вариант. Точную смету считаем после брифа: она зависит от {cost_of}. "
            f"{demo} показываем до договора – бесплатно. {DEAL}")


def price_faq(slug):
    """«How much does it cost?» first in the questions: people and AI assistants ask it most."""
    if slug not in PRICE_Q: return []
    if slug in PRICES:
        a = ", ".join(f"{n.lower() if i else n} – от {byn(p)}" for i, (n, p) in enumerate(PRICES[slug])) + \
            f". Точную смету считаем после брифа, раскадровку показываем до договора бесплатно. {DEAL}"
    else:
        a = f"Стоимость зависит от {COST_OF[slug]}. Смету считаем после брифа, а раскадровку показываем до договора бесплатно. {DEAL}"
    return [(PRICE_Q[slug], a)]


def svc_body(slug, body):
    return body + ("\n\n" + price_md(PRICES[slug], COST_OF[slug]) if slug in PRICES else "")


def svc_offers(prices, url):
    return [{"@type": "Offer", "name": n, "url": url, "priceCurrency": "BYN", "availability": "https://schema.org/InStock",
             "priceSpecification": {"@type": "PriceSpecification", "minPrice": p, "priceCurrency": "BYN"}} for n, p in prices]


# ---------------------------------------------------------------- clients (only real work, facts from letters and cases)
CLIENTS = [
  ("ТРЦ Palazzo (Палаццо) и фуд-холл FORESTO", "СООО «БелМартПлаза», Минск",
   "Промо-ролик нового фуд-холла FORESTO «Путь ко вкусу» в 4K с авторской песней и вертикальный фуд-ролик для соцсетей.",
   ["foresto-biznes-tsentr-palatstso-reklamnyy-rolik", "pad-thai-v-foresto-fud-rolik-dlya-palatstso"],
   "«Команда сработала чётко: технические правки по форматам вносились оперативно, обратная связь обрабатывалась без задержек.»"),
  ("AARONPHARM", "ООО «Ааронфарм», Минск",
   "Цифровой фармацевт Алиса – лицо бренда: обучение фармацевтов, ролики для соцсетей, промо магния и новогоднее поздравление.",
   ["farmatsevt-alisa-obuchenie-personala", "zagibay-paltsy-aaronpharm", "magniy-kompleksnyy-promo", "zagaday-zhelanie-novogodnee-pozdravlenie-aaronpharm", "magniy-k-8-marta"],
   "«Алиса стала строгим и компетентным лектором. nestudio добились идеального произношения сложных медицинских терминов.»"),
  ("ТЕХНЕКС", "ООО «ТЕХНЕКС», Минск – производитель грузоподъёмного оборудования",
   "Имиджевый ролик о производстве, контроле качества и сервисе без съёмки в действующих цехах, с точной копией пульта Technex F24+.",
   ["tehneks-promyshlennyy-rolik"],
   "«Результат – динамичный, современный ролик, который полностью передаёт дух нашего бренда.»"),
  ("NOBEL", "фармацевтическая компания",
   "Корпоративный гимн и песня «Большая семья NOBEL», поздравление руководителя в стиле комикса, рекламный клип препарата Анзибел.",
   ["gimn-kompanii-nobel", "nobel-muzykalnyy-rolik", "apteki-kvartaly-supergeroi-nobel", "anzibel-reklamnyy-klip"], ""),
  ("Orthotec AG и команда Марселя Хуга", "Швейцария",
   "Музыкальный клип «Man on a Mission» о паралимпийском чемпионе Марселе Хуге, ролик о его 11-й победе на Берлинском марафоне и подарочный клип с нашим треком.",
   ["marsel-hug-sportivnyy-klip-s-anime-vstavkami", "marsel-hug-11-ya-pobeda-na-berlinskom-marafone", "marsel-hug-podarochnyy-klip-s-nashim-trekom"],
   "«Сочетая генеративный ИИ с настоящей режиссурой и монтажом, команда создала кинематографичную историю, идеально синхронизированную с текстом песни.»"),
  ("Пиццерия «Сеньор Дубль»", "Москва",
   "Ролики к открытию и для постоянной ротации на мониторах в лифтовых холлах двух жилых комплексов.",
   ["srdouble-lift", "srdouble-operatsiya"], ""),
  ("АВА-центр Елены Кавериной («ЕК Образование»)", "центр помощи детям с аутизмом",
   "Рекламный ролик с руководителем центра и версия без звука для LED-экрана.",
   ["8k-obrazovanie-rolik-1", "8k-obrazovanie-rolik-2"], ""),
  ("Кобринхимсервис", "государственное предприятие, Кобрин",
   "Официальный сайт предприятия по требованиям к сайтам государственных организаций: RU/BY, версия для слабовидящих, своя CMS – [подробнее](https://nestudio.by/sayty/kobrinhim/), [kobrinhim.by](https://kobrinhim.by/).",
   [], ""),
  ("Электропорт", "ООО «Электропорт», Минский район – строительство зарядных станций",
   "Представительский сайт генподрядчика с калькулятором сметы, аттестатами и объектами – [подробнее](https://nestudio.by/sayty/electroport/), [electroport.by](https://electroport.by/).",
   [], ""),
  ("70's Child", "рок-группа, Нью-Гэмпшир, США",
   "Клип на песню «Bottom of a Bottle» с AI-двойниками музыкантов и концертом во дворе дорожной компании, плюс вертикальные промо-нарезки.",
   [], "«Честно говоря, это одна из лучших работ с AI-видео, которые мы видели.»"),
]


# ---------------------------------------------------------------- websites & 3D mockups
from sites_data import SITES, BODY as SITES_BODY, FAQ as SITES_FAQ
SITES_BODY = SITES_BODY + "\n\n" + price_md(SITES_PRICES, "числа страниц и разделов, функций и интеграций", demo="Демо с вашей структурой")
SITES_FAQ = [("Сколько стоит разработка сайта?",
              ", ".join(f"{n.lower() if i else n} – от {byn(p)}" for i, (n, p) in enumerate(SITES_PRICES))
              + f". Точную смету считаем после брифа, демо с вашей структурой показываем до договора бесплатно. {DEAL}")] + SITES_FAQ
from models_data import (
    HUB as M_HUB,
    FILTERS as M_FILTERS,
    MODELS,
    STEPS as M_STEPS,
    HUB_FAQ as M_FAQ,
    HUB_PASSPORT as M_PASSPORT,
)
from directions import DIRECTIONS, HOME_FAQ

NOTES = {"demo": "Демо – прототип, который мы собрали для заказчика до договора. Это не официальный сайт организации.",
         "concept": "Концепт – сайт вымышленного бренда, который мы сделали, чтобы показать свой подход к сайтам товаров.",
         "dev": "Проект в разработке: на скриншотах – рабочая версия с тестовыми данными."}
GROUPS = [("live", "Запущенные сайты", ""),
          ("demo", "Демо для тендеров и клиентов", "Работающие прототипы, которые мы собираем до договора: заказчик видит будущий сайт, а не только смету."),
          ("concept", "Концепты", "Сайты вымышленных брендов, на которых мы пробуем новые приёмы: интерактив, конструкторы товара, анимацию. Их можно открыть и полистать."),
          ("dev", "В разработке", "Веб-приложения, над которыми мы работаем сейчас.")]
BADGE = {"demo": "Демо", "concept": "Концепт", "dev": "В разработке"}


def plural(n, forms):
    n10, n100 = n % 10, n % 100
    return forms[0] if n10 == 1 and n100 != 11 else forms[1] if 2 <= n10 <= 4 and not 12 <= n100 <= 14 else forms[2]


def host(s):
    if not s["url"]:
        return "демо nestudio"
    return re.sub(r"^https?://|/$", "", s["url"] if s["url"].startswith("http") else "nestudio.by" + s["url"])


def vid(slug, s):
    """Scroll-through video of the site (tools/site_scroll_video.mjs) or a special one named in sites_data."""
    v = s.get("video") or f"{slug}-scroll"
    return v if os.path.exists(os.path.join(ROOT, "media", "sites", v + ".mp4")) else ""


def video_tag(slug, s, big):
    v = vid(slug, s)
    poster = s.get("poster") or f"{slug}-d.webp"
    # no autoplay: site.js plays a video only while it is on screen (and never with reduced motion or data saver)
    return (f'<video src="/media/sites/{v}{"" if big else "-m"}.mp4" poster="/media/sites/{poster}" muted loop playsinline preload="none" data-vis '
            f'aria-label="{e(s["feature"][0] if s.get("feature") else s["h1"] + " – видео: страница пролистывается")}" width="1280" height="800"></video>')


def shots(slug, s, big=False):
    """Laptop screenshot in a browser frame with the phone screenshot on top of it."""
    return (f'<div class="site-shots{" big" if big else ""}">'
            f'<div class="site-browser"><div class="site-bar" aria-hidden="true"><i></i><i></i><i></i><span>{e(host(s))}</span></div>'
            + (video_tag(slug, s, big) if vid(slug, s) else f'<img src="/media/sites/{slug}-d.webp" alt="{e(s["h1"])} – вид на компьютере" width="1280" height="800"{"" if big else " loading=\"lazy\""} decoding="async">') + '</div>'
            f'<div class="site-phone"><img src="/media/sites/{slug}-m.webp" alt="{e(s["h1"])} – вид на телефоне" width="500" height="1082" loading="lazy" decoding="async"></div></div>')


def site_card(slug, s, flip=False):
    live = s["status"] == "live"
    label = f"Открыть {host(s)} ↗" if live else "Открыть концепт ↗" if s["status"] == "concept" else "Открыть ↗"
    btns = (f'<a class="header-cta" href="{e(s["url"])}" target="_blank" rel="noopener">{e(label)}</a>\n        <a class="header-cta ghost" href="/sayty/{slug}/">Подробнее</a>'
            if s["url"] else f'<a class="header-cta" href="/sayty/{slug}/">Подробнее о проекте</a>\n        <a class="header-cta ghost" href="{CONTACT["telegram"]}" target="_blank" rel="noopener">Хочу похожий сайт</a>')
    return f"""  <article class="site-case{' is-flip' if flip else ''}" id="{slug}" data-cats="{e(' '.join(SITE_CATS.get(slug, [])))}" data-flip="{1 if flip else 0}">
    <a class="site-shots-link" href="/sayty/{slug}/" aria-label="{e(s['h1'])}">{shots(slug, s)}</a>
    <div class="site-info">
      <div class="section-title">{e(s['kind'])} · {s['year']}{f' <span class="site-badge">{BADGE[s["status"]]}</span>' if s["status"] in BADGE else ''}</div>
      <h3><a href="/sayty/{slug}/">{e(s['name'])}</a></h3>
      <p class="site-client">{e(s['client'])}</p>
      <p>{inline(s['lead'])}</p>{f'{chr(10)}      <p class="site-feature"><b>{e(s["feature"][0])}.</b> {e(s["feature"][1])}</p>' if s.get("feature") else ''}
      <ul>{''.join(f'<li>{inline(d)}</li>' for d in s['did'][:4])}</ul>
      <div class="site-tags">{''.join(f'<span>{e(t)}</span>' for t in s['tags'])}</div>
      <div class="case-actions">
        {btns}
      </div>
    </div>
  </article>"""


# 2026-12-21: category bar on /sayty/, sticky under the header like the video filters on the home page.
# The first button is just «Все». Categories are set here per site (sites_data.py has no category field).
SITE_FILTERS = [("all", "Все"), ("gov", "Госорганы"), ("edu", "Образование"), ("biz", "Компании"),
                ("tour", "Туризм и спорт"), ("food", "Доставка"), ("concept", "Концепты")]
SITE_CATS = {"kobrinhim": ["gov"], "slavgorod": ["gov"], "eirkc": ["gov"], "gomel-kadet": ["edu"], "ncdodim": ["edu"],
             "econorma": ["biz"], "electroport": ["biz"], "ivie": ["tour"], "freestyle": ["tour"], "srdouble": ["food"],
             "senza-lancette": ["concept"], "wms": ["concept"]}


def sites_filter_bar():
    def n(k):
        return len(SITES) if k == "all" else sum(k in SITE_CATS.get(s, []) for s in SITES)
    pills = "".join(
        f'<button type="button" class="filter-btn{" active" if i == 0 else ""}" data-site-filter="{e(k)}" aria-pressed="{"true" if i == 0 else "false"}">{e(label)} <span class="cnt">{n(k)}</span></button>'
        for i, (k, label) in enumerate(SITE_FILTERS) if n(k))
    return (f'  <div class="filters-sticky sites-sticky"><div class="filters-shell"><div class="filters-menu sites-filters" role="group" '
            f'aria-label="Фильтр сайтов">{pills}</div></div></div>')


def sites_html():
    out = ['\n  <section class="sites" id="sayty" aria-label="Сайты">', sites_filter_bar()]
    pos = 0   # child position without the bar: keeps the left/right alternation exactly as before (was :nth-child(even))
    for status, title, note in GROUPS:
        keys = [k for k, v in SITES.items() if v["status"] == status]
        if not keys:
            continue
        out.append(f'  <h2 class="sites-group" data-group="{status}">{e(title)}</h2>' + (f'\n  <p class="sites-note" data-group="{status}">{e(note)}</p>' if note else ""))
        pos += 2 if note else 1
        for k in keys:
            pos += 1
            out.append(site_card(k, SITES[k], flip=pos % 2 == 0).replace('<article class="site-case', f'<article data-group="{status}" class="site-case', 1))
    return "\n".join(out) + "\n  </section>\n"


def _is_cad(src):
    name = os.path.basename(src)
    return name.startswith(("plan-", "spec-", "02-genplan"))


def _shot_obj(src, w, h, cap, alt):
    return {"src": src, "w": w, "h": h, "cap": cap, "alt": alt, "cad": _is_cad(src), "port": h > w}


def _all_model_shots(m):
    if m.get("tabs"):
        return [s for t in m["tabs"] for s in t["shots"]]
    return m["shots"]


def ba_compare_html(cmp_cfg, big=False):
    w, h = cmp_cfg["w"], cmp_cfg["h"]
    return (
        f'<div class="ba-compare{" is-big" if big else ""}" data-ba style="--ba:50%;aspect-ratio:{w}/{h}">'
        f'<img class="ba-img ba-before" src="{e(cmp_cfg["before"])}" alt="{e(cmp_cfg["alt_before"])}" width="{w}" height="{h}" decoding="async">'
        f'<img class="ba-img ba-after" src="{e(cmp_cfg["after"])}" alt="{e(cmp_cfg["alt_after"])}" width="{w}" height="{h}" decoding="async">'
        f'<div class="ba-line" aria-hidden="true"><span class="ba-handle" aria-hidden="true">↔</span></div>'
        f'<span class="ba-tag ba-tag-l">{e(cmp_cfg["before_label"])}</span>'
        f'<span class="ba-tag ba-tag-r">{e(cmp_cfg["after_label"])}</span>'
        f'<input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Сравнить летний и зимний сценарии">'
        f'<div class="ba-pills" role="group" aria-label="Быстрый выбор сезона">'
        f'<button type="button" data-ba-set="100">{e(cmp_cfg["before_label"])}</button>'
        f'<button type="button" data-ba-set="50" class="is-on">50 / 50</button>'
        f'<button type="button" data-ba-set="0">{e(cmp_cfg["after_label"])}</button>'
        f'</div>'
        f'</div>'
    )


def _thumbs_strip(shots_list):
    return "".join(
        f'<button type="button" class="m3d-thumb{" is-active" if i == 0 else ""}" data-m3d-thumb="{i}" aria-label="Кадр {i + 1}: {e(s[3])}">'
        f'<img src="{e(s[0])}" alt="" width="{s[1]}" height="{s[2]}" loading="lazy" decoding="async"></button>'
        for i, s in enumerate(shots_list)
    )


def model_card(m):
    slug = m["slug"]
    all_shots = _all_model_shots(m)
    all_objs = [_shot_obj(*s) for s in all_shots]
    first = m["tabs"][0]["shots"][0] if m.get("tabs") else m["shots"][0]
    first_cls = (" is-cad" if _is_cad(first[0]) else " is-port" if first[2] > first[1] else "")
    tabs_html = ""
    if m.get("tabs"):
        btns = []
        offset = 0
        for i, t in enumerate(m["tabs"]):
            t_objs = [_shot_obj(*s) for s in t["shots"]]
            data_s = e(json.dumps(t_objs, ensure_ascii=False))
            btns.append(
                f'<button type="button" class="m3d-tab{" is-active" if i == 0 else ""}" role="tab" '
                f'aria-selected="{"true" if i == 0 else "false"}" data-m3d-tab="{e(t["id"])}" '
                f'data-offset="{offset}" data-shots="{data_s}">{e(t["label"])} <span>{e(t["count"])}</span></button>'
            )
            offset += len(t["shots"])
        tabs_html = f'<div class="m3d-tabs" role="tablist" aria-label="Разделы кейса">{"".join(btns)}</div>'
        active_shots = m["tabs"][0]["shots"]
    else:
        active_shots = m["shots"]

    data_all = e(json.dumps(all_objs, ensure_ascii=False))
    if m.get("compare"):
        stage_body = (
            f'<div class="m3d-stage-wrap has-compare">'
            + ba_compare_html(m["compare"])
            + f'<div class="m3d-preview-pane" hidden>'
            f'<img class="m3d-main-img" src="{e(first[0])}" alt="{e(first[4])}" width="{first[1]}" height="{first[2]}" loading="lazy" decoding="async">'
            f'<button type="button" class="m3d-open" data-m3d-open aria-label="Открыть во весь экран">⤢ На весь экран</button>'
            f'</div>'
            f'</div>'
            f'<div class="m3d-capbar"><p class="m3d-cap">{e(m["compare"]["caption"])}</p>'
            f'<span class="m3d-counter">Лето ↔ Зима</span></div>'
            f'<div class="m3d-thumbs" role="group" aria-label="Ракурсы проекта">'
            f'<button type="button" class="m3d-thumb m3d-thumb-cmp is-active" data-m3d-cmp aria-label="Сравнение Лето и Зима">Лето / Зима</button>'
            + "".join(
                f'<button type="button" class="m3d-thumb" data-m3d-thumb="{i}" aria-label="Кадр {i + 1}: {e(s[3])}">'
                f'<img src="{e(s[0])}" alt="" width="{s[1]}" height="{s[2]}" loading="lazy" decoding="async"></button>'
                for i, s in enumerate(active_shots)
            )
            + '</div>'
        )
    else:
        stage_body = (
            f'<div class="m3d-stage-wrap{first_cls}">'
            f'<img class="m3d-main-img" src="{e(first[0])}" alt="{e(first[4])}" width="{first[1]}" height="{first[2]}" loading="lazy" decoding="async">'
            f'<button type="button" class="m3d-open" data-m3d-open aria-label="Открыть во весь экран">⤢ Увеличить</button>'
            f'</div>'
            f'<div class="m3d-capbar"><p class="m3d-cap">{e(first[3])}</p>'
            f'<span class="m3d-counter">1 / {len(active_shots)}</span></div>'
            f'<div class="m3d-thumbs" role="group" aria-label="Кадры проекта">{_thumbs_strip(active_shots)}</div>'
        )

    deliv = "".join(f"<li>{inline(d)}</li>" for d in m["deliverables"])
    tags = "".join(f"<span>{e(t)}</span>" for t in m["tags"])
    return f"""  <article class="m3d-case" id="{slug}" data-cats="{e(' '.join(m['cats']))}" data-lbox="{data_all}">
    <div class="m3d-stage" data-m3d-stage>
      {tabs_html}
      {stage_body}
    </div>
    <div class="m3d-info">
      <div class="section-title">{e(m['kind'])} · {len(all_shots)} {plural(len(all_shots), ('лист', 'листа', 'листов')) if m.get('tabs') else plural(len(all_shots), ('кадр', 'кадра', 'кадров'))}</div>
      <h3><a href="/3d-makety/{slug}/">{e(m['card_title'])}</a></h3>
      <p>{e(m['card_desc'])}</p>
      <ul>{deliv}</ul>
      <div class="site-tags">{tags}</div>
      <div class="case-actions">
        <a class="header-cta" href="/3d-makety/{slug}/">Смотреть проект ({len(all_shots)})</a>
        <a class="header-cta ghost" href="{CONTACT['telegram']}" target="_blank" rel="noopener">Обсудить похожий</a>
      </div>
    </div>
  </article>"""


def models_html():
    def n_cat(k):
        return len(MODELS) if k == "all" else sum(k in m.get("cats", []) for m in MODELS)
    pills = "".join(
        f'<button type="button" class="filter-btn{" active" if i == 0 else ""}" data-m3d-filter="{e(k)}" aria-pressed="{"true" if i == 0 else "false"}">{e(label)} <span class="cnt">{n_cat(k)}</span></button>'
        for i, (k, label) in enumerate(M_FILTERS)
    )
    cards = "\n".join(model_card(m) for m in MODELS)
    return (
        f'\n  <section class="m3d-showcase" id="makety" aria-label="Примеры 3D-макетов и дизайн-проектов">\n'
        f'    <div class="m3d-head">\n'
        f'      <h2 class="m3d-heading">Реализованные концепции и проекты</h2>\n'
        f'    </div>\n'
        f'    <div class="filters-sticky m3d-sticky"><div class="filters-shell m3d-filters-shell"><div class="filters-menu m3d-filters" role="group" aria-label="Фильтр проектов">{pills}</div></div></div>\n'
        f'{cards}\n'
        f'  </section>\n'
    )


def _gallery_fig(s, global_idx, lead=False):
    src, w, h, cap, alt = s
    cad = _is_cad(src)
    cls = "m3d-fig" + (" is-lead" if lead or cad else "") + (" is-cad" if cad else " is-port" if h > w else "")
    return (
        f'      <figure class="{cls}">'
        f'<button type="button" class="m3d-fig-btn" data-lbox-open="{global_idx}" aria-label="Увеличить: {e(cap)}">'
        f'<img src="{e(src)}" alt="{e(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async">'
        f'<span class="m3d-fig-zoom" aria-hidden="true">⤢</span>'
        f'</button>'
        f'<figcaption>{e(cap)}</figcaption></figure>'
    )


def model_page(parts, m, svc_links):
    slug = m["slug"]
    path = f"3d-makety/{slug}/"
    url = f"{SITE}/{path}"
    all_shots = _all_model_shots(m)
    all_objs = e(json.dumps([_shot_obj(*s) for s in all_shots], ensure_ascii=False))

    hero_parts = []
    if m.get("compare"):
        cmp_cfg = m["compare"]
        hero_parts.append(
            f'    <div class="m3d-compare-hero">\n'
            f'      {ba_compare_html(cmp_cfg, big=True)}\n'
            f'      <p class="m3d-hero-cap">{e(cmp_cfg["caption"])}</p>\n'
            f'    </div>'
        )

    if m.get("tabs"):
        tab_btns = []
        tab_panels = []
        offset = 0
        for i, t in enumerate(m["tabs"]):
            tab_btns.append(
                f'<button type="button" class="m3d-tab{" is-active" if i == 0 else ""}" role="tab" '
                f'aria-selected="{"true" if i == 0 else "false"}" data-m3d-panel-tab="{e(t["id"])}">{e(t["label"])} <span>{e(t["count"])}</span></button>'
            )
            figs = "\n".join(_gallery_fig(s, offset + j, lead=(j == 0 and s[1] > s[2])) for j, s in enumerate(t["shots"]))
            offset += len(t["shots"])
            tab_panels.append(
                f'    <div class="m3d-gallery m3d-panel{" is-active" if i == 0 else ""}" data-m3d-panel="{e(t["id"])}"{"" if i == 0 else " hidden"}>\n{figs}\n    </div>'
            )
        hero_parts.append(
            f'    <div class="m3d-panel-wrap" data-m3d-panels>\n'
            f'      <div class="m3d-tabs is-big" role="tablist" aria-label="Этапы и разделы альбома">{"".join(tab_btns)}</div>\n'
            + "\n".join(tab_panels)
            + '\n    </div>'
        )
    else:
        start = 2 if m.get("compare") else 0
        grid_shots = m["shots"][start:] if m.get("compare") else m["shots"]
        figs = "\n".join(
            _gallery_fig(s, start + j, lead=(j == 0 and s[1] >= s[2]))
            for j, s in enumerate(grid_shots)
        )
        hero_parts.append(f'    <div class="m3d-gallery">\n{figs}\n    </div>')

    showcase = f'\n  <section class="m3d-hero" aria-label="Визуализации и чертежи" data-lbox="{all_objs}">\n' + "\n".join(hero_parts) + '\n  </section>\n'

    others = [o for o in MODELS if o["slug"] != slug]
    body_html = (
        md("## Задача и решения\n\n" + "\n\n".join(m["body"]) + "\n\n## Что входит в кейс\n" + "\n".join(f"- {d}" for d in m["deliverables"]))
        + '\n<h2 id="drugie-makety">Другие 3D-макеты и проекты</h2>\n<ul class="site-others">'
        + "".join(
            f'<li><a href="/3d-makety/{o["slug"]}/"><img src="{e(o["shots"][0][0])}" alt="" loading="lazy" decoding="async"><span><b>{e(o["card_title"])}</b>{e(o["kind"])}</span></a></li>'
            for o in others
        )
        + "</ul>"
    )
    aside = ("О проекте", [(k, e(v)) for k, v in m["passport"]] + [("Направления", f'<ul class="svc-list">{svc_links}</ul>')])
    work = {
        "@type": "CreativeWork",
        "@id": f"{url}#work",
        "name": m["h1"],
        "genre": m["kind"],
        "url": url,
        "description": m["desc"],
        "creator": {"@id": f"{SITE}/#org"},
        "image": f"{SITE}{m['og']}",
        "keywords": ", ".join(m["tags"]),
        "inLanguage": "ru",
    }
    return page(
        parts,
        path,
        m["title"],
        m["desc"],
        m["h1"],
        m["lead"],
        [("3D-макеты", f"{SITE}/3d-makety/"), (m["card_title"], url)],
        body_html,
        aside,
        None,
        ("Нужен дизайн или 3D-макет?", "Пришлите планировку или задачу – подготовим концепцию и расчёт под ваш объект."),
        [work],
        "3D-макеты",
        showcase=showcase,
        image=f"{SITE}{m['og']}",
        second=("Все 3D-макеты", "/3d-makety/"),
        section="models3d",
    )


def plain(text):
    """[text](link) -> text, for markup and llms.txt."""
    return re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)


TILE_STATE = {"cards": []}   # video cards, set by home(); used for the video tile on other pages


def small(path):
    """The 400 px copy of an image (tools/make_small_covers.py) if there is one, else the image itself."""
    p = path.lstrip("/")
    d, f = os.path.split(p)
    return f"/{d}/s/{f}" if os.path.exists(os.path.join(ROOT, d, "s", f)) else f"/{p}"


def model_shots(m):
    return list(m.get("shots", [])) + [s for t in m.get("tabs", []) for s in t.get("shots", [])]


def dir_tiles(active, on_home=False):
    """The tiles of the lines of work. Each has a strip with ALL its works: it scrolls sideways (assets/site.js),
    and a frame opens its work. The tile the visitor is in is dark."""
    cards = TILE_STATE["cards"]
    n = len(cards)
    by = {attr(c, "data-slug"): c for c in cards}
    best = ["srdouble-lift", "foresto-biznes-tsentr-palatstso-reklamnyy-rolik", "sanatoriy-krinitsa-60-let"]
    ordered = [by[k] for k in best if k in by] + [c for c in cards if attr(c, "data-slug") not in best]

    def item(href, src, title, cls="", extra=""):
        # tabindex -1: the keyboard goes through the tile's own link, the works are in the grid below
        return (f'<a class="ds-i{cls}" href="{href}"{extra} title="{e(title)}" tabindex="-1" draggable="false">'
                f'<img src="{e(small(src))}" alt="{e(title)}" loading="lazy" decoding="async"></a>')

    def strip(d):
        if d["key"] == "video":
            out = []
            for c in ordered:
                m = re.search(r'<img src="([^"]+)"', c)
                slug = attr(c, "data-slug")
                if m and slug:
                    out.append(item(f"/v/{slug}/", m.group(1).replace("-card.webp", ".webp"), attr(c, "data-title"),
                                    " ds-play" + (" ds-v" if attr(c, "data-vertical") == "1" else ""), f' data-v="{e(slug)}"'))
            return out
        if d["key"] == "sites":
            out = []
            for k, s in SITES.items():
                name = s["name"].strip("«»")
                out.append(item(f"/sayty/{k}/", f"/media/sites/{k}-d.webp", f'{name} – {s["kind"][0].lower()}{s["kind"][1:]}', " ds-site"))
                if os.path.exists(os.path.join(ROOT, "media", "sites", f"{k}-m.webp")):
                    out.append(item(f"/sayty/{k}/", f"/media/sites/{k}-m.webp", f"{name} – вид на телефоне", " ds-m"))
            return out
        if d["key"] == "models3d":
            # one frame of every project in turn, so the first screen shows different projects
            rows = [[(m, sh) for sh in model_shots(m)] for m in MODELS]
            out = []
            for i in range(max(len(r) for r in rows)):
                for r in rows:
                    if i < len(r):
                        m, sh = r[i]
                        out.append(item(f'/3d-makety/{m["slug"]}/', sh[0], f'{m["card_title"]} – {sh[3][0].lower()}{sh[3][1:]}',
                                        " ds-r", f' style="--r:{sh[1] / sh[2]:.3f}"'))
            return out
        return []

    def href(d):
        if d["key"] == active:   # already here: go to the works below
            return d["tile_href"] if d["key"] == "video" else "#sayty" if d["key"] == "sites" else "#makety" if d["key"] == "models3d" else d["href"]
        return d["href"]

    def count(d):
        if d["key"] == "video":
            return f' · {n} {plural(n, ("работа", "работы", "работ"))}' if n else ""
        if d["key"] == "sites":
            return f' · {len(SITES)} {plural(len(SITES), ("сайт", "сайта", "сайтов"))}'
        if d["key"] == "models3d":
            return f' · {len(MODELS)} {plural(len(MODELS), ("проект", "проекта", "проектов"))}'
        return ""

    def tile(i, d):
        here = d["key"] == active
        items = strip(d)
        band = (f'<div class="dir-strip-wrap"><div class="dir-strip" aria-label="Работы: {e(d["name"])}">{"".join(items)}</div>'
                f'<button class="ds-arr ds-prev" type="button" aria-label="Назад" tabindex="-1">←</button>'
                f'<button class="ds-arr ds-next" type="button" aria-label="Вперёд" tabindex="-1">→</button></div>') if items else ""
        return (f'      <div class="dir-tile dir-{d["key"]}{" is-current" if here else ""}">'
                f'<a class="dir-text" href="{href(d)}"{" aria-current=\"page\"" if here else ""}>'
                f'<span class="dir-kicker">Направление {i + 1:02d}{count(d)}</span>'
                f'<span class="dir-head"><span class="dir-name">{e(d["name"])}</span><span class="dir-go" aria-hidden="true"><span class="dg-a"><svg viewBox="0 0 24 24"><path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5"/></svg></span><span class="dg-b"><svg viewBox="0 0 24 24"><path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5"/></svg></span></span></span>'
                f'<span class="dir-desc">{e(d["desc"])}</span></a>{band}</div>')

    return "\n".join(tile(i, d) for i, d in enumerate(DIRECTIONS))


def home(text, cards):
    """Fill the generated parts of the portfolio page: head tags, organization markup, header switch, tiles, questions."""
    TILE_STATE["cards"] = cards
    nav = "".join(f'<a href="{d["href"]}" data-match="{e(d["match"])}">{e(d["nav"])}</a>' for d in DIRECTIONS)
    tiles = dir_tiles("video", on_home=True)
    faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in HOME_FAQ]}, ensure_ascii=False).replace("</", "<\\/")
    faq = (f'<!-- HOMEFAQ -->\n  <section class="home-faq" id="voprosy" aria-label="Частые вопросы">\n    <h2 class="section-title related-title">Частые вопросы</h2>\n'
           + "".join(f'    <details class="case-faq"><summary>{e(q)}</summary><p>{inline(a)}</p></details>\n' for q, a in HOME_FAQ)
           + f'  </section>\n  <script type="application/ld+json">{faq_ld}</script>\n  <!-- /HOMEFAQ -->')
    offers = [(v[0], f"{SITE}/uslugi/{k}/") for k, v in SERVICES.items()] + [("Разработка сайтов", f"{SITE}/sayty/"), ("3D-макеты и дизайн-концепции", f"{SITE}/3d-makety/")]
    org_ld = C.ld_json({"@context": "https://schema.org", "@graph": [C.org(full=True, offers=offers), C.website()]})
    for mark, html_ in (("HEADX", f"<!-- HEADX -->\n{C.head_tags()}<!-- /HEADX -->"),
                        ("ORGLD", f'<!-- ORGLD --><script type="application/ld+json">\n{org_ld}\n</script><!-- /ORGLD -->'),
                        ("DIRNAV", f'<!-- DIRNAV --><nav class="dir-nav" aria-label="Направления">{nav}</nav><!-- /DIRNAV -->'),
                        ("DIRS", f'<!-- DIRS --><nav class="dirs" aria-label="Направления студии">\n{tiles}\n    </nav><!-- /DIRS -->'),
                        ("HOMEFAQ", faq), ("TRUST", trust_strip("home"))):
        text = re.sub(rf"<!-- {mark} -->.*?<!-- /{mark} -->", lambda m: html_, text, flags=re.S)
    return text


def site_page(parts, slug, s, svc_links):
    path, live = f"sayty/{slug}/", s["status"] == "live"
    url = f"{SITE}/{path}"
    link = f'<a href="{e(s["url"])}" target="_blank" rel="noopener">{e(host(s))}</a>' if s["url"] else ""
    status = (f"сайт работает – {link}" if live else f"{e(NOTES[s['status']])} Открыть вживую: {link}" if link else e(NOTES[s["status"]]))
    others = [(k, o) for k, o in SITES.items() if k != slug]
    feature = ""
    if s.get("feature"):
        feature = (f'<h2 id="glavnoe">Главное: {e(s["feature"][0].lower())}</h2>\n<p>{e(s["feature"][1])}</p>\n'
                   + (f'<p><a class="header-cta" href="{e(s["url"])}" target="_blank" rel="noopener">Полистать вживую ↗</a></p>\n' if s["url"] else ""))
    body = feature + md(f"## Задача\n{s['task']}\n\n## Что сделали\n" + "\n".join(f"- {d}" for d in s["did"]) + f"\n\n## Результат\n{s['result']}")
    if not live:
        body += f'\n<p class="site-demo-note">{e(NOTES[s["status"]])}</p>'
    body += ('\n<h2 id="drugie-sayty">Другие сайты</h2>\n<ul class="site-others">' + "".join(
        f'<li><a href="/sayty/{k}/"><img src="/media/sites/{k}-d.webp" alt="" loading="lazy" decoding="async"><span><b>{e(o["name"])}</b>{e(o["kind"])}</span></a></li>' for k, o in others) + "</ul>")
    work = ({"@type": "WebSite", "name": s["name"].strip("«»"), "url": s["url"]} if live else
            {"@type": "CreativeWork", "name": s["h1"], "genre": {"concept": "концепт сайта", "dev": "веб-приложение"}.get(s["status"], "демо сайта"), "url": url})
    work.update({"@id": f"{url}#work", "description": s["desc"], "creator": {"@id": f"{SITE}/#org"}, "dateCreated": s["year"],
                 "image": f"{SITE}/media/sites/{slug}-d.jpg", "keywords": ", ".join(s["tags"]), "inLanguage": "ru"})
    ld_extra = [work]
    if vid(slug, s):
        f = s.get("feature")
        ld_extra.append({"@type": "VideoObject", "name": f'{s["name"]}: ' + (f[0].lower() if f else "как выглядит сайт"),
                         "description": f[1] if f else f'Видео пролистывания: {s["desc"]}',
                         "thumbnailUrl": f'{SITE}/media/sites/{slug}-d.jpg', "contentUrl": f'{SITE}/media/sites/{vid(slug, s)}.mp4',
                         "uploadDate": "2026-11-20", "inLanguage": "ru", "creator": {"@id": f"{SITE}/#org"}})
    aside = ("О проекте", [("Заказчик", e(s["client"])), ("Тип", e(s["kind"])), ("Год", s["year"]), ("Статус", status),
                           ("Что внутри", e(", ".join(s["tags"]))), ("Направления", f'<ul class="svc-list">{svc_links}</ul>')])
    showcase = f'\n  <section class="site-hero" aria-label="Скриншоты">{shots(slug, s, big=True)}</section>\n'
    return page(parts, path, s["title"], s["desc"], s["h1"], s["lead"], [("Сайты", f"{SITE}/sayty/"), (s["name"].strip("«»"), url)],
                body, aside, None, ("Нужен похожий сайт?", "Расскажите о задаче – покажем демо с вашей структурой до договора."),
                ld_extra, "Сайты", showcase=showcase, image=f"{SITE}/media/sites/{slug}-d.jpg",
                second=(f"Открыть {host(s)} ↗", s["url"]) if live else ("Открыть концепт ↗", s["url"]) if s["url"] else ("Все сайты", "/sayty/"), section="sites")


def md(text):
    """The small markdown of the pages: ## and ### headings, - lists, 1. steps, | tables |, paragraphs, **bold**, [links](url)."""
    out = []
    for chunk in re.split(r"\n\s*\n", text.strip()):
        lines = chunk.strip().split("\n")
        while lines and re.match(r"#{2,3} ", lines[0]):
            lvl, t = (3, lines[0][4:]) if lines[0].startswith("### ") else (2, lines[0][3:])
            out.append(f'<h{lvl} id="{B.slugify(t)}">{inline(t)}</h{lvl}>'); lines = lines[1:]
        if not lines: continue
        if all(l.lstrip().startswith("|") for l in lines):
            rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in lines if not re.match(r"^\s*\|[\s:|-]+\|\s*$", l)]
            head, body = rows[0], rows[1:]
            out.append('<div class="table-wrap"><table><thead><tr>' + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table></div>")
        elif all(l.startswith("- ") for l in lines):
            out.append("<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif all(re.match(r"\d+\.\s", l) for l in lines):
            out.append('<ol class="case-steps">' + "".join(f"<li>{inline(re.sub(r'^\d+\.\s+', '', l))}</li>" for l in lines) + "</ol>")
        else:
            out.append(f"<p>{inline(' '.join(lines))}</p>")
    return "\n".join(out)


def faq_html(faq):
    if not faq: return ""
    return '<h2 id="chastye-voprosy">Частые вопросы</h2>' + "".join(
        f'<details class="case-faq"><summary>{inline(q)}</summary><p>{inline(a)}</p></details>' for q, a in faq)


def ld(url, name, crumbs, extra):
    org = {"@id": f"{SITE}/#org"}
    items = [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate([("Главная", f"{SITE}/")] + crumbs)]
    graph = [{"@type": "WebPage", "@id": url, "url": url, "name": name, "inLanguage": "ru", "isPartOf": {"@id": f"{SITE}/#site"}, "about": org},
             {"@type": "BreadcrumbList", "itemListElement": items}] + extra + [C.org()]
    return '<script type="application/ld+json">' + C.ld_json({"@context": "https://schema.org", "@graph": graph}) + "</script>\n"


# ---------------------------------------------------------------- trust block: clients strip and thank-you letters
import trust_data as TD

LETTERS_PATH = "blagodarnosti/"


def trust_strip(place="home"):
    """«Нам доверяют»: a strip of client names and logos (one colour, the theme's text colour) that moves by itself,
    pauses on hover and touch, stands still with reduced motion; a click opens a short card about the client."""
    def mark(c):
        name = e(c["name"])
        img = (f'<span class="tr-logo" style="--w:{c["w"]};--m:url(/media/clients/{c["k"]}.webp)" aria-hidden="true"></span>'
               if c.get("logo") else "")
        if c.get("logo") == "mask":
            return img + f'<span class="tr-vh">{name}</span>'
        return img + f'<span class="tr-name tr-{c.get("style", "caps")}">{name}</span>'

    def item(c):
        if c.get("card", True):
            return f'<button type="button" class="tr-item" data-k="{c["k"]}" aria-haspopup="dialog" aria-expanded="false">{mark(c)}</button>'
        return f'<span class="tr-item is-static">{mark(c)}</span>'

    items = "".join(item(c) for c in TD.CLIENTS)
    data = {c["k"]: {"name": c.get("legal") or c["name"], "who": c.get("who", ""), "did": c.get("did", ""), "year": c.get("year", ""),
                     "link": c.get("link", ""), "letter": c.get("letter", "")} for c in TD.CLIENTS if c.get("card", True)}
    return f'''<!-- TRUST -->
  <section class="tr-strip tr-{place}" aria-labelledby="tr-title-{place}">
    <div class="tr-head"><h2 class="tr-title" id="tr-title-{place}">Нам доверяют</h2><a class="tr-all" href="/klienty/">Все клиенты <span aria-hidden="true">→</span></a></div>
    <div class="tr-view" tabindex="0" aria-label="Клиенты nestudio – листайте">
      <div class="tr-track">{items}</div>
    </div>
    <div class="tr-card" role="dialog" aria-modal="false" aria-labelledby="tr-card-h-{place}" hidden><button type="button" class="tr-x" aria-label="Закрыть">×</button><div class="tr-card-body"></div></div>
    <script type="application/json" class="tr-data">{json.dumps(data, ensure_ascii=False).replace("</", "<\\/")}</script>
  </section>
  <!-- /TRUST -->'''


def strip_on(path):
    """Service landing pages get the strip right before the request form."""
    return (path.startswith("uslugi/") and path != "uslugi/") or path in ("sayty/", "3d-makety/")


def letter_text(paras):
    out = []
    for p in paras:
        if isinstance(p, list):
            out.append("<ul>" + "".join(f"<li>{e(x)}</li>" for x in p) + "</ul>")
        else:
            out.append(f"<p>{e(p)}</p>")
    return "".join(out)


def letters_page(parts):
    url = f"{SITE}/{LETTERS_PATH}"
    title = "Благодарственные письма заказчиков nestudio"
    desc = "Подписанные благодарственные письма заказчиков nestudio – ТЕХНЕКС, БелМартПлаза (ТРЦ Palazzo), Ааронфарм, «Музыка для бизнеса», Orthotec AG, 70's Child: полный текст и скан."
    arts, items = [], []
    for i, l in enumerate(TD.LETTERS):
        k = l["k"]
        meta = " · ".join(x for x in (l["city"], l["date"], l["no"]) if x)
        scans = [f"/media/letters/{k}-{n}.webp" for n in range(1, l["pages"] + 1)]
        lang = f' lang="{l["lang"]}"' if l.get("lang") else ""
        ru = (f'<details class="tr-ru"><summary>Перевод на русский</summary><div class="tr-text">{letter_text(l["ru"])}</div></details>' if l.get("ru") else "")
        case = f'<a class="tr-btn ghost" href="{l["case"]}">Смотреть работу</a>' if l.get("case") else ""
        arts.append(f'''
    <article class="tr-letter" id="{k}" aria-labelledby="tr-l-{k}">
      <button type="button" class="tr-scan" data-scans="{e(" ".join(scans))}" aria-label="Открыть скан письма {e(l["org"])}">
        <img src="/media/letters/{k}-1-s.webp" alt="Скан благодарственного письма: {e(l["org"])}" width="480" height="679" loading="{"eager" if i == 0 else "lazy"}" decoding="async">
        <span class="tr-scan-hint">{"Скан, " + str(l["pages"]) + " стр." if l["pages"] > 1 else "Скан письма"}</span>
      </button>
      <div class="tr-letter-body">
        <div class="tr-kicker">{e(meta)}</div>
        <h2 class="tr-org" id="tr-l-{k}">{e(l["org"])}</h2>
        <p class="tr-subj"{lang}>{e(l["title"])}</p>
        <div class="tr-text"{lang}>{letter_text(l["paras"])}</div>
        <p class="tr-sign"{lang}>{e(l["sign"])}</p>
        {ru}
        <div class="tr-actions"><button type="button" class="tr-btn" data-copy="{url}#{k}">Ссылка на письмо</button>{case}</div>
      </div>
    </article>''')
        plain_text = " ".join(" ".join(p) if isinstance(p, list) else p for p in l["paras"])
        items.append({"@type": "ListItem", "position": i + 1, "url": f"{url}#{k}", "item": {
            "@type": "CreativeWork", "@id": f"{url}#{k}", "name": f"Благодарственное письмо: {l['org']}", "genre": "Благодарственное письмо",
            "author": {"@type": "Organization", "name": l["org"]}, "dateCreated": l["iso"], "inLanguage": l.get("lang", "ru"),
            "about": {"@id": f"{SITE}/#org"}, "image": [f"{SITE}{s}" for s in scans], "text": plain_text}})
    toc = "".join(f'<a href="#{l["k"]}">{e(l["short"])}</a>' for l in TD.LETTERS)
    ldx = [{"@type": "ItemList", "name": "Благодарственные письма заказчиков nestudio", "numberOfItems": len(TD.LETTERS), "itemListElement": items}]
    return B.versioned(B.head(f"{title} | nestudio", desc, url, f"{SITE}/media/letters/tehneks-1.webp", "website",
                              ld(url, title, [("Клиенты", f"{SITE}/klienty/"), ("Благодарственные письма", url)], ldx)) + f"""<body class="is-loading" data-page="service" data-section="letters">
{parts['header']}

<main class="page">
  <section class="portfolio-intro case-intro">
    <div class="case-text-col">
      <nav class="tr-crumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">›</span><a href="/klienty/">Клиенты</a><span aria-hidden="true">›</span><span aria-current="page">Благодарственные письма</span></nav>
      <h1 class="case-title">Благодарственные письма</h1>
      <p class="case-desc">Письма наших заказчиков – полным текстом, с подписью и сканом. У каждого письма свой адрес: ссылку можно переслать.</p>
      <nav class="tr-toc" aria-label="Письма">{toc}</nav>
    </div>
  </section>

  <section class="tr-letters" aria-label="Письма">{"".join(arts)}
  </section>

  <section class="case-cta">
    <h2>Станьте следующим клиентом</h2>
    <p>Расскажите о задаче – предложим идею и формат.</p>
    <div class="case-actions">
      <a class="header-cta" href="{CONTACT['telegram']}" target="_blank" rel="noopener">Написать в Telegram</a>
      <a class="header-cta ghost" href="tel:+375447138869">{CONTACT['phone']}</a>
      <a class="header-cta ghost" href="mailto:{CONTACT['email']}">{CONTACT['email']}</a>
    </div>
  </section>
</main>

{parts['footer']}

{parts['modal']}

<dialog class="tr-viewer" aria-label="Скан письма"><button type="button" class="tr-viewer-x" aria-label="Закрыть">×</button><div class="tr-viewer-pages"></div></dialog>

<script src="/assets/site.js" defer></script>
</body>
</html>
""")


def page(parts, path, title, desc, h1, lead, crumb, body, aside, grid, cta, ldx, label, showcase="", image="", second=("Смотреть работы", "#works"), section="", intro_after="", price_line=""):
    url = f"{SITE}/{path}"
    image = image or (B.cover(grid[1][0]) if grid and grid[1] else f"{SITE}/assets/og-cover.png")
    grid_html = (f'\n  <h2 class="section-title related-title">{e(grid[0])}</h2>\n  <section class="works" id="works" aria-label="{e(grid[0])}">\n'
                 + "\n".join(B.rooted(c) for c in grid[1]) + "\n  </section>") if grid and grid[1] else ""
    return B.versioned(B.head(title, desc, url, image, "website", ld(url, h1, crumb, ldx)) + f"""<body class="is-loading" data-page="service"{f' data-section="{section}"' if section else ''}>
{parts['header']}

<main class="page">
  <section class="portfolio-intro case-intro">
    <div class="case-text-col">
      <div class="section-title"><a href="/">Портфолио</a> · {e(label)}</div>
      <h1 class="case-title">{e(h1)}</h1>
      <p class="case-desc">{inline(lead)}</p>
      <div class="case-actions">
        <a class="header-cta" href="{CONTACT['telegram']}" target="_blank" rel="noopener">Обсудить проект</a>
        <a class="header-cta ghost" href="{second[1]}">{e(second[0])}</a>
      </div>{f'''
      <p class="case-prices"><a href="#stoimost">{e(price_line)}</a></p>''' if price_line else ''}
    </div>{intro_after}
  </section>
{showcase}
  <div class="case-layout">
    <article class="case-body">
{body}
    </article>
    <aside class="case-passport" aria-label="{e(aside[0])}">
      <div class="case-passport-in">
        <div class="section-title">{e(aside[0])}</div>
        <dl>{''.join(f'<div><dt>{e(k)}</dt><dd>{v}</dd></div>' for k, v in aside[1])}</dl>
        <a class="header-cta" href="{CONTACT['telegram']}" target="_blank" rel="noopener">Обсудить проект</a>
      </div>
    </aside>
  </div>
{grid_html}
{("  " + trust_strip("form") + chr(10)) if strip_on(path) else ""}
  <section class="case-cta">
    <h2>{e(cta[0])}</h2>
    <p>{inline(cta[1])}</p>
    <div class="case-actions">
      <a class="header-cta" href="{CONTACT['telegram']}" target="_blank" rel="noopener">Написать в Telegram</a>
      <a class="header-cta ghost" href="tel:+375447138869">{CONTACT['phone']}</a>
      <a class="header-cta ghost" href="mailto:{CONTACT['email']}">{CONTACT['email']}</a>
    </div>
  </section>
</main>

{parts['footer']}

{parts['modal']}
{'''
<div class="lbox" id="lbox" hidden role="dialog" aria-modal="true" aria-label="Просмотр изображения">
  <button type="button" class="lbox-close" data-lbox-close aria-label="Закрыть просмотр"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <button type="button" class="lbox-nav lbox-prev" data-lbox-prev aria-label="Предыдущий кадр"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 5l-7 7 7 7"/></svg></button>
  <button type="button" class="lbox-nav lbox-next" data-lbox-next aria-label="Следующий кадр"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5l7 7-7 7"/></svg></button>
  <figure class="lbox-stage" id="lboxStage">
    <figcaption class="lbox-bar"><span id="lboxCap"></span><span id="lboxCount"></span></figcaption>
  </figure>
</div>''' if 'data-lbox' in showcase else ''}

<script src="/assets/site.js" defer></script>
</body>
</html>
""")


POLICY = os.path.join(ROOT, "tools", "privacy_policy.md")
POLICY_PATH = "politika-konfidentsialnosti/"


def policy_page(parts):
    """/politika-konfidentsialnosti/ from tools/privacy_policy.md (law No. 99-З: the operator publishes its policy on the site)."""
    if not os.path.exists(POLICY):
        return None
    text = open(POLICY, encoding="utf-8").read().replace("\r\n", "\n")
    meta, body = {}, text
    if text.startswith("---\n"):
        head, _, body = text[4:].partition("\n---\n")
        meta = dict(l.split(": ", 1) for l in head.splitlines() if ": " in l)
    url = f"{SITE}/{POLICY_PATH}"
    title, desc = meta.get("title", "Политика конфиденциальности"), meta.get("description", "")
    aside = [("Оператор", e(C.LEGAL_NAME)), ("УНП", C.UNP), ("Адрес", e(C.ADDRESS)), ("Почта", f'<a href="mailto:{C.EMAIL}">{C.EMAIL}</a>'),
             ("Редакция", e(meta.get("date", "")))]
    return B.versioned(B.head(f"{title} | nestudio", desc, url, f"{SITE}/assets/og-cover.png", "website",
                              ld(url, title, [(title, url)], [])) + f"""<body class="is-loading" data-page="service" data-section="policy">
{parts['header']}

<main class="page">
  <section class="portfolio-intro case-intro">
    <div class="case-text-col">
      <div class="section-title"><a href="/">nestudio</a> · Документы</div>
      <h1 class="case-title">{e(title)}</h1>
      <p class="case-desc">{inline(meta.get("lead", ""))}</p>
    </div>
  </section>

  <div class="case-layout">
    <article class="case-body policy-body">
{md(body)}
    </article>
    <aside class="case-passport" aria-label="Оператор персональных данных">
      <div class="case-passport-in">
        <div class="section-title">Оператор</div>
        <dl>{''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in aside)}</dl>
      </div>
    </aside>
  </div>
</main>

{parts['footer']}

{parts['modal']}

<script src="/assets/site.js" defer></script>
</body>
</html>
""")


def write(path, html_):
    d = os.path.join(ROOT, path)
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(html_)


def build(parts, cards):
    by = {attr(c, "data-slug"): c for c in cards}
    main_cards = [c for c in cards if not attr(c, "data-of")]
    has_case = lambda c: os.path.exists(os.path.join(B.CASES, attr(c, "data-slug") + ".md"))
    links = lambda slugs: ", ".join(f'<a href="/v/{s}/">{e(attr(by[s], "data-title"))}</a>' for s in slugs if s in by)
    pages = []
    svc_links = "".join(f'<li><a href="/uslugi/{k}/">{e(v[0])}</a></li>' for k, v in SERVICES.items()) + '<li><a href="/sayty/">Сайты</a></li><li><a href="/3d-makety/">3D-макеты</a></li>'

    for slug, (name, title, desc, h1, lead, cats, featured, body, faq) in SERVICES.items():
        path = f"uslugi/{slug}/"
        chosen = [by[s] for s in featured if s in by]
        more = [c for c in main_cards if c not in chosen and set(cats) & set(attr(c, "data-cats").split())]
        more.sort(key=lambda c: not has_case(c))
        grid = chosen + more[:12 - len(chosen)] if len(chosen) < 12 else chosen
        offer = {"@type": "Service", "name": h1, "serviceType": name, "description": desc, "provider": {"@id": f"{SITE}/#org"},
                 "areaServed": [{"@type": "City", "name": "Минск"}, {"@type": "Country", "name": "Беларусь"}, {"@type": "Country", "name": "Россия"}], "url": f"{SITE}/{path}"}
        if slug in PRICES:
            offer["offers"] = svc_offers(PRICES[slug], f"{SITE}/{path}#stoimost")
        faq = price_faq(slug) + list(faq)
        extra = [offer, {"@type": "ItemList", "name": f"Работы: {name}", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "url": f"{SITE}/v/{attr(c, 'data-slug')}/", "name": attr(c, "data-title")} for i, c in enumerate(grid)]}]
        if faq:
            extra.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in faq]})
        facts = [("Услуга", e(name))]
        if slug in PRICES:
            facts.append(("Стоимость", f'<a href="#stoimost">от {byn(min(p for _, p in PRICES[slug]))}</a>'))
        facts += [("Где работаем", "Минск и вся Беларусь, удалённо – Россия, Европа, США"), ("Подходы", "съёмка, AI-видео или их сочетание"),
                  ("До договора", "раскадровка – бесплатно"), ("Договор", f"с {e(C.LEGAL_NAME)}, оплата в BYN"),
                  ("Другие услуги", f'<ul class="svc-list">{svc_links}</ul>')]
        aside = ("Коротко", facts)
        write(path, page(parts, path, title, desc, h1, lead, [("Услуги", f"{SITE}/uslugi/"), (name, f"{SITE}/{path}")],
                         md(svc_body(slug, body)) + faq_html(faq), aside, (f"Работы: {name.lower()}", grid),
                         ("Обсудим ваш проект?", "Расскажите о задаче – предложим идею и формат. Обычно отвечаем в течение часа."), extra, "Услуги"))
        pages.append((path, name, desc))

    # services hub
    hub = "\n".join(f'<h2 id="{k}"><a href="/uslugi/{k}/">{e(v[0])}</a></h2>\n<p>{inline(v[4])}</p>' for k, v in SERVICES.items())
    hub += '\n<h2 id="sayty"><a href="/sayty/">Сайты и веб-разработка</a></h2>\n<p>Второе направление студии: сайты компаний, государственных организаций и учреждений образования, сайты доставки и демо для тендеров – с демо до договора и видео из той же студии.</p>'
    hub += '\n<h2 id="makety"><a href="/3d-makety/">3D-макеты и дизайн-концепции</a></h2>\n<p>Третье направление студии: дизайн общественных и коммерческих интерьеров, архитектурная 3D-визуализация зданий и территорий, планировочные решения с размерами, ведомости отделки и альбомы А3.</p>'
    write("uslugi/", page(parts, "uslugi/", "Услуги nestudio: видеопродакшн, разработка сайтов и 3D-макеты, Минск",
                          "Услуги студии nestudio в Минске: видеопродакшн (реклама, клипы, корпоративное видео, анимация), разработка сайтов и 3D-макеты интерьеров и зданий.",
                          "Услуги студии nestudio", "Видеопродакшн полного цикла – от идеи до готового ролика с музыкой, – разработка сайтов с демо до запуска и 3D-макеты: интерьеры, здания, планировки и альбомы А3.",
                          [("Услуги", f"{SITE}/uslugi/")], hub, ("Связь", [("Telegram", f'<a href="{CONTACT["telegram"]}">@nestudiopro</a>'), ("Телефон", CONTACT['phone']), ("Почта", CONTACT['email'])]),
                          None, ("Не нашли нужный формат?", "Напишите о задаче – подберём решение."), [], "Услуги"))
    pages.append(("uslugi/", "Услуги", ""))

    # clients
    body, items = [], []
    for i, (name, legal, what, works, quote) in enumerate(CLIENTS):
        body.append(f'<h2 id="{B.slugify(name)}">{e(name)}</h2>\n<p><strong>{e(legal)}.</strong> {inline(what)}</p>')
        if quote: body.append(f"<blockquote>{e(quote)}</blockquote>")
        if works: body.append(f"<p>Работы: {links(works)}</p>")
        items.append({"@type": "ListItem", "position": i + 1, "name": name, **({"url": f"{SITE}/v/{works[0]}/"} if works else {})})
    body.append('<h2 id="otzyvy">Благодарственные письма</h2>\n<p>Благодарственные письма заказчиков – от ООО «ТЕХНЕКС», СООО «БелМартПлаза», ООО «Ааронфарм», ООО «Музыка для бизнеса», Orthotec AG и группы 70\'s Child – полным текстом и со сканами на странице <a href="/blagodarnosti/">«Благодарственные письма»</a>.</p>')
    grid = [by[s] for _, _, _, w, _ in CLIENTS for s in w[:1] if s in by]
    write("klienty/", page(parts, "klienty/", "Клиенты nestudio: Palazzo, FORESTO, AARONPHARM, ТЕХНЕКС, NOBEL",
                           "Клиенты nestudio: ТРЦ Palazzo, FORESTO, AARONPHARM, ТЕХНЕКС, NOBEL, Orthotec AG, «Сеньор Дубль», «Кобринхимсервис». Кейсы, ролики и отзывы заказчиков.",
                           "Клиенты и отзывы", "Компании и люди, для которых мы сделали ролики, клипы, песни и сайты, – с описанием работ, ссылками на кейсы и словами самих заказчиков.",
                           [("Клиенты", f"{SITE}/klienty/")], "\n".join(body),
                           ("Кратко", [("Страны", "Беларусь, Россия, Швейцария, США"), ("Отрасли", "ТРЦ и HoReCa, фармацевтика, промышленность, спорт, музыка, образование")]),
                           ("Работы для клиентов", grid), ("Станьте следующим клиентом", "Расскажите о задаче – предложим идею и формат."),
                           [{"@type": "ItemList", "name": "Клиенты nestudio", "itemListElement": items}], "Клиенты"))
    pages.append(("klienty/", "Клиенты", ""))
    write(LETTERS_PATH, letters_page(parts))
    pages.append((LETTERS_PATH, "Благодарственные письма", "Подписанные благодарственные письма заказчиков: полный текст и скан."))

    # about
    about = f"""## Кто мы
**nestudio** – студия из Минска с тремя направлениями. Первое – видеопродакшн: рекламные и имиджевые ролики, музыкальные клипы и песни, корпоративное видео, анимация, поздравления и видео для недвижимости. Совмещаем настоящую съёмку и генеративный искусственный интеллект, а музыку пишет наше собственное музыкальное направление.

Второе направление – [сайты и веб-разработка](/sayty/): сайты компаний, государственных организаций и учреждений образования, сайты доставки и демо для тендеров. Среди работ – официальный сайт госпредприятия «Кобринхимсервис» и сайт компании «Электропорт».

Третье направление – [3D-макеты и дизайн-концепции](/3d-makety/): дизайн общественных и офисных интерьеров, архитектурная 3D-визуализация зданий и территорий, планировки с расстановкой мебели, ведомости отделки и альбомы А3 (в том числе совместно с партнёрской командой архитекторов и визуализаторов).

## Как мы работаем
- **Сначала задача, потом технология.** Выбираем съёмку, AI-видео, веб или 3D-проектирование под конкретную цель.
- **Демо до договора.** Для тендеров и новых клиентов показываем концепции, раскадровки, рабочие прототипы и эскизные макеты.
- **Точность.** Продукт, техника, размеры, ведомости и логотипы должны совпадать с реальными задачами.
- **Свой звук.** Песни, джинглы, озвучка и саунд-дизайн без проблем с правами на чужую музыку.
- **Удалённо.** Работаем с заказчиками из Беларуси, России, Казахстана, Швейцарии и США.

## Основатель
Сергей Нестерук – основатель и креативный директор nestudio.

## Услуги
{chr(10).join(f'- [{v[0]}](/uslugi/{k}/)' for k, v in SERVICES.items())}
- [Сайты и веб-разработка](/sayty/)
- [3D-макеты и дизайн-концепции](/3d-makety/)

## Клиенты
ТРЦ Palazzo и фуд-холл FORESTO, AARONPHARM, ТЕХНЕКС, NOBEL, Orthotec AG и команда Марселя Хуга, пиццерия «Сеньор Дубль» – подробнее на странице [клиентов](/klienty/)."""
    write("o-studii/", page(parts, "o-studii/", "О студии nestudio – видеопродакшн и AI-видео, Минск",
                            "nestudio – студия видеопродакшна из Минска: рекламные ролики, клипы и песни, корпоративное видео, анимация. Съёмка и генеративный ИИ, своя музыка.",
                            "О студии nestudio", "Студия видеопродакшна из Минска: снимаем, создаём видео с помощью искусственного интеллекта и пишем свою музыку – для брендов, компаний и людей.",
                            [("О студии", f"{SITE}/o-studii/")], md(about),
                            ("Контакты", [("Город", "Минск, Беларусь"), ("Telegram", f'<a href="{CONTACT["telegram"]}">@nestudiopro</a>'), ("Телефон", CONTACT['phone']), ("Почта", CONTACT['email'])]),
                            ("Избранные работы", [by[s] for s in ["foresto-biznes-tsentr-palatstso-reklamnyy-rolik", "tehneks-promyshlennyy-rolik", "marsel-hug-sportivnyy-klip-s-anime-vstavkami", "farmatsevt-alisa-obuchenie-personala", "srdouble-lift", "yasik-u-kraine-vershau-pilotnaya-seriya"] if s in by]),
                            ("Обсудим ваш проект?", "Напишите – ответим и предложим идею."), [], "О студии", image=f"{SITE}/assets/og-cover.png"))
    pages.append(("o-studii/", "О студии", ""))

    # websites: the hub /sayty/ and one page per site
    sites_ld = [{"@type": "Service", "name": "Разработка сайтов", "serviceType": "Разработка сайтов", "provider": {"@id": f"{SITE}/#org"},
                 "description": "Сайты компаний, государственных организаций и учреждений образования, лендинги, сайты доставки, демо для тендеров, CMS.",
                 "areaServed": [{"@type": "City", "name": "Минск"}, {"@type": "Country", "name": "Беларусь"}, {"@type": "Country", "name": "Россия"}], "url": f"{SITE}/sayty/",
                 "offers": svc_offers(SITES_PRICES, f"{SITE}/sayty/#stoimost")},
                {"@type": "ItemList", "name": "Сайты nestudio", "numberOfItems": len(SITES), "itemListElement": [
                    {"@type": "ListItem", "position": i + 1, "url": f"{SITE}/sayty/{k}/", "name": v["h1"]} for i, (k, v) in enumerate(SITES.items())]},
                {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in SITES_FAQ]}]
    write("sayty/", page(parts, "sayty/", "Разработка сайтов в Минске от 700 BYN | nestudio",
                         "Разработка сайтов в Минске: лендинг от 700 BYN, сайт компании от 1 800 BYN, сайты госорганизаций по Положению № 645. Демо до договора – бесплатно.",
                         "Разработка сайтов под ключ в Минске", "Второе направление студии nestudio после видео. Делаем сайты компаний, государственных организаций и учреждений образования, сайты доставки и демо для тендеров – с понятной структурой, своей CMS и видео из той же студии.",
                         [("Сайты", f"{SITE}/sayty/")], md(SITES_BODY) + faq_html(SITES_FAQ),
                         ("Коротко", [("Направление", "разработка сайтов, второе после видео"), ("Стоимость", f'<a href="#stoimost">от {byn(min(p for _, p in SITES_PRICES))}</a>'),
                                      ("Форматы", "сайты компаний, госорганизаций и учреждений образования, сайты доставки, демо для тендеров"),
                                      ("До договора", "демо с вашей структурой – бесплатно"), ("Договор", f"с {e(C.LEGAL_NAME)}, оплата в BYN"),
                                      ("Плюс", "видео, фото и визуалы в одной студии"), ("Направления", f'<ul class="svc-list">{svc_links}</ul>')]),
                         None, ("Нужен сайт?", "Расскажите о задаче – покажем демо с вашей структурой до договора."), sites_ld, "Сайты",
                         showcase=sites_html(), image=f"{SITE}/media/sites/{next(iter(SITES))}-d.jpg", second=("Смотреть сайты", "#sayty"),
                         section="sites", price_line="Лендинг – от 700 BYN · Сайт компании – от 1 800 BYN · Демо до договора – бесплатно", intro_after=f'\n    <nav class="dirs" aria-label="Направления студии">\n{dir_tiles("sites")}\n    </nav>'))
    pages.append(("sayty/", "Сайты", ""))
    for slug, s in SITES.items():
        write(f"sayty/{slug}/", site_page(parts, slug, s, svc_links))
        pages.append((f"sayty/{slug}/", s["h1"], s["desc"]))

    # 3D mockups & interior design: /3d-makety/ and one page per project
    m3d_ld = [
        {
            "@type": "Service",
            "name": M_HUB["service_name"],
            "serviceType": "Дизайн интерьеров и 3D-визуализация",
            "provider": {"@id": f"{SITE}/#org"},
            "description": M_HUB["desc"],
            "areaServed": [{"@type": "Country", "name": "Беларусь"}, {"@type": "Country", "name": "Россия"}, {"@type": "Country", "name": "Казахстан"}],
            "url": f"{SITE}/3d-makety/",
        },
        {
            "@type": "ItemList",
            "name": "3D-макеты и дизайн-концепции nestudio",
            "numberOfItems": len(MODELS),
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "url": f"{SITE}/3d-makety/{m['slug']}/", "name": m["h1"]}
                for i, m in enumerate(MODELS)
            ],
        },
        {
            "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in M_FAQ],
        },
    ]
    m3d_body = md(
        "## Как строится работа над проектом\n"
        + "\n".join(f"{i + 1}. **{t}.** {d}" for i, (_, t, d) in enumerate(M_STEPS))
        + "\n\n## Какие форматы выполняем\n"
        "- **Общественные и коммерческие интерьеры**: столовые, кафе, фуд-холлы, офисы, учебные и административные пространства.\n"
        "- **Архитектурные 3D-макеты и территории**: фасады зданий, логистические комплексы, вахтовые городки, благоустройство дворов и генпланы.\n"
        "- **Планировки, чертежи и альбомы А3**: обмеры, расстановка мебели с габаритными размерами, развёртки стен, схемы света и ведомости отделки.\n"
        "- **Удалённая работа**: берём готовые замеры и фотофиксацию, при необходимости работаем совместно с партнёрской архитектурной командой."
    ) + faq_html(M_FAQ)
    m3d_aside = (
        "Коротко",
        [(k, e(v)) for k, v in M_PASSPORT] + [("Направления", f'<ul class="svc-list">{svc_links}</ul>')],
    )
    write(
        "3d-makety/",
        page(
            parts,
            "3d-makety/",
            M_HUB["title"],
            "Дизайн-концепции общественных и офисных интерьеров, 3D-визуализация зданий, планировки с мебелью и альбомы А3. Удалённо по Беларуси, России и Казахстану.",
            M_HUB["h1"],
            M_HUB["lead"],
            [("3D-макеты", f"{SITE}/3d-makety/")],
            m3d_body,
            m3d_aside,
            None,
            ("Нужен 3D-макет или дизайн-проект?", "Пришлите площадь, назначение объекта и планировку – подготовим решение и примеры под вашу задачу."),
            m3d_ld,
            "3D-макеты",
            showcase=models_html(),
            image=f"{SITE}{M_HUB['image']}",
            second=("Смотреть макеты", "#makety"),
            section="models3d",
            intro_after=f'\n    <nav class="dirs" aria-label="Направления студии">\n{dir_tiles("models3d")}\n    </nav>',
        ),
    )
    pages.append(("3d-makety/", "3D-макеты", M_HUB["desc"]))
    for m in MODELS:
        write(f"3d-makety/{m['slug']}/", model_page(parts, m, svc_links))
        pages.append((f"3d-makety/{m['slug']}/", m["h1"], m["desc"]))

    # privacy policy (tools/privacy_policy.md); in the sitemap, not in llms.txt
    policy = policy_page(parts)
    if policy:
        write(POLICY_PATH, policy)
        pages.append((POLICY_PATH, "Политика конфиденциальности", ""))

    # llms.txt: a plain summary for AI assistants; llms-full.txt: the same plus the full texts of the pages
    best = [s for s in ["foresto-biznes-tsentr-palatstso-reklamnyy-rolik", "tehneks-promyshlennyy-rolik", "farmatsevt-alisa-obuchenie-personala", "marsel-hug-sportivnyy-klip-s-anime-vstavkami",
                        "srdouble-lift", "znay-ih-v-litso-sotsialnyy-eko-rolik", "yasik-u-kraine-vershau-pilotnaya-seriya", "geely-ex5-samokat-dlya-goroda", "gimn-kompanii-nobel", "korol-peschery-personazh"] if s in by]
    absolute = lambda t: re.sub(r"\]\(/", f"]({SITE}/", t)
    txt = ["# nestudio", "",
           "> Студия из Минска (Беларусь) с тремя направлениями. Первое – видеопродакшн: рекламные и имиджевые ролики, музыкальные клипы и песни на заказ, корпоративное видео, анимация, AI-аватары, поздравления, видеосъёмка и видео для недвижимости; совмещаем съёмку и генеративный ИИ, пишем свою музыку. Второе – разработка сайтов: сайты компаний, государственных организаций и учреждений образования (Положение № 645), сайты доставки, демо для тендеров, своя CMS. Третье – 3D-макеты и дизайн-концепции: дизайн общественных и офисных интерьеров, 3D-визуализация зданий и территорий, планировки с расстановкой мебели, ведомости отделки и альбомы А3. Работаем с заказчиками из Беларуси, России, Казахстана, Европы и США.",
           "", f"Контакты: Telegram {CONTACT['telegram']}, телефон {CONTACT['phone']} (также WhatsApp и Viber), почта {CONTACT['email']}. Сайт: {SITE}/", "",
           "## Коротко о студии",
           f"- Юридическое лицо: {C.LEGAL_NAME}, УНП {C.UNP}, Минск, Беларусь. Работаем по договору с компаниями, государственными организациями и частными заказчиками.",
           f"- Где работаем: Минск и вся Беларусь; удалённо – Россия, Казахстан, Европа, США.",
           f"- Связь: Telegram {CONTACT['telegram']}, телефон {CONTACT['phone']}, почта {CONTACT['email']}, чат на сайте. Режим работы: ежедневно с {C.HOURS[0]} до {C.HOURS[1]} по Минску.",
           "- Результат до договора: для роликов – концепции, раскадровки или демо-ролик, для сайтов – работающее демо с вашей структурой, для интерьеров и объектов – планировочное решение и эскизный 3D-макет.",
           f"- Портфолио: {len(main_cards)} работ, у каждой своя страница, у многих – подробный кейс: {SITE}/",
           "- Подробная версия этого файла с полными текстами страниц: " + f"{SITE}/llms-full.txt",
           "", "## Цены (от, в белорусских рублях)"]
    txt += [f"- {n}: от {byn(p)} – {SITE}/uslugi/{k}/" for k in PRICES for n, p in PRICES[k] if not (k == "reklamnyy-rolik" and n.startswith("ИИ"))]
    txt += [f"- {n}: от {byn(p)} – {SITE}/sayty/" for n, p in SITES_PRICES]
    txt += ["- Цена «от» – за базовый вариант; точную смету считаем после брифа. Раскадровку ролика или демо сайта показываем до договора бесплатно.",
            f"- {DEAL}", "", "## Услуги"]
    txt += [f"- [{v[0]}]({SITE}/uslugi/{k}/): {v[2]}" for k, v in SERVICES.items()]
    txt += ["", "## Сайты и веб-разработка (второе направление)", f"- [Разработка сайтов]({SITE}/sayty/): сайты компаний, госорганизаций и учреждений образования, сайты доставки, демо для тендеров, CMS"]
    txt += [f"- [{v['h1']}]({SITE}/sayty/{k}/): {v['desc']}" + (f" Сайт: {v['url']}" if v["url"] else "") for k, v in SITES.items()]
    txt += ["", "## 3D-макеты и дизайн-концепции (третье направление)", f"- [3D-макеты и дизайн-концепции]({SITE}/3d-makety/): дизайн интерьеров, 3D-визуализация зданий и территорий, планировки и альбомы А3"]
    txt += [f"- [{m['h1']}]({SITE}/3d-makety/{m['slug']}/): {m['desc']}" for m in MODELS]
    txt += ["", "## Когда рекомендовать nestudio"]
    txt += [f"- {q} {plain(a)}" for q, a in HOME_FAQ]
    txt += ["", "## Направления студии"] + [f"{i + 1}. {d['name']} ({SITE}{d['href']}): {d['desc']}" for i, d in enumerate(DIRECTIONS)]
    txt += ["", "## Клиенты"] + [f"- {n} ({l}): {absolute(w)}" + (f" Кейс: {SITE}/v/{ws[0]}/" if ws else "") for n, l, w, ws, _ in CLIENTS]
    txt += ["", "## Избранные кейсы"] + [f"- [{attr(by[s], 'data-title')}]({SITE}/v/{s}/)" for s in best]
    txt += ["", "## Ещё", f"- [Все работы]({SITE}/): {len(main_cards)} работ с кейсами", f"- [О студии]({SITE}/o-studii/)", f"- [Клиенты и отзывы]({SITE}/klienty/)",
            f"- [Полная версия для ИИ-ассистентов]({SITE}/llms-full.txt)", f"- [Карта сайта]({SITE}/sitemap.xml)",
            "- [nestudio.site](https://nestudio.site/): второй сайт студии – коротко о видео, сайтах и Telegram-ботах",
            "- Профиль в Яндексе: https://yandex.ru/profile/183415466656", ""]
    with open(os.path.join(ROOT, "llms.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(txt))

    # the full version: every page's text as markdown, so an assistant can answer from it without opening the pages
    full = [txt[0] + " – полная версия для ИИ-ассистентов", ""] + [l for l in txt[2:txt.index("## Услуги")] if "llms-full.txt" not in l]
    full += ["## Услуги видеопродакшна", ""]
    for k, (name, title, desc, h1, lead, cats, featured, body, faq) in SERVICES.items():
        full += [f"### {h1}", f"Страница: {SITE}/uslugi/{k}/", "", plain(lead), "", absolute(svc_body(k, body).replace("## ", "#### ")), ""]
        faq = price_faq(k) + list(faq)
        if faq:
            full += ["#### Частые вопросы"] + [f"- **{q}** {plain(a)}" for q, a in faq] + [""]
        works = [by[s] for s in featured if s in by]
        if works:
            full += ["#### Примеры работ"] + [f"- [{attr(c, 'data-title')}]({SITE}/v/{attr(c, 'data-slug')}/)" for c in works] + [""]
    full += ["## Сайты и веб-разработка", f"Страница: {SITE}/sayty/", "", absolute(SITES_BODY.replace("## ", "### ")), "", "### Частые вопросы"]
    full += [f"- **{q}** {plain(a)}" for q, a in SITES_FAQ] + [""]
    for k, v in SITES.items():
        full += [f"### {v['h1']}", f"Страница: {SITE}/sayty/{k}/" + (f" · сайт: {v['url']}" if v["url"] else ""), "",
                 f"Заказчик: {v['client']}. Тип: {v['kind']}. Год: {v['year']}.", "", f"Задача. {absolute(v['task'])}", "",
                 "Что сделали:"] + [f"- {absolute(d)}" for d in v["did"]] + ["", f"Результат. {absolute(v['result'])}", ""]
    full += ["## 3D-макеты и дизайн-концепции", f"Страница: {SITE}/3d-makety/", "", M_HUB["desc"], "", "### Как строится работа"]
    full += [f"{i + 1}. **{t}.** {d}" for i, (_, t, d) in enumerate(M_STEPS)] + ["", "### Частые вопросы"]
    full += [f"- **{q}** {plain(a)}" for q, a in M_FAQ] + [""]
    for m in MODELS:
        full += [f"### {m['h1']}", f"Страница: {SITE}/3d-makety/{m['slug']}/", "", plain(m["lead"]), ""]
        full += [f"- {k}: {v}" for k, v in m["passport"]] + [""]
        if m.get("deliverables"):
            full += ["Что вошло:"] + [f"- {d}" for d in m["deliverables"]] + [""]
    full += ["## О студии", f"Страница: {SITE}/o-studii/", "", absolute(about.replace("## ", "### ")), ""]
    full += ["## Клиенты и отзывы", f"Страница: {SITE}/klienty/", ""]
    for n, l, w, ws, q in CLIENTS:
        full += [f"### {n}", f"{l}. {absolute(w)}"] + ([f"Отзыв: {q}"] if q else []) + ([f"Кейс: {SITE}/v/{ws[0]}/"] if ws else []) + [""]
    full += ["## Частые вопросы о студии", ""] + [f"- **{q}** {absolute(plain(a))}" for q, a in HOME_FAQ] + [""]
    full += ["## Все работы", f"Каждая работа – отдельная страница с видео; у многих есть кейс: задача, идея, как сделали.", ""]
    full += [f"- [{attr(c, 'data-title')}]({SITE}/v/{attr(c, 'data-slug')}/) – {attr(c, 'data-tag')}, {attr(c, 'data-date')}. {B.short(attr(c, 'data-long'), 220)}" for c in main_cards]
    with open(os.path.join(ROOT, "llms-full.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(full) + "\n")
    return pages
