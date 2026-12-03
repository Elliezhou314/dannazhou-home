/* 对比练习的四个引导任务（数据）。
   book：书上的对照条目，quote 必须能在内容库对应脉、对应段落里原样找到（自查脚本会逐条核对）。
   part 取值：feel（指感描述）或诗题（體狀詩 等）；plain 是引文的白话意思。 */
window.PRACTICE_TASKS = [
  {
    id: 'rate',
    title: '脉率核对',
    intro: '自己数的同时，用秒表或手环对一下准不准。',
    steps: ['手环戴好或秒表备好。', '在“计时”页数 30 秒。', '把两边的数字填进来比一比。'],
    groups: [
      { name: '我数的', fields: [
        { k: 'count30', label: '30 秒次数', type: 'number' },
        { k: 'feel', label: '感受', type: 'text' }] },
      { name: '秒表或手环', fields: [
        { k: 'bpm', label: '每分钟次数', type: 'number' },
        { k: 'feel', label: '感受', type: 'text' }] }
    ],
    book: [
      { pulse: '數', part: '相類詩', quote: '數比平人多一至', plain: '比常人多跳一下' },
      { pulse: '遲', part: 'feel', quote: '一息三至', plain: '一呼一吸跳三下' },
      { pulse: '緩', part: 'feel', quote: '一息四至', plain: '一呼一吸跳四下' },
      { pulse: '緩', part: 'feel', quote: '應指和緩，往來甚勻', plain: '指下平和，来去很均匀' },
      { pulse: '數', part: 'feel', quote: '一息六至', plain: '一呼一吸跳六下' },
      { pulse: '疾', part: 'feel', quote: '七至八至', plain: '一呼一吸跳七八下' }
    ],
    bookNote: '数脉跳六下、比常人多一下，可推出常人约跳五下；跳四下不等于就是缓脉。'
  },
  {
    id: 'activity',
    title: '静坐与爬楼',
    intro: '静坐五分钟摸一次，爬楼后马上再摸一次。',
    safety: ['有心脑血管病、怀孕、身体不适或医生让少活动的，不要做这项。',
      '可以改成原地慢走两分钟。', '一觉得胸闷、头晕、心慌，马上停下休息。'],
    steps: ['静坐五分钟后数 30 秒。', '爬两三层楼。', '马上再数 30 秒。'],
    groups: [
      { name: '静坐后', fields: [
        { k: 'count30', label: '30 秒次数', type: 'number' },
        { k: 'feel', label: '感受', type: 'text' }] },
      { name: '爬楼后', fields: [
        { k: 'count30', label: '30 秒次数', type: 'number' },
        { k: 'feel', label: '感受', type: 'text' }] }
    ],
    book: [
      { pulse: '緩', part: 'feel', quote: '一息四至', plain: '一呼一吸跳四下' },
      { pulse: '數', part: 'feel', quote: '一息六至', plain: '一呼一吸跳六下' }
    ],
    bookNote: '运动后变快是正常反应，不等于书上的数脉；书中没讲运动前后。'
  },
  {
    id: 'people',
    title: '摸不同的人',
    intro: '摸两个不同的人，记下他们的胖瘦、年纪和运动习惯。',
    safety: ['只记自己指下的感受，不要告诉对方他是什么脉、什么病。', '记录里不写对方姓名。'],
    steps: ['先征得对方同意。', '记下对方大概情况。', '各摸一次，写下感受。'],
    groups: [
      { name: '第一个人', fields: [
        { k: 'sex', label: '性别', type: 'choice', options: ['男', '女'] },
        { k: 'who', label: '胖瘦、年纪、运动（不写姓名）', type: 'text' },
        { k: 'count30', label: '30 秒次数', type: 'number' },
        { k: 'feel', label: '感受', type: 'text' }] },
      { name: '第二个人', fields: [
        { k: 'sex', label: '性别', type: 'choice', options: ['男', '女'] },
        { k: 'who', label: '胖瘦、年纪、运动（不写姓名）', type: 'text' },
        { k: 'count30', label: '30 秒次数', type: 'number' },
        { k: 'feel', label: '感受', type: 'text' }] }
    ],
    book: [
      { pulse: '數', part: '體狀詩', quote: '惟有兒童作吉看', plain: '只有小孩见到数脉算正常' },
      { pulse: '沉', part: '體狀詩', quote: '女子寸兮男子尺，四時如此號為平', plain: '女子寸部、男子尺部偏沉，四季都算正常' }
    ],
    bookNote: '胖瘦和运动习惯，这几条书里没讲，只记你的观察。'
  },
  {
    id: 'pressure',
    title: '轻中重三层按力',
    intro: '同一处脉，依次轻按、中按、重按，各记一次。',
    steps: ['只在手腕寸口练，重按不要久压。', '轻轻搭在皮肤上。', '稍用力按到肌肉。', '再用力按到筋骨。'],
    groups: [
      { name: '轻按', fields: [
        { k: 'strength', label: '摸到的力度', type: 'choice', options: ['摸不到', '弱', '中', '强'] },
        { k: 'feel', label: '感受', type: 'text' }] },
      { name: '中按', fields: [
        { k: 'strength', label: '摸到的力度', type: 'choice', options: ['摸不到', '弱', '中', '强'] },
        { k: 'feel', label: '感受', type: 'text' }] },
      { name: '重按', fields: [
        { k: 'strength', label: '摸到的力度', type: 'choice', options: ['摸不到', '弱', '中', '强'] },
        { k: 'feel', label: '感受', type: 'text' }] }
    ],
    book: [
      { pulse: '浮', part: 'feel', quote: '舉之有餘，按之不足', plain: '轻按很足，重按反而不够' },
      { pulse: '沉', part: 'feel', quote: '重手按至筋骨乃得', plain: '用力按到筋骨才摸得到' },
      { pulse: '濡', part: 'feel', quote: '輕手相得，按之無有', plain: '轻手摸得到，一按就没了' },
      { pulse: '弱', part: 'feel', quote: '按之乃得，舉手無有', plain: '按下去才有，手一抬就没' },
      { pulse: '芤', part: 'feel', quote: '按之中央空，兩邊實', plain: '按下去中间空、两边有' },
      { pulse: '伏', part: 'feel', quote: '重按著骨，指下裁動', plain: '重按到骨头，指下才隐约一动' }
    ],
    bookNote: '以上是书中讲按力轻重的条目，只作对照。'
  }
];
