// الكراكترات: الشكل + الجمل حسب كل موقف
window.CHAR_SVGS = {
  "nabd": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M50 88 C20 66 8 50 8 33 C8 20 18 11 30 11 C39 11 46 16 50 23 C54 16 61 11 70 11 C82 11 92 20 92 33 C92 50 80 66 50 88 Z\" fill=\"#F87171\"></path><circle cx=\"37\" cy=\"40\" r=\"7\" fill=\"#FFF\"></circle><circle cx=\"63\" cy=\"40\" r=\"7\" fill=\"#FFF\"></circle><circle cx=\"38\" cy=\"41\" r=\"3.5\" fill=\"#1F2433\"></circle><circle cx=\"64\" cy=\"41\" r=\"3.5\" fill=\"#1F2433\"></circle><path d=\"M40 56 Q50 64 60 56\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path><path d=\"M30 70 Q24 86 36 92 Q46 96 50 86\" fill=\"none\" stroke=\"#5EEAD4\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"50\" cy=\"86\" r=\"4\" fill=\"#5EEAD4\"></circle></svg>",
  "fas": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M50 20 C38 10 18 16 16 32 C6 38 8 56 18 60 C20 74 36 80 50 72 C64 80 80 74 82 60 C92 56 94 38 84 32 C82 16 62 10 50 20 Z\" fill=\"#F9A8D4\"></path><path d=\"M50 22 V70 M28 30 Q36 34 32 42 M70 30 Q62 34 68 42 M22 50 Q30 48 30 56 M78 50 Q70 48 70 56\" fill=\"none\" stroke=\"#DB2777\" stroke-width=\"2.5\" stroke-linecap=\"round\"></path><circle cx=\"38\" cy=\"48\" r=\"9\" fill=\"#FFF\" stroke=\"#1F2433\" stroke-width=\"3\"></circle><circle cx=\"62\" cy=\"48\" r=\"9\" fill=\"#FFF\" stroke=\"#1F2433\" stroke-width=\"3\"></circle><path d=\"M47 48 H53\" stroke=\"#1F2433\" stroke-width=\"3\"></path><circle cx=\"39\" cy=\"49\" r=\"3.5\" fill=\"#1F2433\"></circle><circle cx=\"63\" cy=\"49\" r=\"3.5\" fill=\"#1F2433\"></circle><path d=\"M42 63 Q50 68 58 63\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path><path d=\"M44 74 L42 90 M56 74 L58 90\" stroke=\"#F9A8D4\" stroke-width=\"5\" stroke-linecap=\"round\"></path></svg>",
  "capsule": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><g transform=\"rotate(-30 50 50)\"><path d=\"M28 30 H50 V70 H28 A20 20 0 0 1 28 30 Z\" fill=\"#F7F4EC\"></path><path d=\"M50 30 H72 A20 20 0 0 1 72 70 H50 Z\" fill=\"#5EEAD4\"></path><circle cx=\"58\" cy=\"44\" r=\"4\" fill=\"#1F2433\"></circle><circle cx=\"72\" cy=\"44\" r=\"4\" fill=\"#1F2433\"></circle><path d=\"M58 56 Q65 62 72 56\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"30\" cy=\"42\" r=\"2\" fill=\"#D6CFBF\"></circle><circle cx=\"36\" cy=\"56\" r=\"2\" fill=\"#D6CFBF\"></circle><circle cx=\"26\" cy=\"58\" r=\"2\" fill=\"#D6CFBF\"></circle></g></svg>",
  "femur": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><g transform=\"rotate(-20 50 50)\"><circle cx=\"16\" cy=\"40\" r=\"11\" fill=\"#FDF6E3\"></circle><circle cx=\"16\" cy=\"60\" r=\"11\" fill=\"#FDF6E3\"></circle><circle cx=\"84\" cy=\"40\" r=\"11\" fill=\"#FDF6E3\"></circle><circle cx=\"84\" cy=\"60\" r=\"11\" fill=\"#FDF6E3\"></circle><rect x=\"16\" y=\"36\" width=\"68\" height=\"28\" rx=\"12\" fill=\"#FDF6E3\"></rect><circle cx=\"42\" cy=\"47\" r=\"4\" fill=\"#1F2433\"></circle><circle cx=\"58\" cy=\"47\" r=\"4\" fill=\"#1F2433\"></circle><path d=\"M44 56 Q50 61 56 56\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"35\" cy=\"54\" r=\"3\" fill=\"#FCA5A5\"></circle><circle cx=\"65\" cy=\"54\" r=\"3\" fill=\"#FCA5A5\"></circle></g></svg>",
  "cell": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M50 10 C74 8 92 26 90 50 C92 72 72 92 50 90 C26 92 8 74 10 50 C8 28 26 12 50 10 Z\" fill=\"#86EFAC\" stroke=\"#4ADE80\" stroke-width=\"4\"></path><circle cx=\"68\" cy=\"66\" r=\"13\" fill=\"#A78BFA\"></circle><circle cx=\"72\" cy=\"62\" r=\"4\" fill=\"#C4B5FD\"></circle><circle cx=\"30\" cy=\"70\" r=\"4\" fill=\"#4ADE80\"></circle><circle cx=\"76\" cy=\"32\" r=\"3\" fill=\"#4ADE80\"></circle><path d=\"M32 42 Q38 36 44 42 M52 42 Q58 36 64 42\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path><path d=\"M40 54 Q48 60 56 54\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path></svg>",
  "doc": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M26 96 L30 66 Q50 56 70 66 L74 96 Z\" fill=\"#F7F4EC\"></path><path d=\"M50 62 L44 96 M50 62 L56 96\" stroke=\"#D6CFBF\" stroke-width=\"2\"></path><path d=\"M38 66 Q36 84 46 86 Q54 86 54 78\" fill=\"none\" stroke=\"#5EEAD4\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"54\" cy=\"76\" r=\"4\" fill=\"#5EEAD4\"></circle><circle cx=\"50\" cy=\"38\" r=\"22\" fill=\"#F5C9A0\"></circle><path d=\"M28 36 Q30 14 50 14 Q72 14 72 36 Q64 24 50 26 Q36 24 28 36 Z\" fill=\"#3B2A20\"></path><circle cx=\"42\" cy=\"40\" r=\"3.5\" fill=\"#1F2433\"></circle><circle cx=\"58\" cy=\"40\" r=\"3.5\" fill=\"#1F2433\"></circle><path d=\"M44 49 Q50 54 56 49\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"36\" cy=\"47\" r=\"3\" fill=\"#F4A3A3\"></circle><circle cx=\"64\" cy=\"47\" r=\"3\" fill=\"#F4A3A3\"></circle></svg>"
};

