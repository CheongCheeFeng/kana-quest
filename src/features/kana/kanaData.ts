// Static, ordered table of the standard kana characters.
// The array order defines the learning order: all basic hiragana (by gojūon
// row), then all basic katakana. `pickNewItems` walks this array in order.
//
// Later expansion (dakuten が/ぱ, combos きゃ) simply appends more entries here;
// the SRS engine and UI need no changes.

export type Script = "hiragana" | "katakana"

export type KanaChar = {
  /** Script-scoped id, e.g. "h-a", "k-shi" (both scripts share romaji). */
  id: string
  /** The character itself, e.g. "あ". */
  char: string
  /** Canonical romaji reading, e.g. "a". */
  romaji: string
  /** Accepted alternate spellings (e.g. し → "shi" | "si"). */
  alt?: string[]
  script: Script
  /** Ordered group key used for display/coloring, e.g. "h-vowels", "h-k". */
  group: string
}

// A row of the gojūon: the group suffix plus the five (or fewer) syllables.
// Each syllable is [char, romaji, ...alt].
type Row = [group: string, syllables: [string, string, ...string[]][]]

const HIRAGANA_ROWS: Row[] = [
  [
    "vowels",
    [
      ["あ", "a"],
      ["い", "i"],
      ["う", "u"],
      ["え", "e"],
      ["お", "o"],
    ],
  ],
  [
    "k",
    [
      ["か", "ka"],
      ["き", "ki"],
      ["く", "ku"],
      ["け", "ke"],
      ["こ", "ko"],
    ],
  ],
  [
    "s",
    [
      ["さ", "sa"],
      ["し", "shi", "si"],
      ["す", "su"],
      ["せ", "se"],
      ["そ", "so"],
    ],
  ],
  [
    "t",
    [
      ["た", "ta"],
      ["ち", "chi", "ti"],
      ["つ", "tsu", "tu"],
      ["て", "te"],
      ["と", "to"],
    ],
  ],
  [
    "n",
    [
      ["な", "na"],
      ["に", "ni"],
      ["ぬ", "nu"],
      ["ね", "ne"],
      ["の", "no"],
    ],
  ],
  [
    "h",
    [
      ["は", "ha"],
      ["ひ", "hi"],
      ["ふ", "fu", "hu"],
      ["へ", "he"],
      ["ほ", "ho"],
    ],
  ],
  [
    "m",
    [
      ["ま", "ma"],
      ["み", "mi"],
      ["む", "mu"],
      ["め", "me"],
      ["も", "mo"],
    ],
  ],
  [
    "y",
    [
      ["や", "ya"],
      ["ゆ", "yu"],
      ["よ", "yo"],
    ],
  ],
  [
    "r",
    [
      ["ら", "ra"],
      ["り", "ri"],
      ["る", "ru"],
      ["れ", "re"],
      ["ろ", "ro"],
    ],
  ],
  [
    "w",
    [
      ["わ", "wa"],
      ["を", "wo", "o"],
    ],
  ],
  ["n2", [["ん", "n", "nn"]]],
]

const KATAKANA_ROWS: Row[] = [
  [
    "vowels",
    [
      ["ア", "a"],
      ["イ", "i"],
      ["ウ", "u"],
      ["エ", "e"],
      ["オ", "o"],
    ],
  ],
  [
    "k",
    [
      ["カ", "ka"],
      ["キ", "ki"],
      ["ク", "ku"],
      ["ケ", "ke"],
      ["コ", "ko"],
    ],
  ],
  [
    "s",
    [
      ["サ", "sa"],
      ["シ", "shi", "si"],
      ["ス", "su"],
      ["セ", "se"],
      ["ソ", "so"],
    ],
  ],
  [
    "t",
    [
      ["タ", "ta"],
      ["チ", "chi", "ti"],
      ["ツ", "tsu", "tu"],
      ["テ", "te"],
      ["ト", "to"],
    ],
  ],
  [
    "n",
    [
      ["ナ", "na"],
      ["ニ", "ni"],
      ["ヌ", "nu"],
      ["ネ", "ne"],
      ["ノ", "no"],
    ],
  ],
  [
    "h",
    [
      ["ハ", "ha"],
      ["ヒ", "hi"],
      ["フ", "fu", "hu"],
      ["ヘ", "he"],
      ["ホ", "ho"],
    ],
  ],
  [
    "m",
    [
      ["マ", "ma"],
      ["ミ", "mi"],
      ["ム", "mu"],
      ["メ", "me"],
      ["モ", "mo"],
    ],
  ],
  [
    "y",
    [
      ["ヤ", "ya"],
      ["ユ", "yu"],
      ["ヨ", "yo"],
    ],
  ],
  [
    "r",
    [
      ["ラ", "ra"],
      ["リ", "ri"],
      ["ル", "ru"],
      ["レ", "re"],
      ["ロ", "ro"],
    ],
  ],
  [
    "w",
    [
      ["ワ", "wa"],
      ["ヲ", "wo", "o"],
    ],
  ],
  ["n2", [["ン", "n", "nn"]]],
]

const buildScript = (rows: Row[], script: Script): KanaChar[] => {
  const prefix = script === "hiragana" ? "h" : "k"
  return rows.flatMap(([row, syllables]) =>
    syllables.map(([char, romaji, ...alt]): KanaChar => ({
      id: `${prefix}-${romaji}${row === "n2" ? "-syllabic" : ""}`,
      char,
      romaji,
      ...(alt.length > 0 ? { alt } : {}),
      script,
      group: `${prefix}-${row}`,
    })),
  )
}

export const HIRAGANA: KanaChar[] = buildScript(HIRAGANA_ROWS, "hiragana")
export const KATAKANA: KanaChar[] = buildScript(KATAKANA_ROWS, "katakana")

/** All kana in learning order: hiragana first, then katakana. */
export const ALL_KANA: KanaChar[] = [...HIRAGANA, ...KATAKANA]

/** Fast lookup by id. */
export const KANA_BY_ID: Record<string, KanaChar> = Object.fromEntries(
  ALL_KANA.map(k => [k.id, k]),
)

/** One gojūon row: its group key plus the kana that belong to it. */
export type KanaRow = { group: string; kana: KanaChar[] }

/**
 * The script's kana grouped into rows, in learning order. Rows are derived
 * from the `group` field (which already encodes the row, e.g. "h-k"), so the
 * raw ROWS tables never need to be exported.
 */
export const rowsForScript = (script: Script): KanaRow[] => {
  const chars = script === "hiragana" ? HIRAGANA : KATAKANA
  const rows: KanaRow[] = []
  for (const kana of chars) {
    const last = rows.at(-1)
    if (last && last.group === kana.group) last.kana.push(kana)
    else rows.push({ group: kana.group, kana: [kana] })
  }
  return rows
}
