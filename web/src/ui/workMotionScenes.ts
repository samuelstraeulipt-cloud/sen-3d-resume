// Moving process graphics for the four project cards (Works section).
// Every scene is a pure function of time: draw(stage, t, live) places all parts for second t,
// so a scene can be paused, looped or shown as one finished frame. `live` fades 1 → 0 at the
// end of a loop to clear the stage. Keys match the section ids in data/works.ts.
// Coordinates: 1360 × 530, three steps starting at x = 20, 470 and 944.

type SvgPart = SVGGraphicsElement
export interface Stage {
  (key: string, x: number, y: number, scale: number, opacity: number): void // place a part
  el: Record<string, SvgPart>
  op: (key: string, opacity: number) => void
  txt: (key: string, text: string) => void
  w: (key: string, width: number) => void
  len: (key: string, progress: number, opacity: number) => void // draw a line from 0 to 1
}
export interface Scene {
  duration: number // seconds per loop
  camera: [time: number, step: number][] // phones: which of the three steps is in view from when
  svg: () => string
  draw: (s: Stage, t: number, live: number) => void
}

// cl clamp · ez ease · P eased progress a→b · pop overshoot-in · L lerp · bump up-and-back
const cl = (x: number) => Math.max(0, Math.min(1, x)),
  ez = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const P = (t: number, a: number, b: number) => ez(cl((t - a) / (b - a))) // eased 0→1 between a and b
const pop = (t: number, a: number) => {
  const x = cl((t - a) / 0.45)
  return x ? 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2) : 0
}
const L = (a: number, b: number, p: number) => a + (b - a) * p,
  bump = (t: number, a: number, d = 0.7) => Math.sin(Math.PI * cl((t - a) / d))
const R = (x: number, y: number, w: number, h: number, r: number, c: string, k = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}" ${k && `data-k="${k}"`}/>`
const T = (x: number, y: number, s: string, c: string, k = '') =>
  `<text x="${x}" y="${y}" class="${c}" ${k && `data-k="${k}"`}>${s}</text>`
const G = (k: string, s: string) => `<g data-k="${k}">${s}</g>`
const D = (d: string, c: string, k = '') =>
  `<path d="${d}" class="${c}" ${k && `data-k="${k}" pathLength="1" stroke-dasharray="1 1"`}/>`
const head = (x: number, n: string, s: string) => `<text x="${x}" y="24" class="h"><tspan>${n}</tspan>&#160; ${s}</text>`
const cap = (x: number, a: string, b: string) => T(x, 478, a, 't') + T(x, 512, b, 's')
const arrow = (x1: number, x2: number, y: number, k: string) =>
  D(`M${x1} ${y}H${x2 - 12}`, 'w') +
  `<path d="M${x2 - 14} ${y - 9}l16 9l-16 9z" class="f"/><circle r="7" class="f" data-k="${k}"/>`
const run = (s: Stage, k: string, x1: number, x2: number, y: number, t: number, a: number, d = 0.7) => {
  const p = cl((t - a) / d)
  s(k, L(x1, x2, p), y, 1, p > 0 && p < 1 ? 1 : 0)
}

const SOURCES = ['Papers', 'Articles', 'Books', 'Lectures', 'Podcasts', 'My notes']
const sourceX = (i: number) => (i % 2 ? 318 : 112)
const sourceY = (i: number) => 106 + (i >> 1) * 114 + (i % 2 ? 22 : 0)
const NODES: { x: number; y: number; px: number; py: number; r: number }[] = []
;(
  [
    [1062, 172],
    [1238, 172],
    [1062, 296],
    [1238, 296],
  ] as [number, number][]
).forEach(([x, y], h) => {
  NODES.push({ x, y, px: 1150, py: 234, r: 12 })
  const sx = h % 2 ? 1 : -1,
    sy = h > 1 ? 1 : -1
  ;[
    [50, -sy * -10 + 0],
    [44, -sy * 34],
    [4, -sy * 40],
    [-40, sy * 2],
    [52, -sy * 14 - sy * 8],
  ]
    .slice(0, 4)
    .forEach(([a, b]) => NODES.push({ x: x + sx * a, y: y + b, px: x, py: y, r: 6 }))
})

