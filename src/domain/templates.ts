import type { Question, Template } from './types'

export const BUILTIN_IDS = {
  morning: 'builtin-morning',
  evening: 'builtin-evening',
  gratitude: 'builtin-gratitude',
  work: 'builtin-work',
  free: 'builtin-free',
} as const

const TONE_BY_ID: Record<string, string> = {
  [BUILTIN_IDS.morning]: '#b8894a',
  [BUILTIN_IDS.evening]: '#5d6d8a',
  [BUILTIN_IDS.gratitude]: '#b56958',
  [BUILTIN_IDS.work]: '#2f6a52',
  [BUILTIN_IDS.free]: '#7d7468',
}

const FALLBACK_TONES = ['#b8894a', '#5d6d8a', '#b56958', '#2f6a52', '#7d7468']

function question(id: string, prompt: string, hint: string): Question {
  return { id, prompt, hint }
}

export function builtinTemplates(now: string): Template[] {
  return [
    {
      id: BUILTIN_IDS.morning,
      name: '晨间',
      description: '把一天轻轻对齐',
      builtinKey: BUILTIN_IDS.morning,
      updatedAt: now,
      questions: [
        question('bq-morning-1', '今天最想认真对待的一件事', '不必很大，一件就够。'),
        question('bq-morning-2', '若只能推进三件小事，会是哪些', '写成短句就好。'),
        question('bq-morning-3', '身体和心情现在是什么状态', '累、轻松、发紧，都可以。'),
        question('bq-morning-4', '哪一件可以在上午就轻轻开始', '小到五分钟也算。'),
      ],
    },
    {
      id: BUILTIN_IDS.evening,
      name: '晚间',
      description: '留下今天，然后放下',
      builtinKey: BUILTIN_IDS.evening,
      updatedAt: now,
      questions: [
        question('bq-evening-1', '今天值得留下来的一个片刻', '一个画面就够。'),
        question('bq-evening-2', '有什么想做得更从容一点', '下次可以小一点。'),
        question('bq-evening-3', '谁或什么曾托了你一把', '人也好，一句也好。'),
        question('bq-evening-4', '睡前想放下的事', '写下来，就先放在这里。'),
      ],
    },
    {
      id: BUILTIN_IDS.gratitude,
      name: '感恩',
      description: '看见已经在手里的',
      builtinKey: BUILTIN_IDS.gratitude,
      updatedAt: now,
      questions: [
        question('bq-gratitude-1', '今天想谢谢的人', '可以是很近的人。'),
        question('bq-gratitude-2', '一件很小、却让你舒服的事', '一口热的、一阵风，都算。'),
        question('bq-gratitude-3', '你已拥有、却容易忽略的', '先写眼前的。'),
        question('bq-gratitude-4', '想对今天的自己说的一句话', '短一点也真诚。'),
      ],
    },
    {
      id: BUILTIN_IDS.work,
      name: '工作',
      description: '把案头理清楚',
      builtinKey: BUILTIN_IDS.work,
      updatedAt: now,
      questions: [
        question('bq-work-1', '今天真正往前走了的事', '完成的一小步也算。'),
        question('bq-work-2', '卡住的地方，以及最小的下一步', '下一步要小到能动手。'),
        question('bq-work-3', '哪次交谈让事情更清楚', '没有的话，可以空着。'),
        question('bq-work-4', '收工前还需要交代的', '给明天的自己留一句。'),
      ],
    },
    {
      id: BUILTIN_IDS.free,
      name: '自由书写',
      description: '没有格子的那一页',
      builtinKey: BUILTIN_IDS.free,
      updatedAt: now,
      questions: [
        question('bq-free-1', '此刻想写下来的', '不用分点，顺着写。'),
        question('bq-free-2', '还想多留的一笔', '可写可不写。'),
      ],
    },
  ]
}

export function templateTone(template: Template, index: number): string {
  return TONE_BY_ID[template.id] ?? FALLBACK_TONES[index % FALLBACK_TONES.length] ?? '#7d7468'
}
