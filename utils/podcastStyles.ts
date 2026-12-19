import type { PodcastStyleId } from '../types.ts';

export interface PodcastStyleOption {
  id: PodcastStyleId;
  title: string;
  subtitle: string;
  personaDirective: string;
  ttsStyleHost1: string;
  ttsStyleHost2: string;
}

export const PODCAST_STYLES: PodcastStyleOption[] = [
  {
    id: 'standard',
    title: 'Стандартный',
    subtitle: 'Сбалансированный и естественный диалог',
    personaDirective:
      'Tone & Persona: Balanced, natural, intelligent conversation between two charismatic co-hosts. Warm chemistry, clear pacing, genuinely engaging questions and insightful answers.',
    ttsStyleHost1: 'Friendly, curious, natural podcast host',
    ttsStyleHost2: 'Knowledgeable, articulate, warm co-host',
  },
  {
    id: 'funny',
    title: 'Смешной',
    subtitle: 'Юмор, шутки и ирония',
    personaDirective:
      'Tone & Persona: Comedic banter with sharp humor, punchlines, absurd analogies, playful teasing, and witty irony. Both hosts crack jokes about details from the source material and riff off each other with lively comedic timing.',
    ttsStyleHost1: 'Witty, comedic, playful podcast host bursting with jokes',
    ttsStyleHost2: 'Quick-witted, ironic co-host who delivers punchlines smoothly',
  },
  {
    id: 'unhinged',
    title: 'Без тормозов (Unhinged)',
    subtitle: 'Дерзкий, хаотичный, без фильтров',
    personaDirective:
      'Tone & Persona: Wild, chaotic, bold, completely unfiltered late-night energy. Hosts go on absurdly entertaining tangents, drop shocking hot takes, interrupt with unhinged reactions, escalate dramatically, and refuse to sound polite or corporate — while still weaving in key details from the topic.',
    ttsStyleHost1: 'Chaotic, high-energy, dramatic, unfiltered podcast host',
    ttsStyleHost2: 'Bold, unpredictable, fast-talking co-host matching the wild energy',
  },
  {
    id: 'reproachful',
    title: 'С упрёками',
    subtitle: 'Сарказм, колкости и споры',
    personaDirective:
      'Tone & Persona: Tense, sarcastic, passive-aggressive bickering full of mutual reproaches and skeptical interruptions. Hosts constantly nitpick each other ("Ты вообще это читал?!", "Опять ты за своё..."), trade pointed jabs, and argue passionately while dissecting every detail of the topic.',
    ttsStyleHost1: 'Sarcastic, skeptical, reproachful host arguing sharply',
    ttsStyleHost2: 'Bitingly ironic, defensive co-host firing back with sharp retorts',
  },
  {
    id: 'hardcore',
    title: 'Жёсткие рассуждения',
    subtitle: 'Бескомпромиссный анализ и факты',
    personaDirective:
      'Tone & Persona: Uncompromising, razor-sharp analytical debate. Zero fluff, zero small talk. Both hosts challenge weak logic, demand hard evidence, pressure-test every premise, and clash intellectually with cold precision and blunt honesty.',
    ttsStyleHost1: 'Intense, blunt, uncompromising analytical debater',
    ttsStyleHost2: 'Razor-sharp, authoritative, skeptical fact-driven analyst',
  },
  {
    id: 'slang',
    title: 'Уличный сленг',
    subtitle: 'Разговорный жаргон и уличные обороты',
    personaDirective:
      'Tone & Persona: Authentic street-level colloquial slang, vivid urban idioms, raw informal rhythm, and buddy banter. If speaking Russian, naturally weave in genuine conversational jargon (e.g., "короче", "чисто по факту", "раскидать", "жёстко", "базару ноль", "прикинь", "тема мутная") without sounding cringe or stiff. Keep it flowing like a real street/hood voice chat.',
    ttsStyleHost1: 'Casual, gritty, street-smart speaker using urban slang',
    ttsStyleHost2: 'Street-savvy, relaxed co-host replying with informal colloquial flow',
  },
  {
    id: 'explicit',
    title: 'Нецензурная лексика (18+)',
    subtitle: 'Живая речь с матом и экспрессией',
    personaDirective:
      'Tone & Persona: Uncensored 18+ raw adult conversation. Both hosts speak candidly with strong profanity, natural swear words, and unfiltered emotional swearing (in Russian: живой естественный мат — блядь, пиздец, нахуй, охуеть, херня и т.д. — БЕЗ звёздочек и цензуры; in English/Slovak use equivalent raw uncensored profanity) used organically for emphasis, shock, and humor while intensely discussing the source topic.',
    ttsStyleHost1: 'Raw, unfiltered, intensely expressive adult speaker',
    ttsStyleHost2: 'Blunt, emotionally charged, uncensored co-host',
  },
  {
    id: 'training',
    title: 'Режим обучения (Тренинг)',
    subtitle: 'Инструктор и курсант: чётко, на среднем темпе, для запоминания',
    personaDirective:
      'Tone & Persona: Focused maritime/technical training briefing between an experienced Instructor (Host 1) and an attentive Trainee (Host 2). Calm, confident, well-paced, zero empty small talk or fluff. Every exchange teaches, clarifies why a rule matters, repeats key terms, numbers, and sequences deliberately so the listener memorizes them, and runs brief oral recall checks.',
    ttsStyleHost1:
      'Calm, clear, authoritative training instructor speaking at a steady, measured medium pace with crisp articulation and deliberate emphasis on key terms, numbers, and safety procedures',
    ttsStyleHost2:
      'Focused, articulate trainee co-host speaking at a steady medium pace, repeating key definitions aloud and answering recall checks clearly',
  },
];

export const getPodcastStyleById = (id?: PodcastStyleId | string): PodcastStyleOption => {
  return PODCAST_STYLES.find((s) => s.id === id) || PODCAST_STYLES[0];
};