window.CHARACTERS = {
  nabd:    { name: 'نبض',     color: '#DC2626', vibe: 'القلب الحماسي' },
  fas:     { name: 'فَصّ',     color: '#BE185D', vibe: 'المخ الفيلسوف' },
  capsule: { name: 'كبسولة',  color: '#0F766E', vibe: 'الهزّار' },
  femur:   { name: 'فيمور',   color: '#A16207', vibe: 'العضمة الصبورة' },
  cell:    { name: 'خلية',    color: '#15803D', vibe: 'الهادية' },
  doc:     { name: 'د. صغنن', color: '#1D4ED8', vibe: 'انت في المستقبل' }
};

// كل موقف: مين يطلع، وبيقول إيه. {name} = اسمك، {task} = المهمة، {subject} = المادة، {days} = أيام الامتحان، {mins} = دقايق
window.EVENT_LINES = {
  welcome: { who: ['doc', 'nabd'], lines: [
    'صباح الفل يا د. {name}! يلا نبدأ بمهمة صغيرة',
    'افتكر ليه بدأت.. اسمك هيتكتب على باب عيادة',
    'أنا انت بعد كام سنة.. وبشكرك على النهارده'
  ]},
  welcomeBack: { who: ['nabd'], lines: [
    'رجعت! وحشتني يا د. {name}',
    'كويس إنك جيت.. المهام مستنياك'
  ]},
  examNear: { who: ['doc'], lines: [
    'فاضل {days} على {exam}.. كل ساعة النهارده فارقة',
    '{exam} بعد {days}.. خلّص محاضرات النهارده وانت مرتاح',
    'فاضل {days} على {exam}.. أنا مستنيك في المستقبل'
  ]},
  revisionDay: { who: ['doc', 'fas'], lines: [
    'مراجعة {exam}: الامتحان بعد {days}.. ركّز في المراجعة بس',
    'حل أسئلة على اللي راجعته.. {exam} بعد {days}'
  ]},
  examDay: { who: ['doc', 'nabd'], lines: [
    'النهارده {exam}.. بالتوفيق يا د. {name}! انت ذاكرت كويس',
    'يوم {exam}! نام كويس، افطر، وادخل واثق في نفسك'
  ]},
  revisionStart: { who: ['doc'], lines: [
    'من النهارده مراجعة {exam} بس.. {days} وتخلص',
    'بدأت مراجعة {exam}.. المحاضرات التانية واقفة لحد ما تخلص'
  ]},
  timerStart: { who: ['fas'], lines: [
    'اقفل الموبايل وحطه بعيد.. ٢٥ دقيقة بس',
    'بعد ما تخلص اقفل الكتاب واشرح لنفسك بصوت عالي',
    'حل أسئلة على اللي ذاكرته.. المراجعة النشطة أقوى من القراية',
    'ارسم وانت بتذاكر.. المخ بيفتكر الصور أسرع'
  ]},
  timerStartAnatomy: { who: ['femur'], lines: [
    'أناتومي؟ ده ملعبي! ارسم الـ origin والـ insertion بإيدك',
    'أنا أطول عضمة في جسمك.. وعندي صبر عليك أطول',
    'افتح الأطلس جنبك في تقسيم الشاشة.. الشكل بيثبّت المعلومة'
  ]},
  taskDone: { who: ['nabd'], lines: [
    'قلبي هيقف من الفرحة! خلصت «{task}»',
    'برافو يا دكتور! واحدة كمان وخلاص',
    'كل مهمة بتخلصها = مريض هتفهمه بكرة'
  ]},
  taskDoneAnatomy: { who: ['femur'], lines: [
    'دي أقوى من الـ Femur نفسه! «{task}» خلصت',
    'عضمة عضمة.. والأناتومي بيخلص'
  ]},
  allDone: { who: ['nabd', 'doc'], lines: [
    'خلصت كل مهام النهارده! انت بطل',
    'يوم كامل خلص! د. صغنن فخور بيك'
  ]},
  taskAdded: { who: ['fas'], lines: [
    'لو المهمة كبيرة قسّمها لحتت صغيرة.. أسهل في البداية',
    'حلو! ابدأ بأصعب حاجة وانت لسه فايق'
  ]},
  focusDone: { who: ['cell'], lines: [
    'خلصت جلسة! خد نفس.. حتى الميتوكوندريا محتاجة تشحن',
    'بريك! قوم اتمشى واشرب مية.. خلاياك عطشانة',
    'عينك تعبت.. بص على حاجة بعيدة ٢٠ ثانية'
  ]},
  breakOver: { who: ['fas'], lines: [
    'البريك خلص.. يلا نرجع وانت مشحون',
    'رجعنا! افتكر آخر حاجة ذاكرتها قبل ما تكمل'
  ]},
  longSession: { who: ['cell'], lines: [
    'بقالك {mins} دقيقة من غير بريك.. قوم ٥ دقايق',
    'المخ بيركّز أحسن لما ياخد بريك.. صدقني أنا خلية'
  ]},
  stoppedEarly: { who: ['capsule'], lines: [
    'وقفت الجرعة بدري! متوقفش العلاج فجأة',
    'ولا يهمك.. ابدأ تاني وخليها ١٠ دقايق بس'
  ]},
  idle: { who: ['capsule'], lines: [
    'آثار جانبية للتأجيل: ذعر ليلة الامتحان',
    'الجرعة: جلسة واحدة دلوقتي.. تحفظ بعيداً عن الموبايل',
    'روشتة النهارده: مهمة صغيرة واحدة وبعدين نشوف'
  ]},
  behind: { who: ['capsule'], lines: [
    'الساعة بقت {time} ولسه {left} مهام.. الجرعة لازم تتاخد',
    'متأخر شوية عن الجدول.. ابدأ بأصغر مهمة'
  ]},
  lateNight: { who: ['cell'], lines: [
    'الساعة بعد ١ بالليل.. النوم بيثبّت المذاكرة، روح نام',
    'المخ بيرتّب المعلومات وانت نايم.. متسهرش زيادة'
  ]},
  breakGame: { who: ['cell'], lines: [
    'لعبة خفيفة وترجع.. بس متطولش',
    'هوّي دماغك شوية'
  ]},
  click: { who: null, lines: null }
};

