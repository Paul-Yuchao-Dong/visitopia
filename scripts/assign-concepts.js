/**
 * Assign each article to 1-2 of the 10 core concepts.
 * Uses exact filename matching (without .md extension).
 */
const fs = require('fs');
const path = require('path');

const ARTICLES_DIR = path.join(__dirname, '..', 'flipradio-articles');

const CONCEPTS = {
  'internet-discourse': '互联网公共舆论',
  'attention-info': '注意力与信息生态',
  'self-existence': '自我、选择与存在',
  'love-relationships': '爱与亲密关系',
  'social-structure': '社会结构与不公',
  'work-labor': '工作、劳动与倦怠',
  'ai-technology': 'AI、技术与人类',
  'nation-politics': '民族、身份与政治',
  'pandemic-governance': '疫情、治理与信任',
  'culture-meaning': '文化与意义生产',
};

// Assignment: exact filename → [concept keys]
const map = {};

// === 互联网公共舆论 ===
const i_disc = 'internet-discourse';
[
  '16岁少女因网友投票而死：「让他人决定」背后的恐惧',
  '“全民法官”时代，我们离正义更近了吗？',
  '“公正”为何成了自私的遮羞布？',
  '“回形针”事件后，再次反思“猜忌文化”',
  '“后浪”风波中，被忽视的“公共言谈真诚”',
  '从猎巫到猎巫，被诅咒的信息系统',
  '网络吵架，全变成“敌我”的故事之争',
  '互联网如厕制度要的不是效率，是“奇迹”',
  '互联网讨论“消失”了吗？',
  '永远在“反转”，但生活的目的不是分辨真假',
  '阴阳怪气的刻薄话，让对话无处可去',
  '分崩离析的世界里，放下拳头更需要勇气',
  '解决问题，不是让“异己者”消失',
  '被娱乐的与被道德的 从「豆瓣鹅组」谈起',
  '从粉丝文化到公共话题，豆瓣鹅组的立场',
  '越对当下无力，就越渴望“道理”的救赎',
  '温和地谈谈平凡的问题',
  '让我们温和地谈谈「平凡」',
  '不想再“见证历史”了，谁懂？',
  '“逼捐”与谩骂奥运选手，别再打着“正义”的旗号',
  '属于21世纪社交网络时代的”言论自由“讨论',
  '韩国Deepfake性犯罪，恐怕不是个治安问题',
  '一款游戏为什么让许多人如此生气？',
  '于朦胧：死亡、猜忌和一个政治抉择',
  '安倍遇刺的造梗狂欢，是好玩还是散播仇恨？',
  '蒋雨融事件，我们额外摧毁了什么？',
  '胡鑫宇们，需要的不是那“五分钟”',
  '我好像无法共襄IShowSpeed中国行的盛举',
  '抽象——真正的青年文化',
  '我们焦虑于证明自己是个好人，为什么反而更糟糕了？',
  '美团与饿了么的方案，我们在他人困境中的角色',
  '“明明生活那么好，还在抱怨什么？”',
].forEach(n => map[n] = [i_disc]);

// === 注意力与信息生态 ===
const attn = 'attention-info';
[
  'AI——真正的问题是稀释',
  '信息爆炸？核爆后的废土世界',
  '欢迎来到“信息核爆”后的废土世界',
  '从快手APP的使命说开去',
].forEach(n => map[n] = [attn]);

// === 自我、选择与存在 ===
const self = 'self-existence';
[
  '现代性的问题过时了吗？',
  '不写作的人不“存在”',
  '我们正在丧失书写和表达的能力',
  '当MBTI成为一种生活思路',
  '普通人离“平庸之恶”有多远？',
  '同理心：说出一句“恐怕我也会做一样的决定”有多难？',
  '当我们误解同理心后',
  '未来我们依然需要一种苛刻的勇敢',
  '我们站在“英雄时代”的末尾，等待平凡人的勇气',
  '可能真的没人能拯救我们',
  '谁还记得那个读海德格尔的陈直？',
  '不说金句，不造人设的学者，书还有人读么？',
  '不再能轻松谈论“生活”，是属于我们这一代的沉重',
  '在太年轻时就过上苟延残喘的日子，总是太残忍',
  '我无法再享乐地身处这个时代',
  '“变化的时代”，相信恐惧，还是相信文明？',
  '欢迎来到一个受精卵比母亲重要的世界',
  '我们与恶的距离，不是单靠死刑就可以隔开',
  '还有人能“岁月静好”吗？',
  '经历过最悲痛的夜晚，让我们开始“如实”记忆',
  '经济世界与人的内在世界',
].forEach(n => map[n] = [self]);

// === 爱与亲密关系 ===
const love = 'love-relationships';
[
  '关于爱，我们不需要什么理论',
  '在“爱无能”的时代里，仍然想爱的人们',
  '恋爱，对现在的年轻人来说到底有多「麻烦」？',
  '当爱情变成人生的解药、彩票和扮演游戏',
  '爱身边的人，比爱远方的人困难得多',
  '收不收彩礼，与“独立女性”是两码事',
  '妈，就不能携手毁灭全宇宙吗？',
].forEach(n => map[n] = [love]);

