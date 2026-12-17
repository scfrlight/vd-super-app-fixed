export type StudioPaletteId =
  | 'amber-noir'
  | 'aurora-studio'
  | 'botanical-velvet'
  | 'sunset-editorial';

export interface StudioPaletteMeta {
  id: StudioPaletteId;
  nameEn: string;
  nameRu: string;
  subtitleEn: string;
  subtitleRu: string;
  swatches: [string, string, string];
  basePreview: string;
}

export const STUDIO_PALETTES: StudioPaletteMeta[] = [
  {
    id: 'amber-noir',
    nameEn: 'Amber Noir',
    nameRu: 'Тёплый графит',
    subtitleEn: 'Volcanic dark · Warm amber & jade',
    subtitleRu: 'Вулканический графит · Янтарь и нефрит',
    swatches: ['#F2A93B', '#F26B5B', '#2FBF8F'],
    basePreview: '#121110',
  },
  {
    id: 'aurora-studio',
    nameEn: 'Nordic Aurora',
    nameRu: 'Северное сияние',
    subtitleEn: 'Midnight slate · Teal & glacier blue',
    subtitleRu: 'Полярный сланец · Бирюза и ледяной синий',
    swatches: ['#2DD4BF', '#38BDF8', '#FB7185'],
    basePreview: '#0C1118',
  },
  {
    id: 'botanical-velvet',
    nameEn: 'Velvet Forest',
    nameRu: 'Бархатный изумруд',
    subtitleEn: 'Deep moss · Sunlit gold & jade',
    subtitleRu: 'Глубокий мох · Золото и изумруд',
    swatches: ['#34D399', '#EAB308', '#F47264'],
    basePreview: '#0D1310',
  },
  {
    id: 'sunset-editorial',
    nameEn: 'Crimson Editorial',
    nameRu: 'Закатная студия',
    subtitleEn: 'Plum espresso · Saffron & rose',
    subtitleRu: 'Сливовый эспрессо · Шафран и роза',
    swatches: ['#FB923C', '#EC4899', '#38BDF8'],
    basePreview: '#140E13',
  },
];

export const PALETTE_STORAGE_KEY = 'vd_studio_palette';

export function getSavedPalette(): StudioPaletteId {
  try {
    const val = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (
      val === 'amber-noir' ||
      val === 'aurora-studio' ||
      val === 'botanical-velvet' ||
      val === 'sunset-editorial'
    ) {
      return val;
    }
  } catch {
    // ignore storage failures
  }
  return 'amber-noir';
}
