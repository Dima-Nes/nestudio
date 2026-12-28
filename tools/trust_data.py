"""Trust block data: the clients strip ("Нам доверяют") and the thank-you letters page (/blagodarnosti/).

CLIENTS – the strip, in this order: a graphic logo (mask) and a name in letters (text or mark) take turns, long and short ones too
(owner's request, 22.12.2026). The strip is endless, so the last and the first are neighbours as well. check_order() below keeps this. Fields:
  k      – id; also /media/clients/<k>.png when the client has a logo file (a white-on-transparent mask, painted with the theme colour)
  name   – shown in the strip (full name, never shortened)
  legal  – official name for the card (from contracts and letters); empty – the card shows `name`
  who    – one short line: who they are
  did    – one short line: what we made
  year, link (our case page), letter (anchor on /blagodarnosti/)
  h      – logo height in px on a computer, set by the LETTERS, not by the picture: the client's name inside the logo must have capitals
           of about 10 px or more (a stacked or plated logo needs a bigger h than a one-line one). The strip row is 47 px high; on a computer a logo may be up to 52 px.
           A logo on a solid plate looks heavier than the others: keep it lower. Palazzo stands without its plate (owner's choice, 22.12.2026).
  p      – the share of h used on phones (.85 when not set)
  f      – file name when it differs from k: <k>_v2 is a prepared version, the first file stays next to it
  logo   – "mask" (logo file), "mark" (logo sign + name as text) or "" (name as text); w – width/height of the logo file
  two    – a long name set in two lines, «|» marks the break (the wording stays the same)
  style  – look of a text name: wide, caps or serif
  card   – False: the name only, no card (what we made is not confirmed yet)

LETTERS – only signed letters with a scan. Fields: k (anchor and /media/letters/<k>-<n>.webp), pages, org, short, city, date,
iso, no, title, paras (full text, as in the letter), sign, lang, ru (Russian translation for letters in English), case.
"""

CLIENTS = [
    dict(k="krynitsa", name="Санаторий «Криница»", legal="УП «Санаторий Криница»", who="Санаторий под Минском", did="Фильм к 60-летию санатория", year="2026", link="/v/sanatoriy-krinitsa-60-let/", logo="mask", w=5.08, h=32, p=0.9),
    dict(k="srdouble", name="Сеньор Дубль", who="Пиццерия, Москва", did="Ролики для экранов в лифтах", year="2026", link="/v/srdouble-lift/", logo="mark", w=1.048, h=40, p=0.9, style="serif"),
    dict(k="padvokam", name="ПадВокам", legal="ЧТУП «ПадВокам»", who="Системы видеонаблюдения и безопасности, Минск", did="Сайт padvokam.by и SEO", year="2024", logo="mask", w=5.05, h=26),
    dict(k="70s", name="70's Child", who="Рок-группа, США", did="Клип «Bottom of a Bottle»", year="2026", letter="70s-child", style="wide"),
    dict(k="electroport", name="Электропорт", legal="ООО «Электропорт»", who="Зарядные станции для электромобилей", did="Сайт electroport.by", year="2026", link="/sayty/electroport/", logo="mask", w=3.28, h=36, p=0.95),
    dict(k="mkts", name="Минсккоммунтеплосеть", legal="КУПП «Минсккоммунтеплосеть»", who="Теплоснабжение Минска", did="Ролики по охране труда", year="2026", style="caps"),
    dict(k="nobel", name="NOBEL", who="Фармацевтическая компания", did="Корпоративный гимн и клипы для аптек", year="2025", link="/v/gimn-kompanii-nobel/", logo="mask", f="nobel_v2", w=2.82, h=36, p=0.95),
    dict(k="uitp", name="Универсальные ИТ Проекты", legal="ООО «Универсальные ИТ Проекты»", who="IT-интегратор, Минск", did="Веб-разработка и SEO", year="2025", logo="mark", w=0.88, h=24, style="caps", two="Универсальные|ИТ Проекты"),
    dict(k="m2b", name="Музыка для бизнеса", legal="ООО «Музыка для бизнеса»", who="Музыкальный сервис, Москва", did="Программа M2B Matching Engine", year="2026", letter="music2business", logo="mask", w=5.36, h=28, p=0.9),
    dict(k="aaronpharm", name="AARONPHARM", legal="ООО «Ааронфарм»", who="Фармацевтическая компания, Минск", did="Цифровой фармацевт Алиса", year="2026", link="/v/farmatsevt-alisa-obuchenie-personala/", letter="aaronpharm", style="caps"),
    dict(k="palazzo", name="Palazzo · FORESTO", legal="СООО «БелМартПлаза» – ТРЦ Palazzo", who="ТРЦ и фуд-холл, Минск", did="Промо-ролик фуд-холла FORESTO", year="2026", link="/v/foresto-biznes-tsentr-palatstso-reklamnyy-rolik/", letter="belmartplaza", logo="mask", f="palazzo_v4", w=4.04, h=27, p=1),
    dict(k="posol", name="Посольство России в Беларуси", who="Дипломатическое представительство, Минск", did="Мультфильм ко дню рождения посла", year="2026", letter="posol", style="serif", two="Посольство России|в Беларуси"),
    dict(k="newart", name="Нью Арт", legal="ООО «Компания Нью Арт»", who="Ивент-агентство", did="Ролик открытия для LED-экрана", year="2026", logo="mask", f="newart_v2", w=1.51, h=52, p=0.885),
    dict(k="kobrinhim", name="Кобринхимсервис", legal="КУП «Кобринхимсервис»", who="Коммунальное предприятие, Кобрин", did="Официальный сайт kobrinhim.by", year="2026", link="/sayty/kobrinhim/", letter="kobrinhim", logo="mark", w=1.0, h=24, style="caps"),
    dict(k="orthotec", name="Orthotec AG", who="Инженерная компания, Швейцария", did="Клип о чемпионе Марселе Хуге", year="2026", link="/v/marsel-hug-sportivnyy-klip-s-anime-vstavkami/", letter="orthotec", logo="mask", w=4.26, h=24),
    dict(k="ek", name="ЕК Образование", who="АВА-центр помощи детям", did="Рекламный ролик", year="2026", link="/v/8k-obrazovanie-rolik-1/", style="caps"),
    dict(k="tehneks", name="ТЕХНЕКС", legal="ООО «ТЕХНЕКС»", who="Грузоподъёмное оборудование, Минск", did="Имиджевый ролик о производстве", year="2026", link="/v/tehneks-promyshlennyy-rolik/", letter="tehneks", logo="mask", w=4.09, h=26),
]


