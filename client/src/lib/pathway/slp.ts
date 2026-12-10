/**
 * SLP／自述 內容：整理自 FishEnglish《SLP の全方位攻略》（JUPAS 2027）。
 * 要改字眼直接改呢個檔。
 */

export const PS_WORDS = { min: 380, max: 480, hard: 500 };

/** 四大維度 */
export const DIMENSIONS = [
  { n: "一", en: "Academic Fit", zh: "學術匹配度", ask: "你對呢科有冇真實、具體嘅興趣？有冇做過課外探索（閱讀、比賽、實習、項目）去證明？" },
  { n: "二", en: "Personal Qualities", zh: "個人特質", ask: "你有冇呢科需要嘅軟技能？例如醫科要同理心、工程要解難能力、商科要領導力。" },
  { n: "三", en: "Contribution Potential", zh: "貢獻潛力", ask: "你將來想用學到嘅嘢做咩？唔係空喊「回饋社會」，而係有明確方向嘅目標。十年後你喺邊？" },
  { n: "四", en: "Unique Experiences / Epiphanies", zh: "獨特經歷／頓悟時刻", ask: "有冇一段改變咗你嘅經歷？嗰個「Aha!」時刻係咩？係咪只有你先寫到嘅故事？" },
];

/** 收生主任最想見到嘅三樣嘢（90% 失敗都係冇答到） */
export const THREE_QUESTIONS = [
  "呢件事同你申請嘅學科有咩關係？",
  "你將來有咩具體目標？",
  "係咩令你成為今日嘅你？",
];

/** 反思：由錯誤學到嘅嘢 */
export const MISTAKES: [string, string, string][] = [
  ["Too brash", "太衝動", "to stay calm and think before I act"],
  ["Too shy to speak up", "太怕羞", "to share my ideas even when I am unsure"],
  ["Too proud to ask for help", "死撐唔肯問人", "that asking for help is a strength, not a weakness"],
  ["Couldn't say no", "不懂拒絕", "to set boundaries and prioritise what matters"],
  ["Gave up too easily", "容易放棄", "to persist, because progress is built on small steps"],
  ["Too competitive", "太在意輸贏", "to value teamwork over winning"],
];

export const MISCONCEPTIONS = [
  { title: "「唔寫都得」", wrong: "No SLP is ok~ No worries", right: "SLP 係一張門票。熱門課程（醫科、法律、環球商業、護理）會用自述揀面試；成績邊緣嘅，自述係逆轉嘅機會；成績頂尖嘅人太多，自述係分開你同其他 5** 嘅關鍵。" },
  { title: "「SLP 係俾我炫耀嘅地方」", wrong: "列晒所有獎項同頭銜", right: "用故事展示能力，獎項只係證據唔係主角。講你點樣面對困難：過程比結果重要。" },
  { title: "「要寫得好 fancy」", wrong: "用浮誇形容詞、跟固定句式", right: "用具體行動證明特質：你話自己 diligent，咁你平時做咩證明到？陳腔濫調面試官一眼就睇穿。" },
];

/** 陳腔濫調黑名單：計劃頁會喺初稿入面幫你搵出嚟 */
export const CLICHES: { re: RegExp; label: string }[] = [
  { re: /since i was (a|little|young)|ever since i was a child|since childhood/i, label: "Since I was a child…" },
  { re: /\b(hard-?working|dedicated) (and \w+ )?student\b/i, label: "I am a hardworking and dedicated student" },
  { re: /solid foundation/i, label: "…provide me with a solid foundation" },
  { re: /make a difference/i, label: "I believe I can make a difference in the world" },
  { re: /\bmy (true )?calling\b/i, label: "This is my calling（太做作）" },
  { re: /\bi am (very |extremely )?passionate\b/i, label: "I am passionate…（用行動證明，唔好直講）" },
  { re: /give back to (the )?society/i, label: "give back to society（要講具體目標）" },
];

export const SCENARIOS = {
  A: { title: "Scenario A：Band A 同一個範疇", how: "寫一篇深入嘅範疇專文（Field-Specific Deep-Dive）：所有經歷都扣返呢個範疇。" },
  B: { title: "Scenario B：Band A 唔同範疇（例如護理 vs 商科）", how: "以 Band A 第一志願為主，寫「可轉移嘅核心特質」（Transferable Core Qualities）：問自己兩個範疇有咩共通特質。" },
};

