// cat-glucose-log-viewer の src/shared/cats から写した、ドット絵の猫のデータ
/** ドット絵。1文字が1ドットで、「.」は何も描かない。文字と色の対応は Palette で渡す */

/** 1色ぶんの SVG の path */

export const grid = (text        )       => text.trim().split('\n')

/** 同じ色が横に続く所を1つの四角にまとめ、色ごとの path にする */
export const colorPaths = (rows      , palette         )              => {
  const paths = new Map                ()
  for (const [y, row] of rows.entries()) {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [dots, letter = ''] = run
      const color = palette[letter]
      if (color === undefined) throw new Error(`色のない文字: ${letter}`)
      const rect = `M${run.index} ${y}h${dots.length}v1h-${dots.length}z`
      paths.set(color, (paths.get(color) ?? '') + rect)
    }
  }
  return [...paths].map(([color, d]) => ({ color, d }))
}


// 猫の形。K は輪郭、O は毛、M は口もとと腹、P は耳の中と鼻、C はほお、E と e は目。毛の色は coats.ts で決める。

/** 顔（14×11） */
export const FACE = grid(`
.KK........KK.
KOOK......KOOK
KOPOKKKKKKOPOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOEeOOOOeEOOK
KOOEEOOOOEEOOK
KCCOOOPPOOOCCK
KOOOKMKKMKOOOK
.KOOOKMMKOOOK.
..KKKKKKKKKK..
`)

/** 目を閉じた顔 */
export const BLINK = grid(`
.KK........KK.
KOOK......KOOK
KOPOKKKKKKOPOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOKKOOOOKKOOK
KCCOOOPPOOOCCK
KOOOKMKKMKOOOK
.KOOOKMMKOOOK.
..KKKKKKKKKK..
`)

/** 寝ている顔 */
export const SLEEPING = grid(`
.KK........KK.
KOOK......KOOK
KOPOKKKKKKOPOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOKKKOOOOKKKOK
KCCOOOPPOOOCCK
KOOOKMKKMKOOOK
.KOOOKMMKOOOK.
..KKKKKKKKKK..
`)

/** 笑っている顔 */
export const SMILE = grid(`
.KK........KK.
KOOK......KOOK
KOPOKKKKKKOPOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOKOOOOOOKOOK
KOKOKOOOOKOKOK
KCCOOOPPOOOCCK
KOOOKMKKMKOOOK
.KOOOKMMKOOOK.
..KKKKKKKKKK..
`)

/** 座っている体。顔の10ドット下に置く */
export const BODY = grid(`
..KOOMMMMOOK..
.KOOOMMMMOOOK.
.KOOOMMMMOOOK.
.KOOOMMMMOOOK.
.KOMMKMMKMMOK.
..KKKKKKKKKK..
`)

/** しっぽ（2つを入れ替えて振る） */
export const TAIL_UP = grid(`
.KK.
KOOK
.KOK
KOOK
OOK.
KK..
`)

export const TAIL_DOWN = grid(`
....
..KK
.KOK
KOOK
OOK.
KK..
`)

/** 丸くなった体 */
export const LOAF = grid(`
.....KKKKKKKKK....
...KKOOOOOOOOOKK..
..KOOOOOOOOOOOOOK.
.KOOOOOOOOOOOOOOOK
.KOOOOOOOOOOOOOOOK
.KOOOOOOOOOOOOOOOK
..KKKKKKKKKKKKKKK.
`)

/** 歩いている体と足（足は2つを入れ替える） */
export const WALK = grid(`
.KK..............
KOOK.............
KOOK.............
.KOOK............
.KOOKKKKKKKKKKK..
..KOOOOOOOOOOOOK.
..KOOOOOOOOOOOOK.
..KOOOOOOOOOOOOK.
..KOOOOOOOOOOOOK.
..KOOMMMMMMMOOOK.
`)

export const LEGS_A = grid(`
..KOOKKOOKKOOKOOK.
..KMMK.KMMKKMMKMMK
...KK...KK..KK.KK.
`)

export const LEGS_B = grid(`
...KOOKOOKKOOKOOK.
...KMMKMMK.KMMMMK.
....KK.KK...KKKK..
`)

/** ふちにかけた手 */
export const PAW = grid(`
KOOK
KMMK
.KK.
`)


// 猫のまわりに置く物

export const ITEM_COLORS          = {
  K: '#4a3a33',
  W: '#ffffff',
  w: '#f1e7dc',
  G: '#3f8f6b',
  R: '#f08a94',
  r: '#d9606e',
  B: '#8cc3e0',
  b: '#5b9cc2',
  Y: '#f7cf5e',
  N: '#d7a56c',
  n: '#b98450',
  L: '#e9c290',
  D: '#8d7a70',
  F: '#f7b7c6',
  V: '#b7a3dc',
}

/** 毛糸玉 */
export const YARN = grid(`
..KKKKK......
.KRRrRRK.....
KRrRRrRRK....
KrRRrRRrK....
KRRrRRrRK....
KRrRRrRRKr...
.KrRRrRK..rr.
..KKKKK.....r
`)