// جمل لما تدوس على الكراكتر (حسب الكراكتر اللي ظاهر)
window.CLICK_LINES = {
  nabd: ['كل صفحة بتذاكرها النهارده = مريض هتفهمه بكرة', 'انت أقوى من المنهج ده', 'يلا يا دكتور، قلبي معاك'],
  fas: ['المذاكرة على فترات متباعدة أقوى من الحشو', 'غيّر مكانك كل جلسة.. المخ بيحب التنويع', 'علّم صاحبك اللي ذاكرته.. هتفهمه أكتر'],
  capsule: ['الجرعة: ٣ ساعات مذاكرة بعد الأكل', 'تحفظ بعيداً عن الموبايل', 'لا تتجاوز الجرعة: خد بريك كل ساعة'],
  femur: ['Upper limb النهارده، Lower limb بكرة.. خطوة خطوة', 'اقعد مفرود.. فقراتك بتشتكي', 'أنا أطول عضمة.. وانت أطول نفَس'],
  cell: ['اشرب مية', 'خد نفس عميق.. ٤ ثواني شهيق و٦ زفير', 'النوم مش رفاهية.. النوم مذاكرة'],
  doc: ['افتكر ليه بدأت', 'كل كارت بتراجعه بيقرّبك مني', 'أنا مستنيك في المستقبل']
};