export const SELECT_QS = [
  { q: "Q1 跟申請學科相關嗎？", tip: "相關性最高優先。工程科放 robotics 比賽，好過放朗誦冠軍。" },
  { q: "Q2 能證明你嘅特質嗎？", tip: "每個經歷至少對應一個特質；寫咗一個形容詞，就要解釋點解用佢形容自己。" },
  { q: "Q3 有故事／有反思空間嗎？", tip: "就算唔係最大獎，挖得出深刻反思，都好過純掛名嘅獎項。" },
];

export const LEVELS3 = [
  { lv: "Weak（Hea）", eg: "I was the treasurer of the Student Union.", why: "零畫面、零反思：點解重要？對你成長有咩影響？" },
  { lv: "Medium", eg: "I managed a budget of over HK$50,000 for school events, which was quite an important task for a student.", why: "有具體數字，但缺反思。" },
  { lv: "Good", eg: "As treasurer, I managed a HK$50,000 budget. When a sponsor withdrew a week before our annual dinner, I reallocated funds overnight. This taught me that leadership means making tough calls under pressure.", why: "有場景、有行動、有反思。" },
];

export const PRINCIPLES = [
  "唔好列清單：用一個故事貫穿（Avoid listing; tell one story）",
  "展示成長：經歷前嘅你 vs 經歷後嘅你（Show growth）",
  "具體細節取代空泛形容（Concrete details over vague claims）",
  "將個人經歷連繫返課程要求（Connect the personal to the academic）",
  "展現自知之明同謙遜（Show self-awareness and humility）",
];

export const FINAL_CHECK = [
  { id: "open", text: "開頭一針見血：一個小故事、一句鮮明觀察，自然帶出主題" },
  { id: "specific", text: "簡單但具體：有書名、活動名、年份，唔係「我鍾意英文」" },
  { id: "focus", text: "只揀 2–3 個重點深入寫，寧精勿濫" },
  { id: "show", text: "Show, don't tell：用事例呈現優點，唔係直接講" },
  { id: "proof", text: "校對 2–3 次：先文法、再串字、最後朗讀一次；搵老師或同學再睇" },
];

/** 十個方向：唔知寫咩可以由呢度諗 */
export const DIRECTIONS = [
  ["Why this course?", "為何揀呢科？（肯定先寫）"],
  ["Prove you understand the course", "證明你了解課程內容"],
  ["Relevant experience", "相關經驗：實習、義工、活動"],
  ["Relevant hobbies", "相關興趣同社交活動"],
  ["Related achievements", "相關成就：比賽、職位"],
  ["What makes you unique?", "你獨特喺邊？例如每星期做歷史 podcast"],
  ["Your future plans", "你點樣用課程學到嘅嘢"],
  ["A setback moment", "一個挫折時刻"],
  ["A problem you solved", "一個你解決咗（或想解決）嘅問題"],
  ["A moment of growth", "一個令你成長嘅時刻"],
];