def check_order(clients):
    """No two names in letters side by side, the join of the endless strip included."""
    for a, b in zip(clients, clients[1:] + clients[:1]):
        assert "mask" in (a.get("logo"), b.get("logo")), f"clients strip: {a['name']} and {b['name']} are both names in letters, put a logo between them"


check_order(CLIENTS)

LETTERS = [
    dict(k="posol", pages=1, org="Посольство Российской Федерации в Республике Беларусь", short="Посольство России", city="Минск", date="23 декабря 2026", iso="2026-12-23", no="№ 3182",
         title="За подготовку анимационного мультфильма «МИД. Волшебный сон»",
         sign="П. В. Фролов, советник-посланник",
         paras=[
             "Уважаемый Сергей Фёдорович,",
             "Выражаем глубокую признательность Вам и всему коллективу студии «Нестудио» за высокий профессионализм и креативный подход, проявленные при подготовке анимационного мультфильма «МИД. Волшебный сон».",
             "Создаваемые Вашей командой проекты отличаются уникальным подходом, глубоким погружением в специфику и смелыми решениями.",
             "Желаем Вам и сотрудникам студии в наступающем 2027 году новых свершений, прорывных идей и достижения всех поставленных целей!",
         ]),
    dict(k="kobrinhim", pages=1, org="Государственное предприятие «Кобринхимсервис»", short="Кобринхимсервис", city="Кобрин", date="14 декабря 2026", iso="2026-12-14", no="№ 495",
         title="За разработку официального интернет-сайта предприятия", case="/sayty/kobrinhim/",
         sign="Ю. Н. Калиновский, директор государственного предприятия «Кобринхимсервис»",
         paras=[
             "Государственное предприятие «Кобринхимсервис» выражает благодарность Нестеруку Сергею Фёдоровичу (web-студия nestudio) за разработку официального интернет-сайта предприятия https://kobrinhim.by по договору № 19/10-2026 от 19.10.2026.",
             "В ходе работ была создана структура сайта в русской и белорусской версиях, версия для слабовидящих, система управления контентом, с помощью которой наши сотрудники самостоятельно публикуют новости и обновляют информацию, а также размещены административные процедуры и разделы, предусмотренные договором. Замечания предприятия по ходу работы были учтены, сайт принят и используется.",
             "Отмечаем ответственный подход, оперативную обратную связь и готовность помогать на всех этапах. Услуги оказаны в полном объёме, претензий к исполнителю предприятие не имеет.",
             "Рекомендуем web-студию nestudio и Нестерука Сергея Фёдоровича как надёжного исполнителя по разработке сайтов.",
         ]),
    dict(k="tehneks", pages=2, org="ООО «ТЕХНЕКС»", short="ТЕХНЕКС", city="Минск", date="21 января 2026", iso="2026-01-21", no="№ 0040-1",
         title="О сотрудничестве в сфере AI-видеопродакшена", case="/v/tehneks-promyshlennyy-rolik/",
         sign="Александр Иода, заместитель директора ООО «ТЕХНЕКС»",
         paras=[
             "Компания «Технекс» – лидер в производстве грузоподъемного оборудования. Наш слоган – «Технологии высокого уровня», и мы привыкли быть первыми не только в «железе», но и в коммуникациях с клиентами.",
             "Проблема: Перед нами стояла непростая маркетинговая задача: наглядно показать клиентам внутренние преимущества нашего оборудования (рентген качества, надежность узлов), не прибегая к дорогостоящим и долгим натурным съемкам в действующих цехах. Нам нужно было решение, которое объединит инженерную точность и современную подачу.",
             "Решение nestudio: Команда nestudio предложила смелый подход – использование искусственного интеллекта и цифровых аватаров. Вместо недель съемок – генерация и анимация.",
             "Реализация: Хочу отметить профессиональную въедливость команды. Мы – требовательный заказчик. Когда мы просили, чтобы в кадре был именно наш пульт Technex F24+, а не «что-то похожее», специалисты nestudio добивались 100% сходства, перерабатывая материал до идеала. Результат – динамичный, современный ролик, который полностью передает дух нашего бренда и решает задачу демонстрации продукта за 90 секунд.",
             "Рекомендация: Я рекомендую nestudio всем компаниям, которые не хотят оставаться в прошлом. Если вы думаете, что AI – это игрушки, вы уже отстаете. nestudio – это партнеры, которые превращают новые технологии в реальный бизнес-инструмент.",
             "Не ждите, пока это сделают ваши конкуренты. Работайте с лучшими.",
         ]),
    dict(k="belmartplaza", pages=2, org="СООО «БелМартПлаза» (ТРЦ Palazzo)", short="БелМартПлаза · Palazzo", city="Минск", date="1 апреля 2026", iso="2026-04-01", no="№ 6.н",
         title="О сотрудничестве в сфере видеопродакшена", case="/v/foresto-biznes-tsentr-palatstso-reklamnyy-rolik/",
         sign="Заместитель директора по коммерческим вопросам СООО «БелМартПлаза»",
         paras=[
             "СООО «БелМартПлаза» управляет торгово-развлекательным центром Palazzo в Минске. Мы уделяем большое внимание качеству маркетинговых коммуникаций – в том числе видеоконтенту, который формирует первое впечатление о наших объектах.",
             "Задача. Нам требовался динамичный 20-секундный промо-ролик «Путь ко вкусу FORESTO» для продвижения нового фуд-холла на третьем этаже ТРЦ. Ролик должен был визуально провести зрителя от улицы до сердца пространства, передать атмосферу современного гастропространства – и при этом выйти в форматах 9:16 и 16:9 в разрешении 4K в сжатые сроки.",
             "Решение. Команда nestudio (Нестерук С.Ф.) предложила технологичный подход: сочетание кинематографичной съёмки с применением инструментов искусственного интеллекта – AI-апскейлинга, автоматического монтажа под ритм музыки и цветокоррекции. Это позволило добиться качества кинопроизводства в рамках реального бюджета и сжатых сроков.",
             "Реализация. Команда сработала чётко: технические правки по форматам вносились оперативно, сроки соблюдались, обратная связь обрабатывалась без задержек.",
             "Отдельно хотим отметить работу над звуковой составляющей проекта. Для ролика был создан оригинальный музыкальный трек – гимн пространства FORESTO с авторским текстом и запоминающимся слоганом «Легко зайти. Вкусно остаться». Трек органично поддерживает визуальный ритм ролика и уже воспринимается как часть фирменного звукового стиля бренда.",
             "Результат. Итоговый видеопродукт точно отвечает заявленным маркетинговым целям и уже используется в продвижении FORESTO.",
             "Рекомендация. Рекомендуем nestudio как надёжного технологичного партнёра для компаний, которым важна скорость, качество и современный визуальный язык. Мы продолжаем сотрудничество – в работе серия обзорных роликов кухонь фуд-холла и видеоматериалы для ТРЦ.",
         ]),
    dict(k="aaronpharm", pages=2, org="ООО «Ааронфарм»", short="AARONPHARM", city="Минск", date="2026", iso="2026", no="",
         title="О комплексном видеопродакшене с использованием ИИ", case="/v/farmatsevt-alisa-obuchenie-personala/",
         sign="А. А. Звонарёв, директор ООО «Ааронфарм»",
         paras=[
             "Компания «Ааронфарм» стремится быть новатором не только в разработке препаратов, но и в коммуникации с потребителем. В условиях жесткой конкуренции нам важно присутствовать везде: и в обучающих центрах для врачей, и в лентах социальных сетей наших покупателей.",
             "Проблема: Нам требовался колоссальный объем разнопланового контента. Снимать живого эксперта для каждой лекции, TikTok-тренда или короткого поздравления – это дорого, долго и сложно организационно.",
             "Решение: Мы пришли к команде nestudio с амбициозной и нестандартной идеей – создать собственного цифрового инфлюенсера, аватара «Алису», который станет единым лицом бренда. Для многих студий такая задача показалась бы фантастикой, но специалисты nestudio не просто приняли вызов, а с энтузиазмом взялись за техническую реализацию нашего замысла.",
             "Реализация: Хотим отметить профессионализм, с которым команда подошла к воплощению нашей идеи.",
             "Обучение: Алиса стала строгим и компетентным лектором. nestudio добились идеального произношения сложных медицинских терминов (бисопролол, хелатные формы), что критично для нашей репутации.",
             "SMM и Тренды: Они оживили персонажа для соцсетей. Ролик «Загибай пальцы, если у тебя дефицит магния» и теплые Новогодние поздравления показали, что наша «Алиса» может быть эмоциональной и близкой аудитории.",
             "Результат: Благодаря технической экспертизе nestudio, наша смелая идея превратилась в мощную медиа-экосистему. Теперь у нас есть цифровой сотрудник, который работает 24/7, закрывая задачи целого отдела маркетинга. Скорость выпуска контента выросла в разы: утром идея – вечером готовый ролик.",
             "Рекомендация: Мы рекомендуем nestudio всем компаниям, у которых есть смелые идеи, но нет понимания, как их реализовать технически. Это партнеры, которые слушают заказчика, не боятся инноваций и превращают задумки в качественный продукт. Если вы хотите работать с технологиями будущего уже сегодня – вам в nestudio.",
         ]),
    dict(k="music2business", pages=1, org="ООО «Музыка для бизнеса»", short="Музыка для бизнеса", city="Москва", date="2026", iso="2026", no="",
         title="За разработку программного комплекса «M2B Matching Engine»",
         sign="А. В. Быстряков, генеральный директор ООО «Музыка для бизнеса»",
         paras=[
             "Компания ООО «МУЗЫКА ДЛЯ БИЗНЕСА» выражает искреннюю благодарность Сергею Федоровичу Нестеруку и команде креативной AI-студии nestudio за разработку программного комплекса «M2B Matching Engine» – автономного приложения для автоматизированного сопоставления каталога авторских прав с отчётами стриминговых сервисов.",
             "В ходе сотрудничества в период с марта по октябрь 2026 года (Договор № 1 на разработку программного обеспечения от 10.06.2026) команда выполнила следующие работы:",
             ["перевела используемые нами скрипты сопоставления в самостоятельное приложение для Windows, которое не требует установки дополнительного программного обеспечения;",
              "разработала каскадный алгоритм сопоставления данных (ISRC → Название + Исполнитель → Название + Авторы) с нормализацией данных, обработкой регистра и кодировок, транслитерацией кириллицы и латиницы и приоритетом фамилии автора;",
              "реализовала учёт управляемых авторов и фонограмм по ISRC, который защищает от заявки чужих исполнений и однофамильцев;",
              "обеспечила автоматическое формирование файла заявки (клейма) на авторский отчёт для Яндекс Музыки в строгом соответствии с техническими требованиями площадки;",
              "оптимизировала обработку файлов объемом более 44 миллионов строк – полный цикл сопоставления занимает порядка 15 минут;",
              "создала самообучающуюся базу решений оператора: однажды подтверждённые позиции (включая скорректированные доли) в следующих кварталах сопоставляются автоматически;",
              "подготовила иллюстрированное руководство пользователя, сопровождала тестирование и оперативно выпускала обновлённые версии с учётом наших замечаний."],
             "Достигнутые результаты:",
             ["ручная обработка объемных авторских отчётов стриминговых сервисов заменена автоматической;",
              "повысились точность и прозрачность сверки данных по авторским правам на произведения с партнёрами."],
             "Отдельно отмечаем высокую вовлечённость команды, глубокое погружение в специфику музыкального паблишинга и авторского права, оперативность, внимательное отношение к каждому нашему замечанию и открытость к совместному поиску решений.",
             "Рекомендуем креативную AI-студию nestudio как надёжного и ответственного партнёра в области разработки программного обеспечения и автоматизации бизнес-процессов. В настоящий момент мы продолжаем совместную работу над проектом и прогнозируем его успешное завершение.",
         ]),
    dict(k="orthotec", pages=1, org="Orthotec AG", short="Orthotec AG", city="Ноттвиль, Швейцария", date="октябрь 2026", iso="2026-10", no="",
         title="Letter of appreciation – music video for the project dedicated to Marcel Hug", case="/v/marsel-hug-sportivnyy-klip-s-anime-vstavkami/",
         sign="Stefan Dürger, Managing Director, Orthotec AG", lang="en",
         paras=[
             "As Managing Director of Orthotec AG and the engineer behind the OT FOXX racing wheelchair, I initiated the song “Man on a Mission”, dedicated to my close friend Marcel Hug, Paralympic champion and one of the greatest wheelchair racers of all time. In September 2026 I had the pleasure of working with Sergey Nesteruk and his team at nestudio on the music video for this song, and I would like to sincerely thank them.",
             "When I saw the first visuals, I honestly did not expect such accuracy. Marcel's M-series racing chair, his racing position and every technical detail I asked for were reproduced perfectly: Sergey reworked the material until it was 100% right. By combining generative AI with real directing and editing skills, the team created a cinematic story perfectly synchronised with the lyrics.",
             "The video was delivered on time, and the final version needed no changes at all. It will be officially and worldwide released together with the CD on 6 November 2026, with Sergey credited as the video producer. On his own initiative, Sergey also gave us a very special present: a second music video set to an original track created by nestudio. Full of drive and emotion, it is exactly the kind of energy that pushes Marcel towards new heights and new records. Together with Sergey's highlight film of Marcel's victory at the 2026 Berlin Marathon, it moved me to tears.",
             "Beyond the talent, what stands out is openness, reliability, fast response to feedback and genuine care for the result. I recommend Sergey Nesteruk and nestudio without hesitation to anyone looking for a creative and technically precise partner in AI video production, and I am happy to confirm this reference personally.",
             "Sergeys commitment and dedication to his tasks is far beyond what I ever have experienced.",
         ],
         ru=[
             "Как управляющий директор Orthotec AG и инженер гоночной коляски OT FOXX, я стал инициатором песни «Man on a Mission», посвящённой моему близкому другу Марселю Хугу – паралимпийскому чемпиону и одному из величайших гонщиков на колясках в истории. В сентябре 2026 года я с удовольствием работал с Сергеем Нестеруком и командой nestudio над клипом на эту песню и хочу искренне их поблагодарить.",
             "Когда я увидел первые кадры, я, честно говоря, не ожидал такой точности. Гоночная коляска Марселя серии M, его посадка и каждая техническая деталь, о которой я просил, воспроизведены идеально: Сергей дорабатывал материал, пока всё не стало верным на 100%. Соединив генеративный ИИ с настоящей режиссурой и монтажом, команда создала кинематографичную историю, точно совпадающую с текстом песни.",
             "Клип сдан в срок, а финальная версия не потребовала ни одной правки. Он выходит официально и по всему миру вместе с CD 6 ноября 2026 года, а Сергей указан как продюсер видео. По собственной инициативе Сергей сделал нам особый подарок – второй клип на оригинальный трек nestudio. Полный драйва и эмоций, он передаёт ту самую энергию, которая ведёт Марселя к новым высотам и рекордам. Вместе с фильмом Сергея о победе Марселя на Берлинском марафоне 2026 года он тронул меня до слёз.",
             "Помимо таланта, выделяются открытость, надёжность, быстрая реакция на замечания и искренняя забота о результате. Без колебаний рекомендую Сергея Нестерука и nestudio всем, кому нужен творческий и технически точный партнёр в производстве AI-видео, и готов лично подтвердить эту рекомендацию.",
             "Преданность Сергея делу и его вовлечённость в задачи намного превосходят всё, с чем я когда-либо сталкивался.",
         ]),
    dict(k="70s-child", pages=1, org="70's Child", short="70's Child", city="Нью-Гэмпшир, США", date="октябрь 2026", iso="2026-10", no="",
         title="Letter of appreciation – music video “Bottom of a Bottle”",
         sign="James “Jim” Frederick, drums & lead vocals, on behalf of 70's Child", lang="en",
         paras=[
             "On behalf of the band 70's Child, I would like to sincerely thank the nestudio team and personally Sergey Nesteruk for the music video for our song “Bottom of a Bottle”, created in July 2026.",
             "The task. The song was written by guitarist Rusty over 20 years ago, and we finally recorded it in our studio in New Hampshire. We wanted a video that tells its real story: hard-working American men in the steel foundry and on the paving crew, the weekly grind, the bottle, and the long way to building your own business. It also had to feature us, the real band, and the real trucks and equipment of Rusty's paving company.",
             "The solution. nestudio created realistic AI doubles of all three band members and staged a live performance at night in the company yard, surrounded by trucks and work lights. The story scenes were cut into the song exactly on its chord changes and drum hits, and Sergey worked in every idea we sent, including a heartfelt tribute to Rusty's late brother.",
             "The result. The full-length video was finished in less than a month, completely remotely, across a 7-hour time difference. We released it on YouTube on 2 August 2026, and on TikTok it gathered over 23,000 views in the first days. On top of that, nestudio made a batch of short vertical promo cuts and a step-by-step promotion plan for our channels.",
             "Sergey was always in touch, open to every suggestion and honest about what was possible. Honestly, it is some of the best AI video work we have ever seen. We recommend nestudio to any band or business looking for a creative, reliable and passionate video partner, and we will gladly confirm this reference on request.",
         ],
         ru=[
             "От имени группы 70's Child хочу искренне поблагодарить команду nestudio и лично Сергея Нестерука за клип на нашу песню «Bottom of a Bottle», созданный в июле 2026 года.",
             "Задача. Песню гитарист Расти написал больше 20 лет назад, и мы наконец записали её в нашей студии в Нью-Гэмпшире. Нам нужен был клип, который рассказывает её настоящую историю: трудяги-американцы на сталелитейном заводе и в дорожной бригаде, тяжёлая рабочая неделя, бутылка и долгий путь к собственному делу. В клипе должны были быть мы сами, настоящая группа, и настоящие грузовики и техника дорожной компании Расти.",
             "Решение. nestudio создали реалистичных AI-двойников всех трёх участников группы и поставили живое выступление ночью во дворе компании, среди грузовиков и рабочих прожекторов. Сюжетные сцены смонтированы точно в смены аккордов и удары барабанов, а Сергей воплотил каждую нашу идею, включая трогательную дань памяти покойному брату Расти.",
             "Результат. Полноформатный клип готов меньше чем за месяц, полностью удалённо, с разницей во времени 7 часов. Мы выпустили его на YouTube 2 августа 2026 года, а в TikTok он набрал больше 23 000 просмотров за первые дни. Кроме того, nestudio сделали серию коротких вертикальных промо-роликов и пошаговый план продвижения для наших каналов.",
             "Сергей всегда был на связи, открыт к любым предложениям и честно говорил о том, что возможно. Честно говоря, это одна из лучших работ с AI-видео, которые мы видели. Рекомендуем nestudio любой группе или компании, которой нужен творческий, надёжный и увлечённый видеопартнёр, и с радостью подтвердим эту рекомендацию по запросу.",
         ]),
]
