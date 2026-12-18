const languageCodes = `
  aa ab ae af ak am an ar as av ay az ba be bg bh bi bm bn bo br bs
  ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi
  fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig
  ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky
  la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne
  ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw
  sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti
  tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu
`
  .trim()
  .split(/\s+/)

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' })
const languageOverrides: Record<string, string> = {
  aa: 'Afar',
  ab: 'Abkhazian',
  ae: 'Avestan',
  av: 'Avaric',
  ba: 'Bashkir',
  bi: 'Bislama',
  bo: 'Tibetan',
  ce: 'Chechen',
  ch: 'Chamorro',
  cr: 'Cree',
  cu: 'Church Slavic',
  cv: 'Chuvash',
  dz: 'Dzongkha',
  ff: 'Fulah',
  fj: 'Fijian',
  gv: 'Manx',
  ho: 'Hiri Motu',
  hz: 'Herero',
  ie: 'Interlingue',
  ii: 'Sichuan Yi',
  ik: 'Inupiaq',
  io: 'Ido',
  iu: 'Inuktitut',
  kg: 'Kongo',
  ki: 'Kikuyu',
  kj: 'Kuanyama',
  kl: 'Kalaallisut',
  kr: 'Kanuri',
  ks: 'Kashmiri',
  kv: 'Komi',
  kw: 'Cornish',
  li: 'Limburgan',
  lu: 'Luba-Katanga',
  mh: 'Marshallese',
  na: 'Nauru',
  nd: 'North Ndebele',
  ng: 'Ndonga',
  nr: 'South Ndebele',
  nv: 'Navajo',
  oj: 'Ojibwa',
  os: 'Ossetian',
  pi: 'Pali',
  rn: 'Rundi',
  sc: 'Sardinian',
  se: 'Northern Sami',
  sg: 'Sango',
  ss: 'Swati',
  tw: 'Twi',
  ty: 'Tahitian',
  ve: 'Venda',
  vo: 'Volapük',
  za: 'Zhuang',
  'en-GB': 'English (United Kingdom)',
  'en-US': 'English (United States)',
  'pt-BR': 'Portuguese (Brazil)',
  'pt-PT': 'Portuguese (Portugal)',
  'zh-Hans': 'Chinese (Simplified)',
  'zh-Hant': 'Chinese (Traditional)',
}

const regionalLanguageOptions = [
  { code: 'en-GB', name: languageOverrides['en-GB'] },
  { code: 'en-US', name: languageOverrides['en-US'] },
  { code: 'pt-BR', name: languageOverrides['pt-BR'] },
  { code: 'pt-PT', name: languageOverrides['pt-PT'] },
  { code: 'zh-Hans', name: languageOverrides['zh-Hans'] },
  { code: 'zh-Hant', name: languageOverrides['zh-Hant'] },
]

export const languages = [
  ...languageCodes.map((code) => ({
    code,
    name: languageOverrides[code] ?? languageNames.of(code) ?? code,
  })),
  ...regionalLanguageOptions,
].sort((left, right) => left.name.localeCompare(right.name))

const languageByCode = new Map(languages.map((language) => [language.code, language.name]))

export function getLanguageName(code: string): string {
  return languageByCode.get(code) ?? code
}
