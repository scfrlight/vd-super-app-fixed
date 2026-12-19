import type { PodcastFidelityId } from '../types.ts';

export interface PodcastFidelityOption {
  id: PodcastFidelityId;
  title: string;
  subtitle: string;
  tooltip: string;
  fidelityDirective: string;
}

export const PODCAST_FIDELITY_OPTIONS: PodcastFidelityOption[] = [
  {
    id: 'exact',
    title: 'Точно по тексту',
    subtitle: 'Все детали и факты из источника, живая подача',
    tooltip: 'Каждый факт и деталь источника излагаются по порядку без выдумок, но живой разговорной речью',
    fidelityDirective:
      'FIDELITY LEVEL — STRICT / EXACT ("Точно по тексту"): Every single fact, entity, visual detail, and point from the source section MUST be covered accurately in its original order. Do NOT invent new facts, backstories, or external trivia. Rephrase everything into lively, natural conversational speech with reactions, questions, and transitions rather than dry reading.',
  },
  {
    id: 'close',
    title: 'Близко к тексту',
    subtitle: 'Опора на текст + лёгкие реакции и шутки',
    tooltip: 'Сохраняются ключевые пункты и большинство деталей с короткими реакциями и отступлениями (1–2 фразы)',
    fidelityDirective:
      'FIDELITY LEVEL — CLOSE ("Близко к тексту"): Cover all key points and most details from the source section accurately. Hosts may add short emotional reactions, quick jokes, or brief asides (strictly 1–2 sentences max per aside) before smoothly returning straight to the next point in the source.',
  },
  {
    id: 'balanced',
    title: 'Сбалансированно',
    subtitle: 'Текст как основа, свободные отступления и рассуждения',
    tooltip: 'Ключевые факты опираются на источник, при этом допускаются развёрнутые рассуждения, сравнения и личные мнения',
    fidelityDirective:
      'FIDELITY LEVEL — BALANCED ("Сбалансированно"): Keep key facts and takeaways anchored accurately to the source text, while allowing natural longer tangents, personal opinions, vivid comparisons, and engaging reasoning around the details. Clearly frame opinions/jokes as commentary rather than source facts.',
  },
  {
    id: 'free',
    title: 'Свободная импровизация',
    subtitle: 'Текст как трамплин: ассоциации, шутки, уходы в сторону',
    tooltip: 'Источник выступает отправной точкой для свободных споров, ярких ассоциаций, шуток и импровизации',
    fidelityDirective:
      'FIDELITY LEVEL — FREE IMPROVISATION ("Свободная импровизация"): Use the source text as a creative springboard! Riff freely, debate, crack jokes, share wild associations and hypothetical scenarios while still touching on the main subjects of the source. Clearly frame any invented tangent or exaggeration as a joke or personal take rather than a fact from the source.',
  },
  {
    id: 'training',
    title: 'Режим обучения',
    subtitle: 'Строго по тексту: разбор, повторение и закрепление',
    tooltip: 'Инструктор и курсант разбирают материал строго по тексту без воды, проговаривают ключевые термины и цифры по несколько раз и проверяют запоминание',
    fidelityDirective:
      'FIDELITY LEVEL — TRAINING & MEMORIZATION MODE ("Режим обучения"): Stick 100% strictly to the source facts, rules, numbers, terms, and procedures—ZERO invented facts, ZERO empty chit-chat, ZERO off-topic tangents. Act as Instructor + Trainee walking methodically through the material so the listener memorizes every critical point: (1) explain each rule/concept clearly, (2) verbally repeat exact terms, numbers, limits, and checklists 2–3 times across turns ("Повторим ещё раз...", "Зафиксируем..."), (3) conduct brief oral recall check-ins where the Instructor asks a quick question from the text and the Trainee answers concisely, and (4) close with a structured final recap of the main rules.',
  },
];

export const getPodcastFidelityById = (id?: PodcastFidelityId | string): PodcastFidelityOption => {
  return PODCAST_FIDELITY_OPTIONS.find((f) => f.id === id) || PODCAST_FIDELITY_OPTIONS[2]; // default: balanced
};