/** 形容詞 → 相關學科（由三頁對照表整理） */
export const ADJECTIVES: [string, string, string][] = [
  ["Curious", "好奇", "Science、Data Science、Journalism、Entrepreneurship"],
  ["Observant", "觀察力強", "Nursing、Psychology、Law、Journalism"],
  ["Patient", "有耐性", "Nursing、Teaching、Social Work、Psychology"],
  ["Empathetic", "有同理心", "Social Work、Nursing、Counselling、Teaching"],
  ["Persistent", "堅毅", "Medicine、Sports、Engineering、Entrepreneurship"],
  ["Disciplined", "自律", "Sports、Music、Medicine、Accounting"],
  ["Logical", "理性", "Engineering、Computer Science、Mathematics、Law"],
  ["Creative", "有創意", "Design、Advertising、Architecture、Arts"],
  ["Adaptable", "適應力強", "Hospitality、Nursing、Business、Tourism"],
  ["Decisive", "果斷", "Management、Entrepreneurship、Medicine、Law"],
  ["Meticulous", "一絲不苟", "Accounting、Laboratory Science、Engineering、Law"],
  ["Persuasive", "有說服力", "Law、Marketing、Sales、Politics"],
  ["Humble", "謙遜", "Education、Public Service、Medicine"],
  ["Outgoing", "外向", "Marketing、Public Relations、Hospitality、Teaching"],
  ["Resilient", "有韌性", "Medicine、Sports、Nursing、Entrepreneurship"],
  ["Analytical", "分析力強", "Finance、Economics、Data Science、Engineering"],
  ["Resourceful", "機靈善用資源", "Entrepreneurship、Journalism、Engineering、Business"],
  ["Collaborative", "擅於協作", "Nursing、Social Work、Business、Architecture"],
  ["Organised", "有條理", "Accounting、Event Management、Law、Administration"],
  ["Introspective", "內省", "Psychology、Philosophy、Writing、Research"],
  ["Open-minded", "思想開放", "International Business、Social Work、Media、Psychology"],
  ["Composed", "沉著冷靜", "Medicine、Law、Aviation、Emergency Services"],
  ["Self-motivated", "自我推動", "Research、Entrepreneurship、Sports、Music"],
  ["Methodical", "有條理的", "Engineering、Accounting、Laboratory Science、Law"],
  ["Tenacious", "不屈不撓", "Sports、Medicine、Research、Entrepreneurship"],
  ["Altruistic", "利他", "Nursing、Social Work、Medicine、Public Service"],
  ["Intuitive", "直覺敏銳", "Nursing、Psychology、Design、Business"],
  ["Inventive", "擅於創新", "Engineering、Design、Technology、Entrepreneurship"],
  ["Pragmatic", "務實", "Business、Engineering、Accounting、Management"],
  ["Assertive", "自信果斷", "Management、Law、Sales、Politics"],
  ["Cautious", "謹慎", "Accounting、Medicine、Engineering、Risk Management"],
  ["Conscientious", "盡責", "Nursing、Education、Public Service、Law"],
  ["Courageous", "勇敢", "Medicine、Emergency Services、Journalism、Law"],
  ["Diligent", "勤奮", "Accounting、Law、Research、Medicine"],
  ["Discerning", "有判斷力", "Journalism、Law、Data Science、Consulting"],
  ["Efficient", "高效率", "Business、Operations、Logistics、Administration"],
  ["Enthusiastic", "熱情", "Teaching、Sales、Marketing、Event Management"],
  ["Ethical", "有道德原則", "Law、Medicine、Public Service、Business"],
  ["Flexible", "靈活", "Hospitality、Business、Journalism、Nursing"],
  ["Focused", "專注", "Research、Sports、Medicine、Music"],
  ["Imaginative", "想像力豐富", "Arts、Design、Writing、Film"],
  ["Inquisitive", "求知慾強", "Science、Research、Journalism、Data Science"],
  ["Insightful", "洞察力強", "Psychology、Consulting、Analytics、Research"],
  ["Inspiring", "具啟發性", "Teaching、Leadership、Coaching、Public Speaking"],
  ["Nurturing", "樂於培育", "Nursing、Teaching、Social Work、Psychology"],
  ["Proactive", "主動", "Entrepreneurship、Management、Sales、Operations"],
  ["Reliable", "可靠", "Nursing、Accounting、Engineering、Administration"],
  ["Strategic", "有策略", "Business、Management、Marketing、Consulting"],
  ["Versatile", "多才多藝", "Design、Business、Journalism、Technology"],
];