// === 社会结构与不公 ===
const soc = 'social-structure';
[
  '50%的年轻人要承担的残酷，就是全社会的残酷',
  '“土猪拱白菜”的高中生，该被指责吗？',
  '”阶级话语“的全球回归，当代社会如何自我锁死',
  '只有“财富自由”后，才有资格谈梦想和幸福吗？',
  '误用“内卷”时，我们扔掉了什么问题和视角？',
  '快手广告赢了B站？打破平民主义神话',
  '以「体制依附」看「国民性」，中国人的政治观念底色',
  '告别“制度经济决定论”，最难的不是智商与知识',
  '“县城单亲父亲”：城市眼光看县城，我们丢失了什么？',
  '“付费实习”潜规则：金钱终将取代“公平”吗？',
  '房屋养老金折射社会发展的多重困境',
  '开年全球文科衰退讨论为何又是“文科无用论”？',
  '从立法禁食野生动物说开去的正义原则和事实',
  '为何中国税收与GDP如此不符',
  '关于消费以旧换新补贴，不是消费政策，而是产业政策',
  '延迟退休方案是15年后的事情，但人口结构和财政困难5年内就会到来',
  '平权文化动摇时，我们能依靠什么？',
  '当“民粹”成为一种罪名',
  // cross-category
  '“凭什么老师有寒暑假？凭什么你们加班有工资？”',
].forEach(n => map[n] = [soc]);

// === 工作、劳动与倦怠 ===
const work = 'work-labor';
[
  '外卖与996，城市的代价',
  '拼多多事件：除了抱怨996，你真的在乎吗？',
  '挣钱而已，为什么还要被侮辱？',
  '我怎么连共享单车都骑不起了？',
  '公司总谈「使命」，但使命只是安慰剂',
  '如何面对一个整体低利润率的市场',
  '经济下行不是梦醒时分，可能是“大政治致郁”噩梦的开始',
  '这样的股市，你真的有足够的自控、经验、知识去炒吗？',
].forEach(n => map[n] = [work]);

// === AI、技术与人类 ===
const ai = 'ai-technology';
[
  '马斯克的“脑机神话”祛魅，技术幻想中的厌世',
  '技术民族主义的危险高潮',
  '面对人工智能，你觉得人类渺小吗？',
  '随处可见的人脸识别，意味着什么？',
  '你做好一直使用“健康码”的准备了吗？',
  '为什么我不想为“科技进步”拍手叫好？',
  '当一切都被管理，问题就解决了吗？',
  '如何面对一个「技术性违宪」的时代',
].forEach(n => map[n] = [ai]);

// === 民族、身份与政治 ===
const nat = 'nation-politics';
[
  'tiktok难民引发“中美对账”，一笔糊涂账和我的几滴辛酸泪',
  '“爱国”与“攘外先安内”，同胞攻伐何时休战？',
  '红星再耀中国——荒唐的年轻人毛泽东崇拜',
  '第二次贸易战来了！',
  '从今天开始，我们熟悉的世界将加速远去',
  '中日韓：對衝三角，情況還未劇變',
  '哈里斯，挽救一场被声称已成定局的选举',
  '还有人能拦住特朗普胡来吗？',
  '如果你反对Kirk的政治暴力和刺杀，在心里想想就好，不必说出来',
  '医保企业CEO被当街刺杀，美国医疗的问题不可能靠“罗宾汉”解决',
  '「党魁指挥枪」：一部现代制度史',
].forEach(n => map[n] = [nat]);

// === 疫情、治理与信任 ===
const cov = 'pandemic-governance';
[
  '“川渝人民要哭了”，是灾难，不是玩笑',
  '上海仍在努力自救',
  '上海被千夫所指时，想多说几句话',
  '“烟火气”的上海，更多人疲惫地认命',
  '最近的上海，也挺难的',
  '解封后，我们都像“惊弓之鸟”',
  '我们得想办法，让上海不被恐惧与猜忌吞噬',
  '为什么“非必要”不是一种矫情？',
  '春节返乡不得不核酸自证健康，还有别的可能吗？',
  '支持张文宏医生，因为这是我们共同的困境',
  '我们已经到了“非必要不旅游”的地步吗？',
  '关于极端天气，普通人可以做的“不小的事”',
  '这可能是我们最缺的新闻报道',
  '“不是说西安盒马不能查”',
  '在”武汉人已经不发朋友圈了“的时候，开始谈些具体的问题',
  '凝视奥斯威辛后写诗的野蛮（香港抗议后的文章）',
  '别让“公共猜忌”成为疫情的遗产',
  '抵抗，不能只靠反对说“羊”和“大白”',
].forEach(n => map[n] = [cov]);