export const SCENES: Record<string, Scene> = {
  // ---------- 1. TeamHub ----------
  teamhub: {
    duration: 11.5,
    camera: [
      [0, 0],
      [2.6, 1],
      [6.1, 2],
    ],
    svg: () => {
      let cells = ''
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 7; c++) {
          const x = 42 + c * 48,
            y = 140 + r * 47
          cells +=
            R(x, y, 42, 40, 7, 'q" opacity=".45') +
            ((r * 3 + c * 5) % 4 == 1 && !(r == 2 && c == 1)
              ? R(x + 7, y + 15, 28, 10, 5, 'w" style="fill:#8b9499;stroke:none')
              : '')
        }
      const chip = (k: string) => G(k, R(-66, -22, 132, 44, 22, 'f') + T(0, 7, 'Tue 18:00', 'k c'))
      const who = (k: string, n: string, s: string) =>
        G(k, `<circle r="19" cx="19" class="q"/>` + T(19, 7, n, 'm c') + T(50, 7, s, 'm'))
      let days = ''
      'MTWTFSS'.split('').forEach((d, i) => {
        const x = 966 + i * 51
        days +=
          T(x + 21, 336, d, 'n c') +
          R(x, 348, 42, 46, 8, 'q" opacity=".45') +
          (i != 1 ? R(x + 7, 366, 28, 10, 5, 'w" style="fill:#8b9499;stroke:none') : '')
      })
      return (
        head(20, '01', "CAN'T MAKE IT") +
        head(470, '02', 'IT GOES OUT') +
        head(944, '03', 'ADMIN CONFIRMS') +
        R(20, 62, 382, 342, 20, 'card') +
        T(42, 108, 'My month', 'm') +
        cells +
        G('cell', R(-21, -20, 42, 40, 7, 'f') + D('M-8 -8L8 8M8 -8L-8 8', 'a" style="stroke:#10161d')) +
        R(460, 62, 440, 342, 28, 'pan') +
        T(488, 106, 'Open classes', 'm') +
        T(488, 268, 'Tell the team', 'm') +
        R(488, 122, 132, 44, 22, 'w" stroke-dasharray="4 9" opacity=".6') +
        who('w1', 'A', 'Want it') +
        who('w2', 'B', 'If needed') +
        G(
          'msg',
          R(0, 0, 384, 94, 18, 'card" style="stroke:none;fill:#34463f') + T(20, 39, '', 'm', 'l1') + T(20, 71, '', 'm', 'l2'),
        ) +
        D('M822 350l8 8l15 -17M834 356l2 2l15 -17', 'a', 'tick') +
        R(944, 62, 396, 236, 20, 'card') +
        T(966, 106, 'Admin dashboard', 'm') +
        G('row', `<circle r="19" cx="985" cy="205" class="q"/>` + T(985, 212, 'A', 'm c') + T(1016, 212, 'wants it', 'm')) +
        G('btn', R(-68, -24, 136, 48, 24, 'f') + T(0, 7, 'Confirm', 'k c')) +
        G('ok', `<circle r="40" class="f"/>` + D('M-17 1L-5 13L18 -12', 'a" style="stroke:#10161d;stroke-width:7')) +
        `<circle r="40" class="a" data-k="ring"/>` +
        T(966, 274, '', 'm g', 'state') +
        days +
        G('fill', R(-21, -23, 42, 46, 8, 'f') + D('M-9 1L-3 7L9 -7', 'a" style="stroke:#10161d')) +
        chip('c1') +
        chip('c2') +
        G('cur', '<path d="M0 0L0 27L7 21L12 32L17 30L12 19L21 18Z" fill="#fff" stroke="#10161d" stroke-width="2"/>') +
        cap(20, 'Tick a session', 'one step, no messages') +
        cap(470, 'Open classes + team text', '“Want it” or “If needed”') +
        cap(944, 'Covered', 'marked on the schedule')
      )
    },
    draw(s, t, o) {
      const cx = 111,
        cy = 254
      const c = P(t, 0.3, 1.3),
        c2 = P(t, 7, 7.7),
        on2 = t > 6.6
      s(
        'cur',
        on2 ? L(1330, 1256, c2) : L(330, cx, c),
        on2 ? L(330, 214, c2) : L(385, cy, c),
        1 - 0.18 * (bump(t, 1.3, 0.3) + bump(t, 7.8, 0.3)),
        on2 ? P(t, 6.7, 7) * (1 - P(t, 8.1, 8.5)) : 1 - P(t, 2, 2.4),
      )
      s('cell', cx, cy, pop(t, 1.45), o)
      const m = P(t, 2, 3.3)
      const fly = P(t, 5.8, 6.9)
      s(
        'c1',
        fly ? L(554, 1032, fly) : L(cx, 554, m),
        fly ? 144 : L(cy, 144, m) - 40 * Math.sin(Math.PI * m),
        (0.4 + 0.6 * P(t, 1.9, 2.2)) * (1 + 0.06 * bump(t, 3.2)),
        t < 1.9 ? 0 : o,
      )
      s(
        'c2',
        L(cx, 640, m),
        L(cy, 300, m) + 30 * Math.sin(Math.PI * m),
        L(1, 0.6, P(t, 2.8, 3.3)),
        t < 1.9 ? 0 : 1 - P(t, 3, 3.35),
      )
      s('w1', 488, 204, pop(t, 4), o)
      s('w2', 680, 204, pop(t, 4.6), o)
      s('msg', 488, 288, pop(t, 3.2), o)
      const a = 'Tue 18:00 needs cover.',
        b = 'Who can take it?',
        n = Math.floor(cl((t - 3.5) / 1.7) * (a.length + b.length))
      s.txt('l1', a.slice(0, n))
      s.txt('l2', b.slice(0, Math.max(0, n - a.length)))
      s.len('tick', P(t, 5.3, 5.7), o)
      s('row', 0, 0, 1, P(t, 6.6, 7) * o)
      const done = P(t, 7.95, 8.15)
      s('btn', 1250, 206, pop(t, 6.7) * (1 - 0.1 * bump(t, 7.8, 0.3)), (1 - done) * o)
      s('ok', 1262, 200, pop(t, 8.05), o)
      s('ring', 1262, 200, 1 + 1.1 * P(t, 8.1, 9), t > 8.1 ? (1 - P(t, 8.1, 9)) * 0.8 : 0)
      s.txt('state', t > 8.1 ? 'Covered' : t > 6.9 ? 'Waiting for you' : '')
      s.op('state', o)
      s('fill', 1038, 371, pop(t, 8.6), o)
    },
  },

  // ---------- 2. Admin assistant ----------
  'admin-assistant': {
    duration: 12.5,
    camera: [
      [0, 0],
      [2.7, 1],
      [8.1, 2],
    ],
    svg: () => {
      const doc = (k: string, s: string) =>
        G(k, R(-125, -29, 250, 58, 12, 'card') + D('M-104 -10h20M-104 0h20M-104 10h12', 'w') + T(-66, 7, s, 'm'))
      const names = ['Client roster', 'Invoice template', 'Setup wizard']
      let gh = '',
        rows = '',
        wk = ''
      names.forEach((n, i) => (gh += R(85, 64 + i * 72, 250, 58, 12, 'w" stroke-dasharray="4 9" opacity=".5')))
      for (let r = 0; r < 3; r++) rows += R(112, 326 + r * 24, 196, 13, 4, 'q') + R(112, 326 + r * 24, 196, 13, 4, 'f', 'r' + r)
      ;[130, 246].forEach((y) => {
        for (let i = 0; i < 7; i++) wk += R(488 + i * 56, y, 48, 72, 8, 'q" opacity=".35')
      })
      const blk = (k: string, c = 'f') => G(k, R(-19, -12, 38, 24, 6, c))
      const out = (y: number, k: string, s: string) =>
        `<circle cx="966" cy="${y}" r="15" class="w"/>` +
        G(k, `<circle r="17" class="f"/>` + D('M-7 1L-2 6L8 -5', 'a" style="stroke:#10161d')) +
        T(996, y + 8, s, 'm')
      return (
        head(20, '01', 'SET UP ONCE') +
        head(470, '02', 'EVERY WEEK') +
        head(944, '03', 'WHAT YOU GET') +
        gh +
        R(85, 300, 250, 104, 14, 'card') +
        rows +
        names.map((n, i) => doc('d' + i, n)).join('') +
        arrow(350, 452, 352, 'go') +
        R(460, 62, 440, 342, 28, 'pan') +
        T(488, 112, 'Last week', 'm') +
        T(872, 112, '', 'n" text-anchor="end', 'lw') +
        T(488, 234, 'Next week', 'm') +
        wk +
        [0, 1, 2, 3].map((i) => blk('a' + i, 'w" style="fill:#8b9499;stroke:none')).join('') +
        blk('add') +
        D('M-14 -9L14 9M14 -9L-14 9', 'a', 'x') +
        [0, 1, 2, 3, 4, 5, 6].map((i) => blk('b' + i)).join('') +
        G('scan', R(-2, -8, 4, 88, 2, 'f') + R(-34, -8, 32, 88, 0, 'f" opacity=".16')) +
        T(488, 366, 'Package', 'm') +
        R(590, 352, 196, 16, 8, 'q') +
        R(590, 352, 196, 16, 8, 'f', 'pk') +
        T(872, 367, '', 'm g" text-anchor="end', 'due') +
        out(84, 'o0', 'Calendar in sync') +
        out(130, 'o1', 'Next week’s sessions') +
        out(176, 'o2', 'Invoice PDF + email') +
        G(
          'mail',
          R(-105, -62, 210, 134, 12, 'card') +
            '<clipPath id="wm-envelope"><rect x="-105" y="-200" width="210" height="268"/></clipPath><g clip-path="url(#wm-envelope)">' +
            G(
              'inv',
              R(-78, -130, 156, 150, 8, 'f" style="fill:#f4f1ea') +
                T(-60, -98, 'Invoice', 'k') +
                D('M-60 -78h110M-60 -62h110M-60 -46h70', 'w" style="stroke:#9aa3a0'),
            ) +
            '</g>' +
            `<path d="M-105 -50L0 26L105 -50V60a12 12 0 0 1-12 12H-93a12 12 0 0 1-12-12z" fill="#2c3b38" stroke="#9fbfa0" stroke-width="3" stroke-linejoin="round"/>`,
        ) +
        G('trail', D('M-150 -14h-60M-140 14h-90M-150 42h-50', 'a')) +
        cap(20, 'Your workbook', 'built once, kept up to date') +
        cap(470, 'Week Planner', 'back-check, program, bill') +
        cap(944, 'Invoice PDF + email', 'when a package is due')
      )
    },
    draw(s, t, o) {
      for (let i = 0; i < 3; i++) {
        const a = 0.4 + i * 0.6,
          p = P(t, a, a + 0.8),
          back = P(t, 12, 12.5)
        s('d' + i, 210, L(93 + i * 72, 340, p * (1 - back)), 1 - 0.6 * p * (1 - back), back || 1 - P(t, a + 0.55, a + 0.85))
        s.w('r' + i, 196 * P(t, a + 0.7, a + 1.1) * o)
      }
      run(s, 'go', 350, 440, 352, t, 2.5)
      const y = 166,
        X = (i: number) => 512 + i * 56,
        sx = P(t, 3.1, 5)
      s('scan', L(488, 876, sx), 130, 1, t > 3 && t < 5.1 ? 1 : 0)
      s('a0', X(0), y, 1, 1)
      s('a1', X(2), y, 1, 1 - 0.7 * P(t, 3.9, 4.2) * o)
      s('a2', L(X(4), X(5), P(t, 4.4, 4.8) * o), y, 1, 1)
      s('a3', X(3), y, 1, 1)
      s('add', X(1), y, pop(t, 3.6), o)
      s('x', X(2), y, 1, o)
      s.len('x', P(t, 3.9, 4.2), o)
      s.txt('lw', t > 5 && o > 0.5 ? 'checked' : t > 3 ? 'checking…' : '')
      ;[
        [0, -14],
        [1, 14],
        [2, -14],
        [3, 14],
        [3, -14],
        [4, 14],
        [5, -14],
      ].forEach(([d, q], i) => {
        const a = 5.2 + i * 0.2,
          p = P(t, a, a + 0.5)
        s('b' + i, X(d), L(200, 282 + q, p), 1, cl(p * 3) * o)
      })
      s.w('pk', L(150, 196, P(t, 7, 7.7) * o))
      s.txt('due', t > 7.7 && o > 0.5 ? 'due' : '')
      s('o0', 966, 84, pop(t, 5.1), o)
      s('o1', 966, 130, pop(t, 6.9), o)
      s('o2', 966, 176, pop(t, 9.6), o)
      const out = P(t, 10, 11.1),
        m = pop(t, 8.1)
      s('mail', L(1140, 1540, out), L(334, 250, out), m * (1 - 0.25 * out), o)
      s('inv', 0, L(10, 118, P(t, 8.9, 9.6)), 1, 1 - P(t, 9.5, 9.65))
      s('trail', L(1140, 1500, out), L(334, 255, out), 1, bump(t, 10, 1.1))
    },
  },

  // ---------- 3. Training plan ----------
  'training-plan': {
    duration: 11.5,
    camera: [
      [0, 0],
      [2.7, 1],
      [6.6, 2],
    ],
    svg: () => {
      const row = (y: number, l: string, opts: string[], k: string, sel: number) => {
        let x = 20,
          s = T(20, y, l, 'm')
        opts.forEach((o, i) => {
          const w = o.length * 11 + 34
          s +=
            R(x, y + 16, w, 44, 22, 'card') +
            (i == sel ? R(x, y + 16, w, 44, 22, 'f', k) : '') +
            T(x + w / 2, y + 45, o, 'm c', i == sel ? k + 't' : '')
          x += w + 10
        })
        return s
      }
      let br = ''
      ;[3, 4, 5, 6].forEach((n, w) => {
        for (let i = 0; i < n; i++)
          br += G(
            `p${w}${i}`,
            `<rect x="-36" y="-14" width="72" height="28" rx="8" fill="${['#5d7566', '#738f7b', '#89a78d', '#9fbfa0'][w]}"/>`,
          )
        br += T(536 + w * 96, 390, 'W' + (w + 1), 'm c')
      })
      let rows = ''
      for (let i = 0; i < 5; i++)
        rows +=
          D(`M-104 ${62 + i * 34}h${[74, 58, 80, 66, 72][i]}`, 'w" style="stroke:#8b938f;stroke-width:6') +
          [0, 1, 2]
            .map(
              (j) =>
                `<rect x="${8 + j * 34}" y="${49 + i * 34}" width="26" height="24" rx="4" fill="none" stroke="#6d7773" stroke-width="2"/>` +
                (i < 2 ? D(`M${13 + j * 34} ${61 + i * 34}l5 6l9 -12`, 'a" style="stroke:#3f7350', `v${i}${j}`) : ''),
            )
            .join('')
      return (
        head(20, '01', 'IT ASKS YOU') +
        head(470, '02', 'IT BUILDS') +
        head(944, '03', 'WHAT YOU GET') +
        row(84, 'Days a week', ['2', '3', '4', '5'], 'q0', 2) +
        row(200, 'Experience', ['New', 'Some', 'Advanced'], 'q1', 1) +
        row(316, 'Format', ['Print', 'Phone'], 'q2', 0) +
        arrow(350, 452, 232, 'go') +
        R(460, 62, 440, 342, 28, 'pan') +
        T(488, 106, 'Week by week, a bit harder', 'm') +
        br +
        D('M536 278L632 246L728 214L824 182', 'a" style="stroke:#f4f1ea', 'up') +
        arrow(906, 980, 232, 'go2') +
        `<clipPath id="wm-printer"><rect x="960" y="108" width="380" height="296"/></clipPath>` +
        `<g clip-path="url(#wm-printer)">` +
        G('pg', R(-122, 0, 244, 250, 6, 'f" style="fill:#f4f1ea') + T(-104, 36, '4-week cycle', 'k') + rows) +
        '</g>' +
        R(996, 66, 300, 48, 14, 'card" style="fill:#2b353d') +
        R(1020, 102, 252, 6, 3, 'f" style="fill:#0c1016') +
        `<circle cx="1268" cy="86" r="6" class="f" data-k="led"/>` +
        cap(20, 'A few questions', 'split, level, print or phone') +
        cap(470, 'Training Plan skill', 'progression built in') +
        cap(944, 'Print-ready PDF', 'blank boxes for sets, reps')
      )
    },
    draw(s, t, o) {
      ;[0.5, 1.2, 1.9].forEach((a, i) => {
        s.op('q' + i, P(t, a, a + 0.25) * o)
        s.el['q' + i + 't'].style.fill = t > a + 0.1 && o > 0.5 ? '#10161d' : ''
      })
      run(s, 'go', 350, 440, 232, t, 2.4)
      let n = 0
      ;[3, 4, 5, 6].forEach((c, w) => {
        for (let i = 0; i < c; i++) {
          const a = 2.9 + n++ * 0.15,
            p = cl((t - a) / 0.35),
            b = p * p
          s(`p${w}${i}`, 536 + w * 96, L(120, 350 - i * 32, b) - 5 * bump(t, a + 0.35, 0.2), 1, cl(p * 4) * o)
        }
      })
      s.len('up', P(t, 5.8, 6.4), o)
      run(s, 'go2', 906, 968, 232, t, 6.2, 0.6)
      const steps = cl((t - 6.8) / 2),
        q = (Math.floor(steps * 6) + ez((steps * 6) % 1)) / 6
      s('pg', 1146, L(-150, 130, Math.min(1, q)), 1, o)
      s('led', 0, 0, 1, t > 6.6 && t < 8.8 ? 0.35 + 0.65 * Math.abs(Math.sin(t * 9)) : 1)
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          const a = 9.1 + (i * 3 + j) * 0.2
          s.len(`v${i}${j}`, P(t, a, a + 0.2), 1)
        }
    },
  },

  // ---------- 4. Second brain ----------
  'second-brain': {
    duration: 13,
    camera: [
      [0, 0],
      [2.6, 1],
      [4.6, 2],
      [7.2, 0],
      [9.2, 2],
    ],
    svg: () => {
      let g = '',
        e = ''
      NODES.forEach((n, i) => {
        e += D(`M${n.px} ${n.py}L${n.x} ${n.y}`, 'w" style="stroke-width:2.5', `e${i}`)
        g += G('n' + i, `<circle r="${n.r}" ${n.r > 9 ? 'class="f"' : 'fill="#f4f1ea"'}/>`)
      })
      return (
        head(20, '01', 'SOURCES I TRUST') +
        head(470, '02', 'THE AGENT') +
        head(944, '03', 'MY VAULT') +
        SOURCES.map((n, i) => R(sourceX(i) - 85, sourceY(i) - 38, 170, 76, 12, 'w" stroke-dasharray="4 9" opacity=".4')).join(
          '',
        ) +
        SOURCES.map((n, i) =>
          G(
            's' + i,
            R(-85, -38, 170, 76, 12, 'card') + R(-69, -22, 14, 14, 4, 'f') + T(-46, -9, n, 'm') + D('M-68 8h120M-68 22h84', 'w'),
          ),
        ).join('') +
        D('M1010 96C960 40 780 34 716 72', 'w" stroke-dasharray="5 10') +
        '<path d="M708 76l19 -3l-9 -13z" fill="#7d868c"/>' +
        R(466, 84, 400, 300, 20, 'card" style="stroke:#c9ccc8;fill:#10161e') +
        [0, 1, 2].map((i) => `<circle cx="${494 + i * 22}" cy="112" r="7" class="q"/>`).join('') +
        T(842, 119, 'claude code', 'n" text-anchor="end') +
        ['read', 'summarise', 'tag', 'link']
          .map(
            (c, i) =>
              R(482, 144 + i * 56, 368, 46, 10, 'f', 'hl' + i) +
              T(502, 175 + i * 56, '› ' + c, 't" style="font-weight:500') +
              `<circle cx="824" cy="${167 + i * 56}" r="9" class="q"/><circle cx="824" cy="${167 + i * 56}" r="9" class="f" data-k="dt${i}"/>`,
          )
          .join('') +
        arrow(874, 940, 234, 'go') +
        `<path d="M1020 58H1280L1342 234L1280 410H1020L958 234Z" class="a" style="fill:#1c2629" data-k="hex"/>` +
        e +
        (
          [
            ['Coaching', 1062, 134],
            ['AI + Automation', 1224, 134],
            ['Finance', 1062, 352],
            ['Studies', 1238, 352],
          ] as [string, number, number][]
        )
          .map((a) => T(a[1], a[2], a[0], 'n c" style="fill:#f4f1ea;font-weight:600'))
          .join('') +
        ['M1018 206Q1150 150 1282 206', 'M1012 306Q1150 344 1288 306', 'M1284 206Q1322 234 1284 262']
          .map((d, i) => `<path d="${d}" class="a" pathLength="1" stroke-dasharray="1 1" data-k="x${i}"/>`)
          .join('') +
        g +
        `<circle cx="0" cy="0" r="26" class="a" data-k="halo"/>` +
        G('core', `<circle r="24" fill="#10161e" stroke="#9fbfa0" stroke-width="4"/><circle r="11" fill="#fff"/>`) +
        `<circle r="8" class="f" data-k="back"/>` +
        D('M447 60V408', 'a', 'wall') +
        G(
          'web',
          `<circle r="33" fill="#141a24" stroke="#c9ccc8" stroke-width="3"/>` +
            D(
              'M-33 0H33M0 -33V33M0 -33C-22 -14 -22 14 0 33M0 -33C22 -14 22 14 0 33',
              'w" style="stroke:#c9ccc8;stroke-width:2.5',
            ) +
            D('M-28 28L28 -28', 'a" style="stroke:#f4f1ea;stroke-width:6', 'no'),
        ) +
        cap(20, 'Sources I trust', 'papers, books, my notes') +
        cap(470, 'Read, summarise, tag, link', 'finds new connections') +
        cap(944, 'My vault', 'one knowledge graph')
      )
    },
    draw(s, t, o) {
      const N = NODES.length
      let act = -1
      SOURCES.forEach((_, i) => {
        const a = 0.5 + i * 1,
          p = P(t, a, a + 1.1),
          x = sourceX(i),
          y = sourceY(i),
          r = 1 - o
        const f = Math.sin(t * 1.6 + i * 1.3) * 3 * (1 - p)
        s(
          's' + i,
          L(x, 520, p),
          L(y, 230, p) - 50 * Math.sin(Math.PI * p) + f,
          r || 1 - 0.75 * p,
          r || 1 - P(t, a + 0.8, a + 1.1),
        )
        if (t > a + 1 && t < a + 2) act = Math.min(3, Math.floor((t - a - 1) * 4))
      })
      for (let i = 0; i < 4; i++) {
        s.op('hl' + i, act == i ? 0.24 : 0)
        s.op('dt' + i, act >= i || t > 7.6 ? o : 0)
      }
      let gp = 0
      for (let i = 0; i < 6; i++) {
        const q = (t - (2.3 + i)) / 0.6
        if (q > 0 && q < 1) {
          gp = 1
          s('go', L(874, 930, q), 234, 1, 1)
        }
      }
      if (!gp) s('go', 874, 234, 1, 0)
      NODES.forEach((n, i) => {
        const a = 2.7 + (i * 5.6) / N,
          q = P(t, a, a + 0.35)
        s.len('e' + i, q, o * 0.75)
        s('n' + i, n.x + Math.sin(t * 1.2 + i) * 1.5, n.y + Math.cos(t * 1.1 + i * 2) * 1.5, pop(t, a + 0.15), o)
      })
      // the open internet tries to get in and bounces off
      const w = P(t, 7.1, 8.1),
        b = cl((t - 8.1) / 1.1)
      s(
        'web',
        b ? L(410, 190, b) : L(-60, 410, w),
        b ? L(236, 236, b) - 90 * Math.sin(Math.PI * b) + 190 * b * b : 236,
        1,
        t < 7.1 ? 0 : 1 - P(t, 8.8, 9.2),
      )
      s.len('no', P(t, 8.1, 8.3), 1)
      s.len('wall', 1, t > 8 ? 1 - P(t, 8.2, 9.2) : 0)
      for (let i = 0; i < 3; i++) s.len('x' + i, P(t, 9.4 + i * 0.45, 10 + i * 0.45), o)
      s('core', 1150, 234, 1 + 0.12 * bump(t, 9.3) + 0.3 * bump(t, 10.9, 0.8), 1)
      const h = cl((t - 10.9) / 1.1)
      s('halo', 1150, 234, 1 + 5 * h, h > 0 && h < 1 ? 1 - h : 0)
      s.el.hex.style.strokeWidth = `${4 + 5 * bump(t, 10.9, 1.1)}`
      const k = cl((t - 11) / 1.1),
        u = 1 - k,
        bz = (a: number, b: number, c: number, d: number) => u * u * u * a + 3 * u * u * k * b + 3 * u * k * k * c + k * k * k * d
      s('back', bz(1010, 960, 780, 716), bz(96, 40, 34, 72), 1, k > 0 && k < 1 ? 1 : 0)
    },
  },
}
