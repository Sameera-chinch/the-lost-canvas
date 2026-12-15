import { initial } from './story'
type Swatches = typeof initial
// Vector costume pieces share the exact coordinate space of each painting.
const hero = {
  dress:
    'M1175 440Q1190 439 1196 404L1208 401Q1213 465 1279 411L1291 397L1300 401L1286 433L1306 487L1174 507ZM1162 608L1227 598Q1304 600 1404 635L1361 681Q1333 751 1244 731L1211 701L1176 628ZM1072 609L1021 627L954 669L973 708L1015 745L1048 658Z',
  ribbon: 'M1160 183Q1180 141 1233 148L1240 162Q1191 157 1160 183',
  hair: 'M1123 188C1072 106 1230 56 1254 159Q1327 179 1334 259L1330 300L1317 272L1275 234Q1250 274 1180 308L1143 308Q1094 278 1123 188',
  coat: 'M1349 348Q1354 269 1448 281Q1567 288 1549 424Q1637 457 1652 592Q1656 624 1601 629L1524 621L1499 496L1475 455L1520 409L1457 425L1422 366L1382 317Z',
  collar: 'M1408 437Q1458 455 1514 409L1520 422Q1482 471 1417 451Z',
  skin: 'M1141 313L1180 305Q1251 276 1273 237L1316 276L1327 334Q1320 391 1260 405L1256 431L1220 433L1222 394Q1180 382 1141 349Z M1182 298L1184 347L1317 356L1316 275Z M1210 353L1215 382L1290 382L1291 352Z M1088 611L1137 623L1066 829L1006 815Z M1153 616L1200 659L1078 856L1031 847Z',
}
const final = {
  dress:
    'M484 501Q502 532 556 524L555 558L457 588L462 542ZM433 624Q505 664 563 630L568 712L421 757L334 716L361 663Z',
  ribbon: 'M524 382Q563 409 598 370Q580 416 524 394Z',
  hair: 'M502 394Q500 319 560 317Q600 319 607 365Q654 376 643 419L589 492L548 476L508 474Z',
  coat: 'M868 455L915 432L938 391L977 424Q1002 443 978 540L1011 598L982 585L906 566L893 514ZM916 643L1022 626Q1107 692 1066 750L1031 770L960 766L974 730L924 688Z',
  collar: 'M893 544L978 535L981 548L901 557Z',
  skin: 'M556 552L583 594Q641 612 740 577L750 614L591 652L537 613Z',
}
export function tones(style: Swatches, ending: boolean) {
  const paths = ending ? final : hero
  return (Object.keys(paths) as (keyof Swatches)[])
    .filter((k) => style[k] !== initial[k])
    .map((k) => ({
      path: paths[k],
      color: style[k],
      opacity: k === 'skin' ? 0.36 : 0.83,
    }))
}
export function Painting({
  style,
  ending = false,
}: {
  style: Swatches
  ending?: boolean
}) {
  const [width, height] = ending ? [1536, 1024] : [1672, 941]
  return (
    <svg
      className={ending ? 'painting-final' : 'painting-title'}
      viewBox={'0 0 ' + width + ' ' + height}
      preserveAspectRatio={ending ? 'xMidYMid meet' : 'xMaxYMid slice'}
      role="img"
      aria-label={
        ending
          ? 'Mira, Pip and you watching lanterns rise over the valley'
          : 'Mira and Pip watch butterflies emerge from a glowing book'
      }
    >
      <image
        width={width}
        height={height}
        href={
          ending
            ? '/lanterns.webp'
            : innerWidth < 760
              ? '/cover-mobile.webp'
              : '/cover.webp'
        }
      />
      {tones(style, ending).map(({ path, color, opacity }) => (
        <path
          key={path}
          d={path}
          fill={color}
          fillRule="evenodd"
          opacity={opacity}
          style={{ mixBlendMode: 'color' }}
        />
      ))}
    </svg>
  )
}
export const viewports = ['0% 100%', '12% 2%', '52% 27%', '100% 50%', '100% 0%']
export function Vignette({ id }: { id: number }) {
  return (
    <i
      aria-hidden="true"
      className="vignette"
      style={{ backgroundPosition: viewports[id] }}
    />
  )
}
