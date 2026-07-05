import { ALL_KANA, HIRAGANA, KANA_BY_ID, KATAKANA, rowsForScript } from "./kanaData"

describe("kana data", () => {
  it("has the 46 basic hiragana and 46 basic katakana", () => {
    expect(HIRAGANA).toHaveLength(46)
    expect(KATAKANA).toHaveLength(46)
    expect(ALL_KANA).toHaveLength(92)
  })

  it("gives every character a unique id", () => {
    const ids = ALL_KANA.map(k => k.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("indexes every character in KANA_BY_ID", () => {
    expect(Object.keys(KANA_BY_ID)).toHaveLength(ALL_KANA.length)
    expect(KANA_BY_ID["h-a"].char).toBe("あ")
    expect(KANA_BY_ID["k-a"].char).toBe("ア")
  })

  it("carries alternate readings for irregular romaji", () => {
    const shi = HIRAGANA.find(k => k.char === "し")
    expect(shi?.romaji).toBe("shi")
    expect(shi?.alt).toContain("si")
  })
})

describe("rowsForScript", () => {
  it("groups each script into its 11 gojūon rows in order", () => {
    const rows = rowsForScript("hiragana")
    expect(rows).toHaveLength(11)
    expect(rows.map(r => r.group)).toEqual([
      "h-vowels", "h-k", "h-s", "h-t", "h-n",
      "h-h", "h-m", "h-y", "h-r", "h-w", "h-n2",
    ])
  })

  it("keeps every kana of the script, with the right row sizes", () => {
    const rows = rowsForScript("katakana")
    expect(rows.map(r => r.kana.length)).toEqual([5, 5, 5, 5, 5, 5, 5, 3, 5, 2, 1])
    expect(rows.flatMap(r => r.kana)).toHaveLength(46)
    expect(rows[0].kana[0].char).toBe("ア")
  })
})