// ---- الأفاتار + كراكترات الأسنان (نسخة التابلت) ----
Object.assign(window.CHAR_SVGS, {
 "him": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"> <path d=\"M19 100 L25 72 Q50 60 75 72 L81 100 Z\" fill=\"#6B7A4F\"></path> <path d=\"M41 66 Q50 76 59 66 L58 100 L42 100 Z\" fill=\"#F5F5F0\"></path> <path d=\"M41 66 L42 100 M59 66 L58 100\" stroke=\"#55623E\" stroke-width=\"2\"></path> <path d=\"M36 66 L41 64 L44 74 Z M64 66 L59 64 L56 74 Z\" fill=\"#7E8E60\"></path> <path d=\"M38 69 Q35 86 45 89 Q53 90 53 82\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"2.5\" stroke-linecap=\"round\"></path> <circle cx=\"53\" cy=\"80\" r=\"3.5\" fill=\"#CBD5E1\" stroke=\"#94A3B8\" stroke-width=\"1.2\"></circle> <circle cx=\"50\" cy=\"44\" r=\"21\" fill=\"#E8B48A\"></circle> <path d=\"M29 40 Q29 52 32 54 L33 42 Z M71 40 Q71 52 68 54 L67 42 Z\" fill=\"#2B1D14\"></path> <path d=\"M28 37 Q28 17 50 16 Q72 17 72 37 Q62 33 50 33 Q38 33 28 37 Z\" fill=\"#6B7A4F\"></path> <path d=\"M50 16 L50 33 M39 19 Q42 26 41 34 M61 19 Q58 26 59 34\" stroke=\"#5E6C44\" stroke-width=\"1.2\" fill=\"none\"></path> <path d=\"M24 37 Q50 29 76 37 Q82 40 80 44 Q50 35 22 43 Q19 40 24 37 Z\" fill=\"#55623E\"></path> <circle cx=\"50\" cy=\"16.5\" r=\"2\" fill=\"#55623E\"></circle> <path d=\"M35 40 L46 39 M54 39 L65 40\" stroke=\"#2B1D14\" stroke-width=\"2.8\" stroke-linecap=\"round\"></path> <rect x=\"34\" y=\"42\" width=\"13\" height=\"10\" rx=\"3.5\" fill=\"#FFFFFF33\" stroke=\"#1F2433\" stroke-width=\"2.4\"></rect> <rect x=\"53\" y=\"42\" width=\"13\" height=\"10\" rx=\"3.5\" fill=\"#FFFFFF33\" stroke=\"#1F2433\" stroke-width=\"2.4\"></rect> <path d=\"M47 46 L53 46\" stroke=\"#1F2433\" stroke-width=\"2\"></path> <circle cx=\"41.5\" cy=\"47\" r=\"2.4\" fill=\"#1F2433\"></circle><circle cx=\"60.5\" cy=\"47\" r=\"2.4\" fill=\"#1F2433\"></circle> <path d=\"M44 57 Q51 61 57 56\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"2.4\" stroke-linecap=\"round\"></path> </svg>",
 "her": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"> <path d=\"M25 44 Q21 13 50 12 Q79 13 75 44 Q80 58 74 70 Q81 82 74 97 L62 97 Q64 80 61 66 L39 66 Q36 80 38 97 L26 97 Q19 82 26 70 Q20 58 25 44 Z\" fill=\"#4A2A1C\"></path> <path d=\"M22 100 L27 72 Q50 62 73 72 L78 100 Z\" fill=\"#8FA98A\"></path> <path d=\"M42 66 L50 80 L58 66 Z\" fill=\"#F0C8A8\"></path> <path d=\"M50 80 L50 100\" stroke=\"#7A9475\" stroke-width=\"1.5\"></path> <circle cx=\"50\" cy=\"86\" r=\"1.4\" fill=\"#5F7A5A\"></circle><circle cx=\"50\" cy=\"93\" r=\"1.4\" fill=\"#5F7A5A\"></circle> <path d=\"M27 52 Q23 72 29 94 L35 94 Q31 74 33 58 Z M73 52 Q77 72 71 94 L65 94 Q69 74 67 58 Z\" fill=\"#5A3424\"></path> <circle cx=\"50\" cy=\"43\" r=\"20.5\" fill=\"#F0C8A8\"></circle> <path d=\"M29 44 Q30 20 50 19 L50 25 Q37 28 29 44 Z M71 44 Q70 20 50 19 L50 25 Q63 28 71 44 Z\" fill=\"#4A2A1C\"></path> <path d=\"M36 38.5 L45 38 M55 38 L64 38.5\" stroke=\"#3A2116\" stroke-width=\"2\" stroke-linecap=\"round\"></path> <rect x=\"34\" y=\"41\" width=\"13\" height=\"10\" rx=\"4\" fill=\"#FFFFFF33\" stroke=\"#1F2433\" stroke-width=\"2.4\"></rect> <rect x=\"53\" y=\"41\" width=\"13\" height=\"10\" rx=\"4\" fill=\"#FFFFFF33\" stroke=\"#1F2433\" stroke-width=\"2.4\"></rect> <path d=\"M47 45 L53 45\" stroke=\"#1F2433\" stroke-width=\"2\"></path> <path d=\"M38 46.5 Q40.5 44 43 46.5\" fill=\"none\" stroke=\"#1F2433\" stroke-width=\"2\" stroke-linecap=\"round\"></path> <circle cx=\"59.5\" cy=\"46\" r=\"2.4\" fill=\"#1F2433\"></circle> <path d=\"M43 55 Q50 61 57 55 Z\" fill=\"#7A2E2E\"></path> <ellipse cx=\"52\" cy=\"59.5\" rx=\"3.2\" ry=\"3.6\" fill=\"#F47A8A\"></ellipse> <g fill=\"#C98B6B\"><circle cx=\"35\" cy=\"54\" r=\".9\"></circle><circle cx=\"38\" cy=\"55.5\" r=\".9\"></circle><circle cx=\"36\" cy=\"57\" r=\".9\"></circle><circle cx=\"65\" cy=\"54\" r=\".9\"></circle><circle cx=\"62\" cy=\"55.5\" r=\".9\"></circle><circle cx=\"64\" cy=\"57\" r=\".9\"></circle></g> <path d=\"M66 74 L72 92\" stroke=\"#94A3B8\" stroke-width=\"2.5\" stroke-linecap=\"round\"></path> <circle cx=\"65\" cy=\"72\" r=\"4.5\" fill=\"#E2E8F0\" stroke=\"#94A3B8\" stroke-width=\"1.5\"></circle> </svg>",
 "tooth": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M22 30 Q22 12 38 12 Q44 12 50 18 Q56 12 62 12 Q78 12 78 30 Q78 48 72 60 L66 88 Q64 94 60 88 L54 66 Q50 60 46 66 L40 88 Q36 94 34 88 L28 60 Q22 48 22 30 Z\" fill=\"#FFFFFF\" stroke=\"#F9A8D4\" stroke-width=\"3\"></path><circle cx=\"40\" cy=\"34\" r=\"4\" fill=\"#2A1F38\"></circle><circle cx=\"60\" cy=\"34\" r=\"4\" fill=\"#2A1F38\"></circle><path d=\"M42 45 Q50 52 58 45\" fill=\"none\" stroke=\"#2A1F38\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"33\" cy=\"42\" r=\"3.5\" fill=\"#F9A8D4\"></circle><circle cx=\"67\" cy=\"42\" r=\"3.5\" fill=\"#F9A8D4\"></circle></svg>",
 "wisdom": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M18 34 Q18 14 34 14 Q42 14 50 20 Q58 14 66 14 Q82 14 82 34 Q82 50 76 60 L72 84 Q70 92 64 86 L58 70 Q50 64 42 70 L36 86 Q30 92 28 84 L24 60 Q18 50 18 34 Z\" fill=\"#FDF6E3\" stroke=\"#D6CFBF\" stroke-width=\"3\"></path><path d=\"M34 32 L44 36 M66 32 L56 36\" stroke=\"#2A1F38\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"40\" cy=\"40\" r=\"3.5\" fill=\"#2A1F38\"></circle><circle cx=\"60\" cy=\"40\" r=\"3.5\" fill=\"#2A1F38\"></circle><path d=\"M42 52 Q50 47 58 52\" fill=\"none\" stroke=\"#2A1F38\" stroke-width=\"3\" stroke-linecap=\"round\"></path></svg>",
 "brush": "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><rect x=\"44\" y=\"40\" width=\"12\" height=\"54\" rx=\"6\" fill=\"#38BDF8\"></rect><rect x=\"36\" y=\"10\" width=\"28\" height=\"34\" rx=\"8\" fill=\"#E0F2FE\"></rect><path d=\"M40 10 V2 M46 10 V2 M52 10 V2 M58 10 V2\" stroke=\"#7DD3FC\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"45\" cy=\"26\" r=\"3\" fill=\"#2A1F38\"></circle><circle cx=\"55\" cy=\"26\" r=\"3\" fill=\"#2A1F38\"></circle><path d=\"M45 34 Q50 38 55 34\" fill=\"none\" stroke=\"#2A1F38\" stroke-width=\"2.5\" stroke-linecap=\"round\"></path></svg>"
});
Object.assign(window.CHARACTERS, {
  him: { name: 'هو', color: '#0F766E', vibe: '' },
  her: { name: 'هي', color: '#DB2777', vibe: '' },
  tooth: { name: 'سِنّة', color: '#DB2777', vibe: 'الحماسية' },
  wisdom: { name: 'ضرس العقل', color: '#A16207', vibe: 'الرخم' },
  brush: { name: 'فُرشة', color: '#0369A1', vibe: 'الهادية' }
});
window.CLICK_LINES.tooth = ['سنّة سنّة.. والمنهج بيخلص', 'انتي أقوى من أي امتحان', 'يلا يا دكتورة.. قلبي معاكي'];
window.CLICK_LINES.wisdom = ['أنا طالع متأخر.. بس انتي متتأخريش', 'التأجيل بيوجع أكتر مني', 'محاضرة واحدة بس.. وبعدين نشوف'];
window.CLICK_LINES.brush = ['مرتين في اليوم فرشة، ومرة بريك', 'اشربي مية', 'النوم بيثبّت المذاكرة'];
window.CLICK_LINES.her = ['افتكري ليه بدأتي', 'الدكتورة جاية.. استنيها', 'كل محاضرة بتقرّبك من العيادة'];
window.CLICK_LINES.him = ['أنا معاكي', 'كمّلي يا بطلة', 'فخور بيكي'];

// في نسخة التابلت: كل كراكتر طب بيتبدّل بكراكتر أسنان
if (window.ZAKER_PROFILE) { const P = window.ZAKER_PROFILE; window.CHARACTERS[P.who].name = P.name || window.CHARACTERS[P.who].name; window.CHARACTERS[P.who === 'him' ? 'her' : 'him'].name = P.partner || window.CHARACTERS[P.who === 'him' ? 'her' : 'him'].name; }
window.CHAR_MAP = (window.ZAKER_PROFILE && window.ZAKER_PROFILE.who === 'her')
  ? { nabd: 'tooth', fas: 'brush', capsule: 'wisdom', femur: 'tooth', cell: 'brush', doc: 'her' }
  : {};