const FIELD_RE: Record<string, RegExp> = {
  health: /Nursing|Medicine|Emergency/,
  eng: /Engineering|Aviation|Architecture/,
  biz: /Business|Accounting|Entrepreneurship|Finance|Economics|Management|Marketing|Sales|Operations|Logistics|Consulting|Administration|Analytics/,
  law: /Law|Politics/,
  edu: /Teaching|Education|Coaching/,
  creative: /Design|Arts|Advertising|Music|Film|Architecture/,
  social: /Social Work|Psychology|Counselling|Public Service|Philosophy/,
  it: /Computer Science|Data Science|Technology/,
  media: /Journalism|Media|Public Relations|Public Speaking|Writing/,
  science: /Science|Research|Mathematics|Laboratory/,
  tourism: /Hospitality|Tourism|Event/,
  lang: /Writing|Philosophy|Journalism/,
  sport: /Sports|Coaching/,
};
/** 某啲範疇（app 嘅 field key）最啱用嘅形容詞 */
export function adjectivesFor(fields: string[]) {
  if (!fields.length) return ADJECTIVES;
  return ADJECTIVES.filter(([, , progs]) => fields.some((f) => FIELD_RE[f]?.test(progs)));
}

export const LEXICON: { group: string; items: string[] }[] = [
  { group: "溝通與人際 Communication & Interpersonal", items: ["Communication 溝通能力", "Active listening 積極聆聽", "Public speaking 公開表達", "Empathy 同理心", "Emotional intelligence 情緒智商", "Interpersonal skills 人際相處", "Cultural awareness 文化意識"] },
  { group: "思考與解難 Cognitive Thinking & Problem-solving", items: ["Problem-solving 解難能力", "Critical thinking 批判思考", "Creativity 創造力", "Decision-making 決策能力", "Analytical thinking 分析思維", "Curiosity 求知慾"] },
  { group: "領導與協作 Leadership & Collaboration", items: ["Teamwork 團隊合作", "Leadership 領導能力", "Collaboration 協作能力", "Conflict resolution 衝突調解", "Mentoring 指導他人", "Negotiation 談判能力"] },
  { group: "自我管理 Self-management", items: ["Time management 時間管理", "Organisation 組織能力", "Resilience 抗逆力", "Perseverance 毅力", "Adaptability 適應力", "Flexibility 靈活性", "Self-motivation 自我激勵", "Initiative 主動性", "Stress management 壓力管理", "Accountability 責任感", "Attention to detail 注重細節"] },
];

export const STARTERS = {
  opening: [
    ["If I had to describe myself in one word, it would be ______.", "揀一個形容詞＋舉例證明"],
    ["Two things that define me are ______ and ______.", "兩個特質，各配一個小例子"],
    ["The quality I am most proud of is ______. One major reason is because…", "解釋點解自豪，配一件具體事"],
    ["The moment that changed everything was when ______.", "寫一個具體時刻，有畫面"],
    ["I will never forget the day I ______.", "用一件具體經歷勾起興趣"],
    ["______ has always been part of who I am.", "用感官或習慣代入"],
    ["Most people think ______, but I ______.", "用大眾印象對比你自己"],
    ["I used to believe ______, until I ______.", "用轉變製造張力"],
  ],
  body: [
    ["I once ______.", "Situation 做咗咩"],
    ["My / Our task was to ______.", "Task 我嘅任務"],
    ["I chose to / I had to / I tried to ______.", "Action 具體做咗咩"],
    ["As a result, ______.", "Result 結果（差都得：However, there is a silver lining…）"],
  ],
  reflection: [
    ["This experience taught me that ______.", "呢段經歷教識我"],
    ["From this, I learnt that ______.", "從中我學到"],
    ["What surprised me most was ______.", "最令我意外嘅係"],
    ["Looking back, I realise that ______.", "回望過去，我發現"],
    ["This made me understand that ______.", "呢件事令我明白"],
    ["It changed the way I see ______.", "佢改變咗我對…嘅睇法"],
  ],
  ending: [
    ["This is why I want to study ______.", "呢個就係我想讀…嘅原因"],
    ["I believe ______ will prepare me to ______.", "我相信…會令我準備好去…"],
    ["My dream / goal / aspiration is to one day ______.", "我嘅夢想係有一日…"],
    ["Above all, ______ is what drives me.", "總括嚟講，…就係驅使我嘅動力"],
  ],
};