/** 魚 */
export const FISH = grid(`
...KKKK...KK
.KKBBBBKKKBK
KBKBBBBbBBbK
KBBBBBbBBBbK
.KKBBBBKKKBK
...KKKK...KK
`)

/** 記録の紙 */
export const PAPER = grid(`
KKKKKKKK..
KWWWWWWKK.
KWWWWWWKKK
KWWGWWWWWK
KWGWGWWGWK
KGWWWGGWGK
KWWWWWWWWK
KWwwwwwwWK
KWWWWWWWWK
KWwwwwWWWK
KWWWWWWWWK
KKKKKKKKKK
`)

/** お茶 */
export const CUP = grid(`
KKKKKKKKK..
KnnnnnnnKK.
KWWWWWWWK.K
KWRWRWWWK.K
KWRRRWWWKK.
KWWRWWWWK..
.KWWWWWK...
..KKKKK....
`)

export const STEAM = grid(`
D..D
.D.D
D..D
`)

/** ハート */
export const HEART = grid(`
R.R
RRR
.R.
`)

/** ？のふきだし */
export const QUESTION = grid(`
.KKKKKKK.
KWVVVVWWK
KWWWWVWWK
KWWWVVWWK
KWWWVWWWK
KWWWWWWWK
KWWWVWWWK
.KKKKKKK.
.KK......
`)

/** 時計 */
export const CLOCK = grid(`
..KKKKK..
.KWWKWWK.
KWWWKWWWK
KWWWKWWWK
KWWWKKKWK
KWWWWWWWK
.KWWWWWK.
..KKKKK..
`)

/** 花 */
export const FLOWER = grid(`
.F.
FYF
.F.
.G.
`)

/** 寝息 */
export const Z = grid(`
VVVV
..V.
.V..
VVVV
`)

export const Z_SMALL = grid(`
VVV
.V.
VVV
`)

/** 足あと */
export const PAWPRINT = grid(`
..D.D..
D.D.D.D
D.....D
..DDD..
.DDDDD.
.DD.DD.
`)



/** 毛の色と模様。face は、顔の行ごとに毛の上へ重ねる模様 */

const BASE          = {
  K: '#4a3a33',
  P: '#f59aa5',
  C: '#f9bcc0',
  E: '#33272a',
  e: '#6b5750',
}

/** 猫の毛色。ページごとの猫は README の表と同じ（navItems.ts） */
export const COATS = {
  /** 茶トラ */
  chatora: {
    colors: { O: '#f4a64b', S: '#d97f27', M: '#fff4e2' },
    face: { 3: '.....SOSOS....', 4: '.....SOSO.....' },
  },
  /** 黒 */
  kuro: {
    colors: { O: '#4b4854', S: '#4b4854', M: '#5b5866', K: '#26232c', E: '#f6cf57', e: '#fff3c4' },
    face: {},
  },
  /** 白 */
  shiro: {
    colors: { O: '#ffffff', S: '#ffffff', M: '#ffffff' },
    face: {},
  },
  /** 三毛 */
  mike: {
    colors: { O: '#ffffff', S: '#f0a04a', T: '#54474a', M: '#ffffff' },
    face: { 1: '.SS........TT.', 2: '.SPS......TPT.', 3: '.SSSS....TTTT.', 4: '.SSSS.....TTT.', 5: '.SS........TT.' },
  },
  /** ハチワレ */
  hachiware: {
    colors: { O: '#55525f', S: '#ffffff', M: '#ffffff', E: '#1f1c24', K: '#2e2b35' },
    face: {
      4: '......SS......',
      5: '.....SSSS.....',
      6: '.....SSSS.....',
      7: '....SS..SS....',
      8: '..SSS....SSS..',
      9: '..SSS....SSS..',
    },
  },
  /** サバ */
  saba: {
    colors: { O: '#b9bfc6', S: '#838b96', M: '#ffffff' },
    face: { 3: '.....SOSOS....', 4: '.....SOSO.....' },
  },
  /** シャム */
  siam: {
    colors: { O: '#f7ead6', S: '#8a6a58', M: '#8a6a58', E: '#4a90c9', e: '#2f6f9e' },
    face: {
      1: '.SS........SS.',
      2: '.SPS......SPS.',
      5: '......SS......',
      6: '.....SSSS.....',
      7: '....SS..SS....',
      8: '....S....S....',
      9: '.....S..S.....',
    },
  },
  /** クリーム */
  cream: {
    colors: { O: '#f8dcae', S: '#e9bd7d', M: '#fffaf0' },
    face: { 3: '.....SOSOS....', 4: '.....SOSO.....' },
  },
}

export const coatColors = (cat         )          => ({ ...BASE, ...COATS[cat].colors })

/** 模様を重ねられる文字（毛・ほお・口もと）。輪郭と目と鼻には重ねない */
const FUR = new Set(['O', 'C', 'M'])

/** 顔に毛の模様を重ねる */
export const withMarkings = (face      , cat         )       => {
  const markings               = COATS[cat].face
  return face.map((row, y) =>
    [...row]
      .map((letter, x) => {
        const mark = markings[y]?.[x] ?? '.'
        return mark !== '.' && FUR.has(letter) ? mark : letter
      })
      .join(''),
  )
}

