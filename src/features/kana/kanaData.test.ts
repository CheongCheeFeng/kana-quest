import { ALL_KANA, HIRAGANA, KANA_BY_ID, KATAKANA } from "./kanaData"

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