export const OPENINGS = [
  { v: "story", label: "童年／故事", eg: "The stage is a very intoxicating mixture to me: the bright lights, the new characters and an audience to amaze. Even as a little boy, I found all things related to drama and plays fascinating." },
  { v: "trait", label: "特質＋例子", eg: "If I had to describe myself in one word, it would be curious. I have always been curious about how money works — why some businesses grow while others fail…" },
  { v: "contrast", label: "大眾 vs 我", eg: "When it comes to mathematics, people will probably think of complex formulas and graphs. However, I was not thinking about them." },
  { v: "moment", label: "一個時刻", eg: "I will never forget the day our robot broke down just one day before the regional competition." },
] as const;

/** 改稿示範：Computer Science 原稿 → 升級版 */
export const UPGRADE = {
  before: "Moreover, I believe that the project management and design thinking skills which I learned from my school projects, along with the Entrepreneurship & Design Thinking Workshop respectively can help me in my study of computer science and my future career.",
  after: "When I was at the Design Thinking Workshop, we had to come up with a way to sell a certain product, with the competitors being our own friends. I tried thinking outside of the box for the first time, and noticed that we could use a blindfold test to demonstrate the differences of our respective products. I then led my fellow teammates into designing the parameters and the directions we could take the product. The idea was so well-received that we actually got praised by the teachers. From this experience, I understood that thinking outside the box and being innovative are two traits that would be paramount in computer science, especially with the appearance of Artificial Intelligence.",
  asks: ["What leadership techniques?", "How did he lead his team members?", "What did the Campus Media Team actually do?", "What duties did he arrange?", "What did he learn from his responsibilities?"],
};