// === 文化与意义生产 ===
const cult = 'culture-meaning';
[
  '2020来临之前，我想带你回看2000',
  '“淘碟”的2000年过去了，我很怀念它',
  '《寄生虫》的成功，是现实主义电影的没落',
  '《小丑》：糟糕的电影，一个恶毒的异己发明',
  '十年《真探》，时间之中一场漫长的腐败',
  '十部旧电影中的一些“新东西”',
  '电影在今天对我们意味着什么',
  '类型电影，正在杀死好奇心',
  '奥斯卡逐渐沉闷，电影游戏可能到达剧变前夜',
  '重映电影更好看，电影在越来越糟吗？',
  '不再怀有希望的世界，戈达尔选择离开',
  '再见，科比 恨意、精进与阿喀琉斯式的卓越',
  '《地下室手记 句读》序',
  '游戏让人上瘾，所以游戏不存在就好了？',
  '再见啦，奥特曼',
  '名画还是猫？李诞与黄执中，我们的最后一博',
].forEach(n => map[n] = [cult]);

// Fix: add second concepts for cross-category articles
const addConcept = (name, concept) => {
  if (!map[name]) map[name] = [];
  if (!map[name].includes(concept)) map[name].push(concept);
};

// Articles that span multiple concepts
addConcept('16岁少女因网友投票而死：「让他人决定」背后的恐惧', 'self-existence');
addConcept('AI——真正的问题是稀释', 'ai-technology');
addConcept('从快手APP的使命说开去', 'culture-meaning');
addConcept('我们正在丧失书写和表达的能力', 'culture-meaning');
addConcept('谁还记得那个读海德格尔的陈直？', 'culture-meaning');
addConcept('不说金句，不造人设的学者，书还有人读么？', 'culture-meaning');
addConcept('抵抗，不能只靠反对说“羊”和“大白”', 'pandemic-governance');
addConcept('“明明生活那么好，还在抱怨什么？”', 'internet-discourse');
addConcept('在太年轻时就过上苟延残喘的日子，总是太残忍', 'work-labor');
addConcept('收不收彩礼，与“独立女性”是两码事', 'social-structure');
addConcept('欢迎来到一个受精卵比母亲重要的世界', 'social-structure');
addConcept('快手广告赢了B站？打破平民主义神话', 'culture-meaning');
addConcept('以「体制依附」看「国民性」，中国人的政治观念底色', 'nation-politics');
addConcept('“凭什么老师有寒暑假？凭什么你们加班有工资？”', 'work-labor');
addConcept('“付费实习”潜规则：金钱终将取代“公平”吗？', 'work-labor');
addConcept('开年全球文科衰退讨论为何又是“文科无用论”？', 'culture-meaning');
addConcept('技术民族主义的危险高潮', 'nation-politics');
addConcept('随处可见的人脸识别，意味着什么？', 'pandemic-governance');
addConcept('你做好一直使用“健康码”的准备了吗？', 'pandemic-governance');
addConcept('当一切都被管理，问题就解决了吗？', 'social-structure');
addConcept('如何面对一个「技术性违宪」的时代', 'nation-politics');
addConcept('韩国Deepfake性犯罪，恐怕不是个治安问题', 'internet-discourse');
addConcept('“逼捐”与谩骂奥运选手，别再打着“正义”的旗号', 'internet-discourse');
addConcept('“变化的时代”，相信恐惧，还是相信文明？', 'self-existence');
addConcept('于朦胧：死亡、猜忌和一个政治抉择', 'internet-discourse');
addConcept('经济世界与人的内在世界', 'self-existence');
addConcept('凝视奥斯威辛后写诗的野蛮（香港抗议后的文章）', 'nation-politics');
addConcept('别让“公共猜忌”成为疫情的遗产', 'pandemic-governance');
addConcept('一款游戏为什么让许多人如此生气？', 'internet-discourse');
addConcept('经历过的悲痛夜晚', 'self-existence');

function main() {
  const files = fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.md')).sort();
  
  let matched = 0;
  const unmatched = [];
  const conceptCounts = {};
  for (const c of Object.keys(CONCEPTS)) conceptCounts[c] = 0;

  const results = [];

  for (const file of files) {
    const name = file.replace(/\.md$/, '');
    const concepts = map[name];
    
    if (concepts && concepts.length > 0) {
      matched++;
      results.push({ file, name, concepts });
      for (const c of concepts) conceptCounts[c]++;
    } else {
      unmatched.push({ file, name });
    }
  }

  console.log(`Matched: ${matched}, Unmatched: ${unmatched.length}\n`);
  console.log('=== Concept Coverage ===');
  for (const [key, label] of Object.entries(CONCEPTS)) {
    console.log(`  ${label}: ${conceptCounts[key]} articles`);
  }

  if (unmatched.length > 0) {
    console.log('\n=== Unmatched ===');
    for (const u of unmatched) console.log(`  ${u.file}`);
  }

  // Write mapping
  fs.writeFileSync(
    path.join(__dirname, '..', 'concept-mapping.json'),
    JSON.stringify({ results, conceptCounts, unmatched }, null, 2)
  );
  console.log('\nWrote concept-mapping.json');
}

main();