export type Sample = { id: string; title: string; field: string[]; look: string; text: string };
export const SAMPLES: Sample[] = [
  { id: "nursing", title: "Nursing / Healthcare 護理", field: ["health"], look: "特質開場（observant、patient）→ 照顧患糖尿病嘅祖母 → 醫院義工 → 「治病也治人」嘅目標。同理心由故事自然流露。",
    text: `Two of my most defining traits are being observant and patient. I have always been the kind of person who notices small things, like the way someone's voice changes when they are tired or worried, or the way people hesitate before they ask for help. I believe patience is not about waiting, but about staying calm and present for others even when things are difficult. These qualities have shaped how I see the world and what I want to do with my life.

My desire to care for people began with my grandmother. She suffered from diabetes and often needed help managing her medication. During my Form 5 summer, I spent most of my weekends accompanying her to the hospital and learning how to record her blood sugar levels. It was not an easy task, and sometimes she would become frustrated when her numbers did not improve. Instead of giving up, I learnt to explain things more gently and to reassure her that small progress still counts. Over time, I realised that healthcare is not just about medicine, but about understanding how a person feels. I remember one afternoon when she looked at me and said she no longer felt like a burden when I was around. That moment meant more to me than any test score.

To build on this experience, I joined a hospital volunteer programme the following summer. I was stationed at the outpatient clinic, where I helped elderly patients find their way to the right department and accompanied those who came alone. Many of them were anxious, and I quickly learnt that a calm voice and a simple explanation could do as much as any treatment. There was one patient who kept apologising for taking up my time, and I told her that taking care of people was exactly where I wanted to be. That conversation stayed with me long after I left the hospital.

I wish to turn these experiences into a career. I believe a nursing programme would equip me with the clinical knowledge I still lack, and I hope to one day become a nurse who treats not only the illness, but the whole person behind it. Nursing, to me, is not just a job—it is a way of showing others that they are not alone.` },
  { id: "nursing2", title: "Nursing（另一版本：家庭期望）", field: ["health"], look: "誠實面對「屋企人都做醫護」嘅張力 → HKU 暑期課程出錯、被糾正 → 「我揀呢條路，因為試過、質疑過，仍然想要」。",
    text: `Both of my parents work in healthcare. My mother is a nurse, and my father works in a clinic, so growing up, hospital talk was just normal dinner conversation in our house. Because of this, everyone in my family assumed I would end up in healthcare too. It was never said out loud, but I felt it. And honestly, that made me want to prove I could do something different.

But the strange thing is, the more I tried to distance myself from it, the more I kept coming back to it. So this summer, I applied to the Discover HKU Nursing Summer Programme 2026—partly to prove to myself that I could handle it, and partly to see if I could ever fit into the 'family business'.

The programme surprised me. I had to practise taking blood pressure and checking vitals on the mannequins, and it turned out I was not as prepared as I thought. I kept messing up the order of the steps, and once, I even forgot to check the patient's name before starting. The instructor corrected me patiently, but I felt embarrassed. That moment humbled me. It reminded me that knowing about something through your family is not the same as being able to do it yourself.

By the end of the programme, something had changed. I realised I did not want to study nursing to live up to my family's expectations, and I did not want to avoid it just to prove a point. I wanted it because, when I was in that simulation ward, I actually cared about getting it right—not for my mother, but for myself. I am choosing this path because I have tasted it, questioned it, and still want it.` },
  { id: "eng", title: "Engineering 工程", field: ["eng"], look: "童年拆玩具（好奇）→ 比賽前一日機械人壞咗、通宵搶修（解難）→ 將「好奇」連繫返工程本質。呢個結構可以套用落好多 STEM 學科。",
    text: `One thing I have always loved is figuring out how things work. As a child, I would take apart my toys just to see what was inside, and my parents often joked that I could never keep anything in one piece. This curiosity followed me into secondary school, where I joined the robotics club and was eventually elected as its captain in my final year.

Our biggest challenge came during a regional competition, when our robot broke down just one day before the event. The motor had overheated and the wiring was damaged, and most of my teammates thought we should give up. I remember standing in the clubroom, looking at the burnt motor and the tangled wires, feeling the weight of everyone's disappointment. But giving up was not an option for me. Instead, I stayed back after school with two others, rewired the whole system and rebuilt the motor mount from scratch. We tested it over and over again until late at night, fixing one small problem after another. I learnt that engineering is rarely about one brilliant moment—it is mostly about patient, repeated problem-solving.

We did not win the competition, but our robot completed every round without failing. That night taught me something important: engineering is not about having the perfect plan, but about being willing to get your hands dirty and solve problems under pressure. It also taught me the value of staying calm when things go wrong, because panic never fixed a single circuit, it only created even more problems.

I aspire to study engineering because I believe it is the best way to turn my curiosity into something useful. My dream is to design technology that solves real problems for people, and I know university is where I can learn to do that properly. I want to understand not only how machines work, but also how they can be built to serve people better.` },
  { id: "aviation-eng", title: "Aviation Engineering 航空工程", field: ["eng"], look: "以為自己想做機師 → 機庫入面見到拆開嘅引擎 → 發現真正著迷嘅係工程。「轉變」本身就係故事。",
    text: `Most people who love aviation want to be pilots. I used to think I was one of them. I would watch planes take off from the roof of our building and imagine myself in the cockpit, looking down at the clouds. But last summer, I joined the Cathay Pacific "I Can Fly" Programme, and it turned out that the part of aviation I love most is not what I expected at all.

The programme took us behind the scenes of the aviation industry. We visited the airport, toured the cabin safety training centre, and even got to try a flight simulator. That part was amazing, and honestly, I was terrible at landing the plane—I kept over-correcting and ending up way off the runway. But what stayed with me was not the simulator. It was the hangar.

Standing inside the maintenance hangar, I saw an actual aircraft with its engine opened up and panels removed, being taken apart piece by piece. One of the engineers explained how every component is checked, how they track each part's history, and how a tiny fault can ground an entire aircraft if it is not caught. I remember asking him a lot of questions—probably too many—and he laughed and said I asked like an engineer already.

That comment stayed with me. I realised that while I loved flying, what I really wanted to understand was how a machine this complicated can be built, kept safe, and repaired. That curiosity felt different from the excitement of sitting in a cockpit. It felt deeper.

The programme confirmed that my future is not in the sky as a pilot, but on the ground, keeping planes in the air. I want to study aviation engineering because I want to understand the aircraft from the inside out. My dream is to become an aviation engineer who makes sure that every plane that takes off is safe—and that the people inside it never have to think twice about whether it will be.` },
  { id: "pilot", title: "Aviation（機師）", field: ["eng", "tourism"], look: "Physics 課堂上明白升力嘅一刻 → 飛行模擬器「降落得好差」→ 將課堂同駕駛艙連埋。學科興趣（Academic Fit）寫得最清楚嘅一篇。",
    text: `I do not remember exactly when I first wanted to be a pilot. It might have been the first time I looked out of a plane window as a child and saw the world shrink into tiny squares below. Or it might have been the day I realised that the subject I love most in school, Physics, was quietly connected to everything that fascinated me about flying.

At school, Physics became more than just a subject to me. When we learnt about forces and motion, I remember sitting in class and suddenly understanding why a plane could stay in the air—how lift balances weight, how thrust overcomes drag. It was like the maths and formulas were not just equations anymore; they were the invisible rules that made the machines I loved work. My Physics teacher noticed my interest and encouraged me to dig deeper.

Last summer, I finally got the opportunity of a lifetime — I was accepted into the Cathay Pacific "I Can Fly" Programme, and it connected my classroom learning to the real sky. What surprised me was how honest the pilots were. One captain told us that the training was the hardest thing he had ever done, and that he still feels nervous before every take-off. But when he explained how the aircraft's design related to airflow and engine thrust, I realised how much my Physics lessons were already preparing me for this world.

The highlight was the flight simulator. Sitting in the cockpit, with the controls in my hands, I could feel the principles I had studied in action. I made plenty of mistakes; my landing was nowhere near smooth. But none of that mattered. What mattered was that the Physics I loved was right there with me, in the sky.

The programme confirmed that I want to pursue aviation and become a pilot. I know the training will be demanding, but I am ready to put my love of Physics and my discipline to work, because the cockpit is exactly where I want to be.` },
  { id: "social", title: "Social Sciences / Education 社科／教育", field: ["social", "edu"], look: "特質開場（聆聽）→ Peer counsellor 陪一個覺得自己唔夠好嘅師弟 → 「我嘅角色唔係修好佢，而係陪佢搵答案」。有懷疑、有轉變。",
    text: `The trait that I am most proud of is my ability to listen. Many people think that talking is the most important part of communication, but I have always believed that listening comes first. This is why I chose to become a peer counsellor at my school in Form 5, a role that taught me more than any textbook ever could.

Most of my work was simple: sitting with younger students, letting them talk about their stress, and helping them sort out their own thoughts. There was one boy who came to me every week, always saying he was not good enough. He compared himself to his older brother, who seemed to succeed at everything. I could not solve his problem, and for a long time I felt useless. I kept asking myself whether I was really helping him or just pretending to.

But over the months, I noticed that he started to open up more. He began to talk about the things he enjoyed, and eventually he told me that just having someone who listened made him feel less alone. That was the moment I understood that education is not only about passing knowledge, but about helping people believe in themselves. I realised that my role was not to fix him, but to walk beside him while he found his own answers.

I wish to study social sciences because I want to understand why people think and behave the way they do. My dream is to become an educator who does not just teach subjects, but helps students find confidence in their own abilities. I have seen how much a single person can change when they feel truly heard, and I want to spend my life creating that space for others.` },
  { id: "biz", title: "Entrepreneurship / Business 工商管理", field: ["biz"], look: "「好奇，但唔係一般嗰種好奇」→ 環保筆袋第一朝賣唔出 → 訪問同學、改設計、第二日賣晒 → 「Failure as data, not defeat」。",
    text: `If I had to describe myself in one word, it would be curious—but not curious in the way people usually mean. I am not just curious about how things work; I am curious about how an idea in someone's head can become something real that other people use, buy and love. This is what drew me to entrepreneurship.

My first taste of it came in Form 4, when my friends and I started a small business at our school's annual market day: handmade upcycled pencil cases, sewn from discarded denim. At first, we thought the product would sell itself because it was eco-friendly. We were wrong. On the first morning, we barely made a single sale. I remember standing behind our stall, watching customers walk past, and realising that nobody cared about our 'mission'—they cared about whether the product was useful and well-made.

That afternoon, we went back to the drawing board. We interviewed our classmates about what they would actually buy, changed our design to make the pencil cases more practical, and added a small customisation option so people could have their names sewn on. The next day, we sold out. It was not a big profit, but that experience taught me something no textbook ever could: an entrepreneur's job is not to fall in love with an idea, but to listen to the customer and adjust. I learnt to treat failure as data, not as defeat.

Since then, I have kept putting myself into entrepreneur activities. I joined my school's entrepreneur and design thinking workshop, and I also took part in a small online-selling project during the summer, where I managed the product photos, pricing and customer messages myself. None of these ventures made me rich, but each one taught me more about risk, persistence and the courage to try again.

This is why I want to study business administration at university. I do not want to start a business simply to make money—I want to learn how to turn good ideas into things that genuinely help people. My dream is to one day help young Hong Kongers with their own small businesses, because I have seen how much courage it takes to begin.` },
  { id: "physio", title: "Physiotherapy 物理治療", field: ["health", "sport"], look: "自律（跆拳道重複練基本功）→ 比賽撕裂韌帶 → 物理治療師點樣帶佢復康 → 由「自己受傷」轉到「幫人復康」。",
    text: `If there is one thing that defines me, it is discipline. I started learning Taekwondo when I was in Form 1, and for the first six months, I did nothing but practice the same basic kicks over and over again. Many of my friends quit because they found it boring, but I stayed because I believed that doing the same thing perfectly is harder than learning something new.

In Form 4, during an inter-school competition, I landed badly after a roundhouse kick and tore a ligament in my knee. I remember sitting on the mat, unable to stand, while my coach carried me off. The injury forced me to stop training for half a year, and I was devastated. But it also introduced me to something I had never thought about before: the process of recovery.

Every week, I visited a physiotherapist who patiently guided me through exercises I did not understand at first. He showed me how my knee worked, why certain movements hurt, and how rebuilding strength meant doing small, boring movements correctly before I could ever kick again. It was slow, frustrating work, and more than once I wanted to quit. But my discipline kept me going. By the time I returned to training, my knee was stronger than before, and I understood my own body in a way I never had.

That experience changed how I see my sport. I began to watch my teammates more carefully, noticing how some of them trained with bad habits that would eventually hurt them. This is why I want to study physiotherapy. I want to understand not just how the body moves, but how to help people move again after their bodies let them down.

My dream is to become a physiotherapist who works with athletes, helping them not only recover from injuries, but also learn to respect and listen to their own bodies. Taekwondo taught me discipline and resilience; physiotherapy showed me how those qualities can heal others.` },
  { id: "sport", title: "Sports Science 運動科學", field: ["sport", "science"], look: "感官開場（氯水味）→ 接力搶跳被取消資格 → 教練教佢控制呼吸、下場贏返 → 教師弟妹游水嘅滿足感 → 想做教練。",
    text: `The smell of chlorine has become part of who I am. I started swimming lessons when I was in primary school, and what began as a weekend activity soon became the centre of my life. By the time I reached secondary school, I was training five times a week, waking up before dawn for practice and spending my weekends at competitions. It was exhausting, but I loved it. The pool became the place where I felt most like myself.

My most valuable lesson, however, did not come from winning. In Form 3, I took part in an inter-school relay and was so nervous that I jumped into the water before the starting signal. We were disqualified. I remember standing by the poolside afterwards, my teammates silent, unable to look at me. I wanted to disappear. But my coach did not scold me. Instead, she sat me down and talked me through what had happened, teaching me to control my breathing and to trust my training rather than my nerves. The very next competition, I came back and won my individual race. That experience taught me that mistakes are not the end of a journey—they are the beginning of learning how to handle pressure.

Over the years, I have also come to understand the sport on a deeper level. I learnt how pacing affects a race, how breathing techniques change with distance, and how a small adjustment in technique can shave seconds off a time. When our school's junior swimmers needed help, I volunteered to assist the coach, demonstrating strokes and correcting the younger students' positions. Watching them improve week by week gave me a satisfaction I had never felt from my own medals. I realised that I did not just love swimming—I loved helping others swim better.

This is why I want to study sports science at university. I want to understand the body and the mind behind the sport: how muscles work, how training affects performance, and how to prevent injuries. My dream is to become a swimming coach who does not just teach technique, but helps young swimmers build the same confidence, discipline and resilience that the pool has given me.` },
];

export const wordCount = (s: string) => (s.trim().match(/[A-Za-z0-9'’-]+/g) ?? []).length;
