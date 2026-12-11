const introScreen = document.querySelector('#intro-screen');
const characterScreen = document.querySelector('#character-screen');
const simulationScreen = document.querySelector('#simulation-screen');
const simulationCharacter = document.querySelector('#simulation-character');
const startButton = document.querySelector('#start-button');
const backButton = document.querySelector('#back-button');
const confirmButton = document.querySelector('#confirm-button');
const selectionNote = document.querySelector('#selection-note');
const sceneLabel = document.querySelector('#scene-label');
const shopInstruction = document.querySelector('#shop-instruction');
const characterCards = [...document.querySelectorAll('.character-card')];
const choiceOverlay = document.querySelector('#choice-overlay');
const choiceStoreName = document.querySelector('#choice-store-name');
const choiceQuestion = document.querySelector('#choice-question');
const choiceItem = document.querySelector('.choice-item');
const timerBar = document.querySelector('#timer-bar');
const timerSeconds = document.querySelector('#timer-seconds');
const timerProgress = document.querySelector('.choice-timer');
const choiceTimerRow = document.querySelector('#choice-timer-row');
const choiceResult = document.querySelector('#choice-result');
const endTransition = document.querySelector('#end-transition');
const endQuestion = document.querySelector('#end-question');
const simulationInfoButton = document.querySelector('#simulation-info-button');
const insightScreen = document.querySelector('#insight-screen');
const insightTrack = document.querySelector('#insight-track');
const insightProgress = document.querySelector('#insight-progress');
const insightProgressLabel = document.querySelector('#insight-progress-label');
const insightCurrent = document.querySelector('#insight-current');
const shopWorld = document.querySelector('#shop-world');
let shops = [];
const parallaxLayers = [...document.querySelectorAll('.parallax-layer')];
const cloudImages = [...document.querySelectorAll('.cloud-layer .cloud')];
const directionButtons = [...document.querySelectorAll('[data-direction]')];
const choiceActions = document.querySelector('.choice-actions');
const choices = [...choiceActions.querySelectorAll('.choice-button')];

const characterSprites = {
  '체리': { still: 'images/character/character-w-s.png', walk: 'images/character/character-w-s-w.png' },
  '베리': { still: 'images/character/character-m-s.png', walk: 'images/character/character-m-s-w.png' },
  '포도': { still: 'images/character/character-a-s.png', walk: 'images/character/character-a-s-sw.png' },
};
const CHOICE_TIME_MS = 13_000;
const SHOP_RETIREMENT_WAIT_MS = {
  hpc: 4_000,
  buldak: 4_500,
  macaron: 4_000,
  malatang: 3_500,
  breadnsticker: 3_000,
  tanghulu: 2_500,
  dubaichoco: 2_000,
  mochi: 1_000,
  chocomochi: 1_000,
};
const CLOUD_DRIFT_SPEED = Number.parseFloat(
  getComputedStyle(document.documentElement).getPropertyValue('--cloud-drift-speed'),
);
if (!Number.isFinite(CLOUD_DRIFT_SPEED) || CLOUD_DRIFT_SPEED < 0) {
  throw new Error('Cloud drift speed must be a non-negative number.');
}
// Adjust this value to scale every shop, the starting offset, and shop spacing together.
const SHOP_DISPLAY_SCALE = 0.8;
const imageAsset = (src, width, height, bounds, alt) => ({
  src,
  width,
  height,
  bounds,
  alt,
});
const storefront = (name, completionState, heightRatio, widthRatio, images, initialState = 'open') => ({
  name,
  completionState,
  initialState,
  heightRatio,
  widthRatio,
  images,
});
const makeTrend = (id, name, duration, sceneLabel, prompts, items, shops) => ({
  id,
  name,
  duration,
  sceneLabel,
  prompts,
  items,
  shops,
});
const trends = [
  makeTrend(
    'hpc',
    '허니버터칩',
    CHOICE_TIME_MS,
    '2014 · 새로운 유행이닷!',
    [
      'SNS에서 본 허니버터칩을 발견했다! 지금 구매할까?',
      '허니버터칩, 이때 아니면 언제 먹어볼까?',
      '이번 유행, 직접 경험해볼까?',
    ],
    [{ src: 'images/item/hpc-package.png', alt: '허니버터칩 과자 봉지' }],
    [
      storefront('달밤24', 'open', 0.45, 0.95, {
        open: imageAsset(
          'images/shops/hpc-orange-cs-open.png',
          1916,
          821,
          [27, 19, 1883, 802],
          '허니버터칩을 판매 중인 달밤24 편의점',
        ),
        closed: imageAsset(
          'images/shops/hpc-orange-cs-close.png',
          1916,
          821,
          [0, 0, 1882, 804],
          '영업을 마친 달밤24 편의점',
        ),
      }),
      storefront('하루24', 'open', 0.45, 0.95, {
        open: imageAsset(
          'images/shops/hpc-green-cs-open.png',
          1919,
          820,
          [37, 25, 1886, 801],
          '허니버터칩을 판매 중인 하루24 편의점',
        ),
        soldout: imageAsset(
          'images/shops/hpc-green-cs-soldout.png',
          1918,
          820,
          [0, 31, 1884, 819],
          '허니버터칩이 품절된 하루24 편의점',
        ),
      }),
    ],
  ),
  makeTrend(
    'buldak',
    '불닭볶음면',
    12_000,
    '유행 2/9 · 불닭볶음면',
    [
      '매콤한 불닭볶음면, 지금 도전해볼까?',
      '이때 아니면 언제 먹어볼까?',
      '이번 유행, 직접 경험해볼까?',
    ],
    [
      { src: 'images/item/buldack-a.png', alt: '불닭볶음면' },
      { src: 'images/item/buldack-b.png', alt: '불닭볶음면' },
    ],
    [
      storefront('불닭 편의점', 'open', 0.52, 0.92, {
        open: imageAsset(
          'images/buldack/buldack-orange-cs-open.png',
          1774,
          887,
          [49, 63, 1754, 870],
          '영업 중인 불닭볶음면 편의점',
        ),
        soldout: imageAsset(
          'images/buldack/buldack-orange-cs-soldout.png',
          1774,
          887,
          [0, 41, 1728, 870],
          '불닭볶음면이 품절된 편의점',
        ),
      }),
      storefront('매운맛 편의점', 'soldout', 0.52, 0.92, {
        open: imageAsset(
          'images/buldack/buldack-green-cs-open.png',
          1774,
          887,
          [47, 17, 1727, 868],
          '영업 중인 불닭볶음면 편의점',
        ),
        soldout: imageAsset(
          'images/buldack/buldack-green-cs-soldout.png',
          1774,
          887,
          [47, 40, 1726, 872],
          '불닭볶음면이 품절된 편의점',
        ),
      }),
    ],
  ),
  makeTrend(
    'macaron',
    '마카롱·뚱카롱',
    11_000,
    '유행 3/9 · 마카롱·뚱카롱',
    [
      '알록달록한 뚱카롱, 먹어볼까?',
      '이번 유행, 직접 경험해볼까?',
      '달콤한 마카롱을 지금 사볼까?',
    ],
    [
      { src: 'images/item/macaron-pink.png', alt: '분홍 마카롱' },
      { src: 'images/item/macaron-mint.png', alt: '민트 마카롱' },
      { src: 'images/item/macaron-purple.png', alt: '보라 마카롱' },
      { src: 'images/item/macaron-choco.png', alt: '초콜릿 마카롱' },
    ],
    [
      storefront('마카롱 가게', 'open', 0.49, 0.94, {
        open: imageAsset(
          'images/macaron/macaron-green-open.png',
          1774,
          887,
          [0, 14, 1772, 886],
          '영업 중인 마카롱 가게',
        ),
        closed: imageAsset(
          'images/macaron/macaron-green-close.png',
          1774,
          887,
          [0, 9, 1773, 857],
          '영업을 마친 마카롱 가게',
        ),
      }),
      storefront('뚱카롱 전문점', 'open', 0.49, 0.94, {
        open: imageAsset(
          'images/macaron/macaron-pruple-open.png',
          1774,
          887,
          [0, 11, 1773, 886],
          '영업 중인 뚱카롱 전문점',
        ),
        closed: imageAsset(
          'images/macaron/macaron-purple-close.png',
          1774,
          887,
          [0, 7, 1773, 856],
          '영업을 마친 뚱카롱 전문점',
        ),
      }),
    ],
  ),
  makeTrend(
    'malatang',
    '마라탕',
    10_000,
    '유행 4/9 · 마라탕',
    [
      '얼얼한 마라탕, 오늘 먹어볼까?',
      '이번 유행의 맛을 직접 느껴볼까?',
      '마라탕 한 그릇, 도전해볼까?',
    ],
    [
      { src: 'images/item/malatang-a.png', alt: '마라탕 한 그릇' },
      { src: 'images/item/malatang-b.png', alt: '마라탕 한 그릇' },
    ],
    [
      storefront('마라 식당', 'open', 0.55, 0.82, {
        open: imageAsset(
          'images/malatang/malatang-green-open.png',
          1536,
          1024,
          [14, 40, 1519, 1009],
          '영업 중인 마라탕 식당',
        ),
        closed: imageAsset(
          'images/malatang/malatang-green-close.png',
          1536,
          1024,
          [0, 33, 1520, 1023],
          '영업을 마친 마라탕 식당',
        ),
      }),
      storefront('마라 상회', 'closed', 0.55, 0.82, {
        open: imageAsset(
          'images/malatang/malatang-red-open.png',
          1536,
          1024,
          [0, 0, 1521, 1023],
          '영업 중인 마라탕 가게',
        ),
        closed: imageAsset(
          'images/malatang/malatang-red-close.png',
          1536,
          1024,
          [0, 21, 1521, 1023],
          '영업을 마친 마라탕 가게',
        ),
      }),
    ],
  ),
  makeTrend(
    'breadnsticker',
    '포켓몬빵·띠부띠부씰',
    9_000,
    '유행 5/9 · 포켓몬빵·띠부띠부씰',
    [
      '띠부띠부씰이 궁금해! 포켓몬빵을 살까?',
      '원하는 스티커가 나올까? 한 번 도전해볼까?',
      '이번 유행, 직접 경험해볼까?',
    ],
    [
      { src: 'images/item/breadnsticker-orange.png', alt: '포켓몬빵' },
      { src: 'images/item/breadnsticker-.yellow.png', alt: '포켓몬빵' },
      { src: 'images/item/sticker-mint.png', alt: '띠부띠부씰' },
      { src: 'images/item/sticker-pink.png', alt: '띠부띠부씰' },
    ],
    [
      storefront('몽글마트', 'open', 0.53, 0.86, {
        open: imageAsset(
          'images/breadnsticker/breadnsticker-mint-cs-open.png',
          1536,
          1024,
          [0, 29, 1525, 993],
          '영업 중인 포켓몬빵 편의점',
        ),
        closed: imageAsset(
          'images/breadnsticker/breadnsticker-mint-cs-normal.png',
          1536,
          1024,
          [0, 65, 1534, 959],
          '더이상 상품을 판매하지 않는 이전 상태의 편의점',
        ),
      }),
      storefront('별빛24', 'soldout', 0.53, 0.86, {
        open: imageAsset(
          'images/breadnsticker/breadnsticker-purple-cs-soldout.png',
          1536,
          1024,
          [0, 0, 1535, 1023],
          '오픈런으로 품절된 포켓몬빵 편의점',
        ),
        closed: imageAsset(
          'images/breadnsticker/breadnsticker-purple-cs-close.png',
          1536,
          1024,
          [0, 0, 1526, 1023],
          '유행이 지나 장사가 잘 되지 않아 문을 닫은 편의점',
        ),
        soldout: imageAsset(
          'images/breadnsticker/breadnsticker-purple-cs-soldout.png',
          1536,
          1024,
          [0, 0, 1535, 1023],
          '오픈런으로 품절된 포켓몬빵 편의점',
        ),
      }, 'soldout'),
    ],
  ),
  makeTrend(
    'tanghulu',
    '탕후루',
    8_000,
    '유행 6/9 · 탕후루',
    [
      '반짝이는 탕후루, 지금 먹어볼까?',
      '과일 탕후루로 달콤한 유행에 합류할까?',
      '이번 유행, 직접 경험해볼까?',
    ],
    [
      { src: 'images/item/tanghulu-strawberry.png', alt: '딸기 탕후루' },
      { src: 'images/item/tanghulu-grape.png', alt: '청포도 탕후루' },
      { src: 'images/item/tanghulu-orange.png', alt: '귤 탕후루' },
    ],
    [
      // 🔧 탕후루 가게 크기 조절 위치: storefront의 높이 비율, 너비 비율 값을 수정하세요.
      // 비율을 높이면 가게가 커지며, 화면 비율에 맞춰 실제 크기는 자동 제한됩니다.
      storefront('달콤꼬치', 'open', 0.47, 0.8, {
        open: imageAsset(
          'images/tanghulu/tanghulu-brown-open.png',
          1536,
          1024,
          [0, 0, 1534, 1023],
          '영업 중인 탕후루 가게',
        ),
        closed: imageAsset(
          'images/tanghulu/tanghulu-brown-close.png',
          1536,
          1024,
          [0, 0, 1517, 1009],
          '영업을 마친 탕후루 가게',
        ),
      }),
      storefront('과일별 탕후루', 'open', 0.47, 0.48, {
        open: imageAsset(
          'images/tanghulu/tanghulu-purple-open.png',
          1149,
          1368,
          [34, 49, 1120, 1349],
          '영업 중인 과일별 탕후루 가게',
        ),
        closed: imageAsset(
          'images/tanghulu/tanghulu-purple-close.png',
          1149,
          1368,
          [0, 17, 1132, 1367],
          '영업을 마친 과일별 탕후루 가게',
        ),
      }),
    ],
  ),
  makeTrend(
    'dubaichoco',
    '두바이초콜릿·두쫀쿠',
    6_000,
    '유행 7/9 · 두바이초콜릿·두쫀쿠',
    [
      '화제의 두바이 초콜릿, 지금 먹어볼까?',
      '두쫀쿠를 직접 맛볼 기회야!',
      '이번 유행, 놓치지 말고 경험해볼까?',
    ],
    [
      { src: 'images/item/dubaichoco-broken.png', alt: '두바이 초콜릿' },
      { src: 'images/item/dubaichoco-broken-green.png', alt: '피스타치오 두바이 초콜릿' },
      { src: 'images/item/dubaichoco-mochi.png', alt: '두바이 쫀득 쿠키' },
    ],
    [
      storefront('몽글베이크', 'open', 0.62, 0.83, {
        open: imageAsset(
          'images/dubaichoco/dubaichoco-bakery-open.png',
          1536,
          1024,
          [0, 0, 1535, 1023],
          '영업 중인 두바이 초콜릿 베이커리',
        ),
        closed: imageAsset(
          'images/dubaichoco/dubaichoco-bakery-close.png',
          1536,
          1024,
          [0, 0, 1535, 1007],
          '영업을 마친 두바이 초콜릿 베이커리',
        ),
      }),
      storefront('피스타치오 정원', 'open', 0.58, 0.8, {
        open: imageAsset(
          'images/dubaichoco/dubaichoco-cafe-open.png',
          1536,
          1024,
          [0, 15, 1521, 1023],
          '영업 중인 두바이 초콜릿 카페',
        ),
        sale: imageAsset(
          'images/dubaichoco/dubaichoco-cafe-sale.png',
          1536,
          1024,
          [0, 0, 1505, 1007],
          '두바이 초콜릿을 할인 판매 중인 카페',
        ),
      }),
      storefront('온데이24', 'open', 0.6, 0.82, {
        open: imageAsset(
          'images/dubaichoco/dubaichoco-cs-open.png',
          1536,
          1024,
          [0, 27, 1525, 1023],
          '영업 중인 두바이 초콜릿 편의점',
        ),
        sale: imageAsset(
          'images/dubaichoco/dubaichoco-cs-sale.png',
          1536,
          1024,
          [33, 45, 1504, 985],
          '두바이 초콜릿을 할인 판매 중인 편의점',
        ),
      }),
    ],
  ),
  makeTrend(
    'mochi',
    '한정선·과일찹쌀떡',
    4_000,
    '유행 8/9 · 한정선·과일찹쌀떡',
    [
      '과일을 넣은 찹쌀떡, 먹어볼까?',
      '한정선의 과일찹쌀떡을 만났어!',
      '이번 유행, 직접 경험해볼까?',
    ],
    [
      { src: 'images/item/mochi-strawberry.png', alt: '딸기 찹쌀떡' },
      { src: 'images/item/mochi-mango.png', alt: '망고 찹쌀떡' },
    ],
    [
      storefront('모찌베리', 'open', 0.64, 0.52, {
        open: imageAsset(
          'images/mochi/mochi-green-open.png',
          1158,
          1358,
          [0, 0, 1157, 1357],
          '영업 중인 모찌베리',
        ),
        closed: imageAsset(
          'images/mochi/mochi-green-close.png',
          1158,
          1358,
          [0, 0, 1157, 1357],
          '영업을 마친 모찌베리',
        ),
      }),
      storefront('과일 찹쌀떡', 'open', 0.51, 0.72, {
        open: imageAsset(
          'images/mochi/mochi-pink-open.png',
          1536,
          1024,
          [39, 0, 1471, 989],
          '영업 중인 과일 찹쌀떡 가게',
        ),
        closed: imageAsset(
          'images/mochi/mochi-pink-close.png',
          1536,
          1024,
          [37, 0, 1469, 997],
          '영업을 마친 과일 찹쌀떡 가게',
        ),
      }),
      storefront('과일온', 'soldout', 0.52, 0.82, {
        open: imageAsset(
          'images/mochi/mochi-traditional-open.png',
          1536,
          1024,
          [0, 16, 1535, 1009],
          '영업 중인 과일온',
        ),
        closed: imageAsset(
          'images/mochi/mochi-traditional-close.png',
          1536,
          1024,
          [0, 15, 1535, 1009],
          '영업을 마친 과일온',
        ),
        soldout: imageAsset(
          'images/mochi/mochi-traditional-soldout.png',
          1536,
          1024,
          [0, 15, 1535, 1011],
          '과일 찹쌀떡이 품절된 과일온',
        ),
      }),
    ],
  ),
  makeTrend(
    'chocomochi',
    '고디바 초코모찌',
    3_000,
    '유행 9/9 · 고디바 초코모찌',
    [
      '초콜릿과 모찌의 조합, 먹어볼까?',
      '마지막 유행 상품을 놓치지 않을래?',
      '이번 유행, 직접 경험해볼까?',
    ],
    [
      { src: 'images/item/chocomochi-kiwi.png', alt: '키위 초코모찌' },
      { src: 'images/item/chocomochi-strawberry.png', alt: '딸기 초코모찌' },
      { src: 'images/item/chocomochi-white.png', alt: '화이트 초코모찌' },
    ],
    [
      storefront('카카오벨', 'open', 0.58, 0.82, {
        open: imageAsset(
          'images/chocomochi/chocomochi-black-open.png',
          1536,
          1024,
          [0, 4, 1511, 1003],
          '영업 중인 카카오벨',
        ),
        closed: imageAsset(
          'images/chocomochi/chocomochi-black-close.png',
          1536,
          1024,
          [26, 14, 1519, 999],
          '영업을 마친 카카오벨',
        ),
        soldout: imageAsset(
          'images/chocomochi/chocomochi-black-soldout.png',
          1536,
          1024,
          [0, 15, 1511, 1023],
          '초코모찌가 품절된 카카오벨',
        ),
      }),
      storefront('온데이 초코점', 'soldout', 0.58, 0.82, {
        open: imageAsset(
          'images/chocomochi/chocomochi-white-open.png',
          1536,
          1024,
          [0, 0, 1535, 1023],
          '영업 중인 초코모찌 가게',
        ),
        closed: imageAsset(
          'images/chocomochi/chocomochi-white-close.png',
          1536,
          1024,
          [0, 0, 1535, 1011],
          '영업을 마친 초코모찌 가게',
        ),
        soldout: imageAsset(
          'images/chocomochi/chocomochi-white-soldout.png',
          1536,
          1024,
          [0, 0, 1535, 1011],
          '초코모찌가 품절된 가게',
        ),
      }),
    ],
  ),
];

const choiceOptions = {
  hpc: {
    userId: 'hbc',
    year: '2014',
    buy: ['구매하자', '앗! 드디어 찾았다!'],
    skip: ['다음에 살까?', '나중에 사야겠다', '흠… 별로 안 땡겨'],
  },
  buldak: {
    year: '2014',
    buy: ['이건 먹어봐야지!', '매운맛 도전!', '먹자!!'],
    skip: ['오늘은 매운 거 말고…', '속이 걱정돼.. 오늘은 다른 거!', '다음에 먹어야겠다'],
  },
  macaron: {
    year: '2018',
    buy: ['달달한 거 먹자!', '뚱카롱 하나 먹어볼까?'],
    skip: ['너무 달 것 같아', '가격이 조금 부담돼', '오늘은 참아야겠다'],
  },
  malatang: {
    year: '2017~',
    buy: ['오늘은 마라탕이다!', '재료 골라서 먹어야지!'],
    skip: ['오늘은 속 편한 걸 먹자', '맵기가 걱정돼', '다음에 먹어야겠다'],
  },
  breadnsticker: {
    year: '2022',
    buy: ['띠부씰 뽑아보자!', '이번엔 원하는 캐릭터가 나올지도!'],
    skip: ['이미 모으는 중인 게 많으니까…', '흠, 그만 사자…', '다음에 사야겠다'],
  },
  tanghulu: {
    year: '2023',
    buy: ['바삭한 탕후루 먹자!', '오늘은 달콤하게 가자!'],
    skip: ['너무 달 것 같아', '달달한 건 그만 먹어야겠어', '오늘은 안 먹을래'],
  },
  dubaichoco: {
    year: '2024~2025',
    buy: ['요즘 유행하는 맛, 궁금해!', '오늘은 특별한 간식 먹자!'],
    skip: ['가격이 부담돼', '너무 달 것 같아', '유행 지나고 먹어도 되겠지', '너무 비싸..'],
  },
  mochi: {
    year: '2026',
    buy: ['한정판이면 먹어봐야지!', '과일찹쌀떡 하나 사볼까?'],
    skip: ['지금은 별로 안 당겨', '생각보다 비쌀 것 같아', '다음에 보면 사야겠다', '가격이..?!'],
  },
  chocomochi: {
    year: '2026',
    buy: ['초코모찌라니, 궁금해!', '오늘 고급 간식 먹어보자~!'],
    skip: ['간식치고 가격이 세네', '다음에 먹자', '오늘은 그냥 지나칠래'],
  },
};

const timelineItems = [
  {
    year: '2014',
    displayName: '허니버터칩',
    description: '2014년 8월 출시. 3개월 만에 매출 50억 원 돌파와 품귀 현상 보도',
    image: 'images/item/hpc-package.png',
    sources: [{
      label: '연합뉴스 · 2014.11.03',
      url: 'https://www.yna.co.kr/view/AKR20141103060500030',
    }],
  },
  {
    year: '2017~2019 무렵',
    displayName: '마라탕',
    description: '재료와 맵기를 고르는 방식, 매운맛이 특징으로 언급',
    image: 'images/item/malatang-a.png',
    sources: [{
      label: '아트인사이트 · 2019.09.09',
      url: 'https://news.google.com/rss/articles/CBMiYEFVX3lxTE4wcFZpbk5DMnZWc3ZnTE40Vk02WXV1Nm85LXM2X1lFMHp2SC1mX2tDMVRMSnRYQlBFRGczdTRXUmNjNjhqN0lSdHZIVG9Xc2M5YmpVNGlOZFNGSnhTb0lXdQ?oc=5',
    }],
  },
  {
    year: '2018~2019',
    displayName: '흑당 버블티',
    description: '대만발 흑당 음료가 국내 음료 시장의 화제로 보도',
    image: 'images/item/milktea-a.png',
    sources: [{
      label: '녹색경제신문 · 2019.12.16',
      url: 'https://news.google.com/rss/articles/CBMiY0FVX3lxTE16X1NzSnBQTGtGZVNPa1ZtSU1KeW53RW9Qb2haT2lhOHJTdEZ3TncxRFVLSVhBUHpiUlpmaVF3Xzd2R0tuanQ3LURHelRnUGJ5N0xSWFNWTVgxUGxOelc1eGZQOA?oc=5',
    }],
  },
  {
    year: '2020',
    displayName: '크로플',
    description: '크루아상 생지를 와플 기계에 굽는 방식이 집콕·홈베이킹과 함께 확산',
    image: 'images/item/crofle-original.png',
    sources: [{
      label: '헤럴드경제 · 2020.10.09',
      url: 'https://news.google.com/rss/articles/CBMiVEFVX3lxTE96WXpKR0VBY2liMXVia29DMHZGVmZVbi1XamI1cHJBYnFnNHZrUTRxcVRlT3pIQzdtaEVXSk44TlhPZmlkbld3cUxaLWtTNDV2UklCOA?oc=5',
    }],
  },
  {
    year: '2020',
    displayName: '달고나 커피',
    description: '집에서 만드는 레시피와 온라인 공유를 통해 코로나19 시기에 확산',
    image: 'images/item/dalgona-cup.png',
    sources: [{
      label: '푸드아이콘 · 2020.06.16',
      url: 'https://news.google.com/rss/articles/CBMia0FVX3lxTFBRZW5XajY1RUJmNUROaFh0ZGdTc0czT2RCQUJVN2FMVVlJMklIaURnRVRzd3hsOUJuNFhzRGJyeUo1WnFjdDREUWhZTlRHbGlIQXBEZWVWWkY5cTh3WlNIVnJhRlliS3hSdkI4?oc=5',
    }],
  },
  {
    year: '2022년 2월',
    displayName: '포켓몬빵·띠부씰',
    description: '재출시 첫 주 150만 개 이상 판매 보도. 추억과 스티커 수집이 주목을 받음',
    image: 'images/item/breadnsticker-orange.png',
    sources: [{
      label: '녹색경제신문 · 2022.03.03',
      url: 'https://news.google.com/rss/articles/CBMiaEFVX3lxTFBpZS1mQUQ5bGVJUmkxRWY5bFF0OElZQXF0Y0Y3TE5hbjRtSUJpcUxzcFFyUldtbE5PR0tseHZKb0dMY3F5a2thQXNFSHdMckh3Sk9XeXo2WGdSR05XSFQ2TXM1dWNHaW41?oc=5',
    }],
  },
  {
    year: '2023',
    displayName: '탕후루',
    description: '매장과 소비자 관심이 커진 뒤, 관심 하락과 폐업 증가도 보도',
    image: 'images/item/tanghulu-grape.png',
    sources: [{
      label: 'The PR · 2024.07.02',
      url: 'https://news.google.com/rss/articles/CBMiakFVX3lxTE1VRHpGb1FZRHpBOTExNVZadmxseU9tZE9zZ2V5YllhbVljV2RCcmtnS0RtdmpJX1E0am5qUmQydGZEYTR1ZzNJSUdxNzVJWndEVHhrOG1rUlB1MHF5NEE0bWNyWi00eDJPcUHSAW5BVV95cUxNWnVpaHNZazF3cWxhckNTX1IwV3N3OEF6YUptaUg3dkZQSEprMUJIVmxpRUMyQUVvdUZuZm5qUDJGSzNrcUtUQXFWXzNlQ1lJbFBuQVZFZnUzVTE3OGdBQmdaQzFkd3NfajMyMGFZZw?oc=5',
    }],
  },
  {
    year: '2023년 6월',
    displayName: '먹태깡',
    description: '출시 25일 만에 195만 봉 판매와 품귀 현상이 보도',
    image: 'images/item/mchip-package.png',
    sources: [{
      label: '연합뉴스 · 2023.07.21',
      url: 'https://news.google.com/rss/articles/CBMiW0FVX3lxTE1XUWJGMjk5b1JuWmRhUTlIZFlLNHE4R1R3MjlhN0NJWU05cHd3TmNCRlhqaGVRZzZHRUJ2R0Rja0w4c3RRNEFTVmV6ejI3VVpaRWFONTNtQWtnX2vSAWBBVV95cUxOQWF5TGhOTkF0RmlnUUY5ckc3eGZNWEl2cmZFVE5wdUZ4QTZGenpodVlGLWxJTUtjSzRMZVJPUHZGcHQzLU5ESUdDd3pmRW1FTHhHeF9NdW9ac1piMmhoblo?oc=5',
    }],
  },
  {
    year: '2024',
    displayName: '요아정',
    description: '토핑 조합을 고르는 콘텐츠와 SNS 공유가 인기 요인으로 소개됨',
    image: 'images/item/yoajung-berry.png',
    sources: [{
      label: '캐릿 · 2024.08.19',
      url: 'https://news.google.com/rss/articles/CBMiQEFVX3lxTE1YdEI1MkVhOEY1MkhxWlAtbzhBei01bnFtOEY4UTRHRmVSTWd4VmZRZ1ZvQmYzZFU4T1BUSndjSzA?oc=5',
    }],
  },
  {
    year: '2024년 여름',
    displayName: '두바이 초콜릿',
    description: '해외 TikTok 확산 뒤 국내 편의점 제품의 품귀와 판매가 보도',
    image: 'images/item/dubaichoco-broken.png',
    sources: [
      {
        label: '뉴시스 · 2024.07.08',
        url: 'https://news.google.com/rss/articles/CBMiYEFVX3lxTE9KTExYSzMxUHM2c3UxY20yemt2Q1ZuN0JRQlZSYnl3UDRDajFpbzBvS2k1c0Eza1dvV0dTc2JBSk1MRXhUekw0SU9VeGpoZURfLVJXNm5LczZyYUJobF91UdIBeEFVX3lxTE0xLTNadGY5NnpaQnZFOHYtdlpyNHA3UW05SElkdTBiRmhtQ3BGYjRFZEpyaG5KQXBlbHFGNm1Bamo3LU1oOXprN19QNmNURGplUndaYm1zdC1lTXNtVGFjRnd2dlZnem1PUmpLcXRrWWlQX1EwcjdXVQ?oc=5',
      },
      {
        label: '머니투데이 · 2024.08.17',
        url: 'https://news.google.com/rss/articles/CBMiakFVX3lxTE5UYnJoVjNLYUhsZG15d2Q1UnRWMTFNajJuNkV2TUpGMTJITkl0YmhsdFBIZzVzc3pHRVZhQmhBUVI5SlBTSDY2M3lFaXZjbmMtaVoxaW90bGFsRGtLUFFWUmdBNlh4WXNSekHSAW9BVV95cUxPRXVweWNYM3IzbnNmRy0xaHBjdGRyMkNVRVlUX3RMWXdsYmoyQXBrdFRWbklaUGEwV3FUX1FjMnRFSGl1UklTdjBXcUlPQnF0OU1RSEhDNjMwbVF2LUREU2U3NDQ0WU1LODVUd1F5ODg?oc=5',
      },
    ],
  },
  {
    year: '2024년 하반기',
    displayName: '스웨디시 젤리',
    description: '해외 젤리의 식감·먹방 콘텐츠가 화제가 되고 국내 편의점 판매가 시작',
    image: 'images/item/swedishjelly.png',
    sources: [{
      label: '헤럴드경제 · 2024.10.01',
      url: 'https://news.google.com/rss/articles/CBMiVEFVX3lxTE1JMUJiczVFNmNqc0NoQjVHSmVuSDNWT0pjbzNYLW1TU0Izb2JENm12UE14b2MwUjdkQW4tbWJsZFRJRkpSdDJxQ2VUcEJEcGd0RncycA?oc=5',
    }],
  },
  {
    year: '2025년 여름',
    displayName: '컵빙수',
    description: '메가MGC커피 상품이 출시 뒤 넉 달간 900만 개 판매됐다고 보도',
    image: 'images/item/cupbingsu-mango.png',
    sources: [{
      label: '뉴시스 · 2025.09.05',
      url: 'https://news.google.com/rss/articles/CBMiYEFVX3lxTE5HbDh1QW4yeXlyVF93UThnS3VtZGVNZmxCeXdkV09oYVlOdlQ2Tjl5NTNrNldtR1ZMdDdJQmtEM3cxSUN0Mi1zUEhMdmIxLVdfT1JodzVnOVY5UDNBcGdNQtIBeEFVX3lxTE1ZLS0wVDNQOHR6YTBVQm9oMURUQlQyWkNaNm8zRmZuZ3BZc0puUmJtWG1NcTN2czJtS285c1VQc3QyWTRaNzBQVlpfYTkwcmtja0FpN2I5Ums5NEpiangyUndhM2tmSnlxRWFfOEtBLUpsUmFaMW5JSA?oc=5',
    }],
  },
  {
    year: '2025년 하반기~2026년 초',
    displayName: '두쫀쿠',
    description: '두바이 초콜릿을 변형한 디저트가 SNS와 매장 출시를 통해 확산',
    image: 'images/item/dubaichoco-mochi.png',
    sources: [{
      label: '조선비즈 · 2025.12.23',
      url: 'https://news.google.com/rss/articles/CBMihgFBVV95cUxNOWlpNXFGVDFvajZJYm5fQ2NrdWR2bGluSklwa0dISmNEaWVrLUMybTlub3Rhb1F5Z2VKcDVlOHd1enYtOUkyeGUxZ0ltVjVoZWxtQ1EyYTI4UU1yYUFKX205NmZvbFBBLXN4TWhwNHVReG0yeWF0ZEMxMV9BMElvZDdOLVJrd9IBmgFBVV95cUxOSVpremwtbDBXcDFVWnhaOTV1b21zRHN6RC1GM1ZxZFUxVjd2Q0wyQWpRRU0yZUxiM3I2WnVBdF9kSUgtV0czRnFqOGh0b3dHWjZjcDRRaUhfQmRPaHpNQ3ZtNzItWng0cVkzNHEzREl4cUl2dTRON2lOTW5vSXUxRXJJRzRkbklpMFlLOWtz?oc=5',
    }],
  },
  {
    year: '2026',
    displayName: '우베 상품',
    description: '국내 출시와 SNS 관심이 언급됐으나, 전국적 유행 시점으로 단정하지는 않음',
    images: ['images/item/ubae-icecream.png', 'images/item/ubae-baverage.png'],
    sources: [{
      label: '포항공대신문 · 2026.05.27',
      url: 'https://news.google.com/rss/articles/CBMibkFVX3lxTE5iRmFKN0lOcTgzZzBEZVJadV9odjg1YzRQeWxRUmRSdkVnN1RPWEZqSHdkSTJIYVN4X0cxcUVEbGwxNjV1VmVxOGVpZnNTOW9WTS1nSDRCWXBtSTJGemd1YWNGM1A2YWRyd0FCNVNR?oc=5',
    }],
  },
  {
    year: '2026년 8~9월',
    displayName: '한정선 과일 찹쌀떡',
    description: 'SNS 화제와 매장 대기 행렬이 보도',
    image: 'images/item/mochi-strawberry.png',
    sources: [{
      label: '뉴시스 · 2026.10.07',
      url: 'https://news.google.com/rss/articles/CBMiYEFVX3lxTE5OSEhyY3BUeUZEZFVBc3BSUURSUVJtZGgwNnliNWNYZEx5bEU3bmptSGdDQzlHV3FEYmVuN0N5M25QWWlwOXZpV21kSURLd3dYQUk2Z3lhTWNXN1dqNFZpa9IBeEFVX3lxTE5KV2JvOFliUFhXV3hyM1ZDQjZROHNLNE1xVDRkVmVvLVJ4MUNTV2gxVzdEbkwtSUtEdTRpaFB5Z2JBaTZnTTRZUGxnTjZIMlZEeWV6R3d3d3RtVFU3ZzhLRFU4Q2pidFllQXE4RVhEcWM5WlU1UkE3TQ?oc=5',
    }],
  },
  {
    year: '2026년 9월 이후 보도',
    displayName: '고디바 초코모찌',
    description: '한정 판매와 매장 대기 행렬이 보도',
    image: 'images/item/chocomochi-kiwi.png',
    sources: [{
      label: '연합뉴스TV · 2026.10.10',
      url: 'https://news.google.com/rss/articles/CBMiZ0FVX3lxTFB5d2Vtc1FSSlB2Mm4waVJmeDdQdjByQUxjS1dfRWVNUF9jWHAxeGV0Mk5YUTEyWGRMT3BuYjRvR3RQeDVZc29uNmRwai0tUkhvNVpiMjJvOUllc01MN0N1ZFJfY1B3NE0?oc=5',
    }],
  },
];

const durationSource = {
  label: '연합뉴스 · 검색 관심도 분석 · 2026.02.08',
  title: "크로플은 163일, 두쫀쿠는 17일…K-디저트 '반감기 쇼크'",
  url: 'https://www.yna.co.kr/amp/view/AKR20260206178500004',
};

const evidenceSources = {
  consumer: [{
    label: '엠브레인 트렌드모니터 · 2026 디저트 취식 경험 조사',
    url: 'https://www.trendmonitor.co.kr/tmweb/trend/allTrend/detail.do?bIdx=3320&trendType=CKOREA',
  }, {
    label: 'SBS · 먹태깡 품귀·웃돈 거래 · 2023.07.06',
    url: 'https://news.sbs.co.kr/news/endPage.do?news_id=N1007256646',
  }],
  merchant: [
    { label: '국민일보 · 탕후루 신규 매장 보도 · 2024.01.31', url: 'https://www.kmib.co.kr/article/20240131500366' },
    { label: '연합뉴스 · 탕후루 매장 월별 폐업 · 2024.06.24', url: 'https://www.yna.co.kr/view/AKR20240622042800030' },
    { label: '한국경제 · 탕후루 폐업 보도 · 2024.07.04', url: 'https://www.hankyung.com/article/2024070434397' },
    { label: '경향신문 · BC카드 매출·폐업 분석 · 2024.05.28', url: 'https://www.khan.co.kr/article/202405281712001/' },
  ],
  environment: [
    { label: '뉴시스 · 대구 동성로 수거 현장 보도 · 2023.09.17', url: 'https://www.newsis.com/view/NISX20230917_0002453225' },
    { label: '국민일보 · 탕후루 거리 쓰레기 현장 보도 · 2023.08.17', url: 'https://www.kmib.co.kr/article/20230817500137' },
    { label: '채널A · “탕후루 들고는 못 들어와요”…쓰레기로 거리 몸살', url: 'https://ichannela.com/news/detail/000000365018.do' },
  ],
  recommendations: [{
    label: 'TikTok 고객지원 · 추천 콘텐츠가 표시되는 방식',
    url: 'https://support.tiktok.com/ko/using-tiktok/exploring-videos/how-tiktok-recommends-content',
  }],
  retail: [{
    label: '서울신문 · 유행 포착 사흘 뒤 진열대로 · 2026.04.03',
    url: 'https://www.seoul.co.kr/news/economy/distribution/2026/04/03/20260403032001',
  }],
};

const insightEvidence = {
  impact: [
    {
      title: '소비자 · 구매자의\n기대와 피로',
      image: 'images/item/trash-poster-b.png',
      alt: '소비자 관점 아이템 이미지',
      detail: '-소외될까봐 참여하는 심리\n\n-물품을 구하기 위한 시간과 추가 지출\n\n엠브레인 트렌드모니터의 2026년 조사에서 전국 만 13~59세 남녀 1,000명 중 79.0%는 디저트 트렌드가 너무 빠르게 바뀐다고 답했습니다. 58.7%는 유행 디저트를 먹어보고 싶다고 답했고, 50.8%는 SNS 유행 디저트를 근처에서 판매하면 구매해 먹어본다고 답했습니다.',
      additional: '유행에서 소외될까 봐 참여하는 심리가 작용할 수 있습니다. 이는 조사 응답을 바탕으로 한 해석입니다.\n먹태깡 취재에서는 품절로 여러 편의점을 찾아다닌 구매 후기와 정가보다 1,000~2,000원 비싼 웃돈 거래가 보도됐습니다. 찾아다니는 시간과 추가 지출이 생길 수 있음을 보여주는 사례입니다.',
      source: '조사 기간: 2026년 1월 13~16일. 비율은 해당 조사 응답자 기준입니다.',
      sources: evidenceSources.consumer,
    },
    {
      title: '소상공인\n·\n관심 이후의 운영',
      image: 'images/item/trash-poster-a.png',
      alt: '가게 안내지를 그린 프로젝트 이미지',
      detail: '-관심 감소 이후의 운영 부담과 빠른 재고 변화\n\n-폐업·업종 변경\n\n탕후루 업종 사례에서 2023년 신규 매장은 1,352곳으로 보도됐습니다. BC카드 가맹점 매출 지수는 2023년 9월 정점 이후 하락했습니다.',
      additional: '관심이 줄어든 뒤에도 재고·임대료 등 운영 부담이 이어질 수 있고, 폐업이나 업종 변경 사례가 보도됐습니다. 탕후루 가게 폐업은 2024년 1월 11곳, 2월 16곳, 3월 28곳, 4월 49곳, 5월 43곳으로 집계됐고, 6월은 17일까지 34곳입니다.',
      source: '탕후루 업종의 개점·폐업 및 매출 변화 사례입니다. 개별 점포의 폐업 원인을 유행 하나로 단정하지 않습니다.',
      sources: evidenceSources.merchant,
    },
    {
      title: '환경과 지역 사회',
      images: [
        { src: 'images/item/trash-plastic-cup.png', alt: '버려진 플라스틱 컵 이미지' },
        { src: 'images/item/trash-stick-a.png', alt: '꼬치 막대 프로젝트 이미지' },
      ],
      detail: '-무단투기와 폐기물 증가\n\n-청소 · 환경 부담\n\n2023년 홍대와 대구 동성로 현장 보도에서 버려진 탕후루 꼬치와 컵, 꼬치 분리·수거의 어려움이 확인됐습니다.',
      additional: '국민일보는 홍대 인근에 버려진 꼬치와 종이컵, 끈적한 설탕 시럽과 개미·날파리 문제를 현장 취재했습니다. 탕후루를 판매하지 않는 주변 상인도 쓰레기를 수시로 치워야 하는 상황이 보도됐습니다.',
      source: '현장 취재 사례이며 전국 쓰레기 배출량이나 청소 비용으로 일반화하지 않습니다.',
      sources: evidenceSources.environment,
    },
  ],
  closure: [
    {
      title: '영업 종료 이미지',
      image: 'images/shops/hpc-orange-cs-close.png',
      beforeImage: 'images/shops/hpc-orange-cs-open.png',
      alt: '실제 점포 사진이 아닌 시뮬레이션용 영업 종료 편의점 이미지',
      detail: '이 그림은 시뮬레이션용 상태 이미지이며 실제 매장 사진이나 특정 점포의 폐업 기록이 아닙니다. 실제 업종 사례는 탕후루 매장의 개·폐업 보도를 참고하세요.',
      source: '이미지 출처: 프로젝트 시뮬레이션 에셋. 보도 자료는 그림 속 매장과 무관한 탕후루 업종 사례입니다.',
      sources: [
        { label: '시뮬레이션용 이미지 파일 (실제 매장 사진 아님)', url: 'images/shops/hpc-orange-cs-close.png' },
        ...evidenceSources.merchant,
      ],
    },
    {
      title: '품절 이미지',
      image: 'images/shops/hpc-green-cs-soldout.png',
      beforeImage: 'images/shops/hpc-green-cs-open.png',
      alt: '실제 점포 사진이 아닌 시뮬레이션용 품절 편의점 이미지',
      detail: '이 그림은 시뮬레이션용 품절 상태 이미지입니다. 품절을 실제 폐업이나 특정 점포 사례로 해석하지 않습니다.',
      source: '이미지 출처: 프로젝트 시뮬레이션 에셋. 보도 자료는 그림 속 매장과 무관한 탕후루 업종 사례입니다.',
      sources: [
        { label: '시뮬레이션용 이미지 파일 (실제 매장 사진 아님)', url: 'images/shops/hpc-green-cs-soldout.png' },
        ...evidenceSources.merchant,
      ],
    },
    {
      title: '영업 종료 이미지',
      image: 'images/dubaichoco/dubaichoco-bakery-close.png',
      beforeImage: 'images/dubaichoco/dubaichoco-bakery-open.png',
      alt: '실제 점포 사진이 아닌 시뮬레이션용 베이커리 영업 종료 이미지',
      detail: '이 그림은 시뮬레이션용 상태 이미지이며 실제 베이커리나 특정 점포의 폐업을 묘사하지 않습니다. 실제 업종 사례는 탕후루 매장의 개·폐업 보도에서 확인할 수 있습니다.',
      source: '이미지 출처: 프로젝트 시뮬레이션 에셋. 보도 자료는 그림 속 매장과 무관한 탕후루 업종 사례입니다.',
      sources: [
        { label: '시뮬레이션용 이미지 파일 (실제 매장 사진 아님)', url: 'images/dubaichoco/dubaichoco-bakery-close.png' },
        ...evidenceSources.merchant,
      ],
    },
    {
      title: '할인 판매 이미지',
      image: 'images/dubaichoco/dubaichoco-cafe-sale.png',
      beforeImage: 'images/dubaichoco/dubaichoco-cafe-open.png',
      alt: '실제 점포 사진이 아닌 시뮬레이션용 할인 판매 카페 이미지',
      detail: '이 그림은 시뮬레이션용 할인 상태 이미지이며 실제 특정 카페의 가격이나 판매 상황을 나타내지 않습니다.',
      source: '이미지 출처: 프로젝트 시뮬레이션 에셋. 실제 매장 사례와는 별개의 그림입니다.',
      sources: [
        { label: '시뮬레이션용 이미지 파일 (실제 매장 사진 아님)', url: 'images/dubaichoco/dubaichoco-cafe-sale.png' },
      ],
    },
  ],
  remnant: [
    {
      title: '거리의 포장 흔적',
      image: 'images/item/trash-plastic.png',
      alt: '거리 포장 흔적을 표현한 프로젝트 이미지',
      detail: '개별 포장과 장식적인 포장이 늘면서 일회용 플라스틱 용기와 비닐도 생활 폐기물로 쌓입니다.\n환경부와 관련 업계는 포장·배달 용기 사용을 줄이기 위한 협약을 맺기도 했습니다.',
      source: '현장 보도 사례이며 전국 배출량이나 청소 비용을 뜻하지 않습니다.',
      sources: [evidenceSources.environment[2]],
    },
    {
      title: '플라스틱 컵',
      image: 'images/item/trash-plastic-cup.png',
      alt: '플라스틱 컵을 표현한 프로젝트 이미지',
      detail: '유동 인구가 많은 성수동 연무장길에서는 플라스틱 음료 컵이 거리 곳곳에 버려지는 문제가 보도됐습니다.\n성동구는 무단 투기를 줄이기 위해 컵 전용 수거함을 설치했습니다.',
      source: '현장 취재 사례입니다.',
      sources: [evidenceSources.environment[0]],
    },
    {
      title: '꼬치',
      image: 'images/item/trash-stick-a.png',
      alt: '탕후루 꼬치를 표현한 프로젝트 이미지',
      detail: '대구 동성로 환경미화원이 꼬치에 찔린 경험과 꼬치를 분리·수거하는 어려움을 전한 현장 보도가 있습니다.\n탕후루 판매점의 꼬치 수거함 설치와 인근 상점의 ‘노탕후루존’이 생기기도 했습니다.',
      source: '현장 취재 내용이며 전국 청소 인력의 경험이나 비용으로 확대하지 않습니다.',
      sources: [evidenceSources.environment[0], evidenceSources.environment[1]],
    },
    {
      title: '수거함과 거리 안내',
      image: 'images/item/trash-poster-a.png',
      alt: '거리 안내지를 표현한 프로젝트 이미지',
      detail: '유행 업종의 가게가 빠르게 늘었다가 사라진 사례는 탕후루뿐이 아닙니다.\n연합뉴스는 서울의 대만식 카스텔라 전문점 122곳 중 84곳이 폐업하거나 업종을 바꾼 것으로 보도했습니다.\n가게에 남은 임대·양도 안내와 홍보물은 이런 상권 변화의 흔적이 될 수 있습니다.',
      source: '보도에 나온 현장 사례로, 모든 매장이나 지역의 상황을 뜻하지 않습니다.',
      sources: [evidenceSources.environment[0], evidenceSources.environment[2]],
    },
  ],
  speed: [
    {
      title: '01 · 숏폼·SNS 노출',
      detail: '인스타, 릴스, 틱톡 등 숏폼 플랫폼은 15초 내외의 강렬한 비주얼(ASM, 먹방, 챌린지)이 많습니다.\n알고리즘은 최신 화제성 콘텐츠를 상단에 즉각 집약시키서 유행의 전파 속도가 과거와 비교할 수 없을 정도로 빨라졌습니다.\n\n이로 인해서 콘텐츠 생산·소비 증가와 새로움에 대한 경쟁이 심화되며, 유행의 수명은 짧아지고 있습니다.\n또한 추천 시스템이 새로운 콘텐츠를 발견하는 경로가 되고, 상품이 먹거리이면서 게시할 콘텐츠가 되었습니다.',
    },
    {
      title: '02 · 소액 소비를 통한 즉각적 감정 보상',
      detail: '몇천 원대 디저트나 소품은 고가 상품보다 구매 부담이 낮습니다.\n불확실한 경제와 사회적 상황 속에서 적은 비용으로 즉각적이고 일시적인 기분 전환과 만족감을 사려는 심리가 짧은 소비를 부추깁니다.\n이러한 마음이 가벼운 소비로 이어지게 되어 현재와 같은 유행의 빠른 순환을 만들고 있습니다.',
    },
    {
      title: '03 · 빠른 모방과 생산',
      detail: '서울신문은 유통업계가 검색 포털·SNS 언급량을 살피고, 일부 상품을 짧은 기간 안에 기획·출시한 사례를 보도했습니다.\n기업은 빠른 변화에 맞춰 다음 상품을 준비함으로써 계속해서 유행이 순환하는 구조가 만들어집니다.',
    },
    {
      title: '04 · 경험 인증과 SNS 공유',
      detail: '유행 소비는 제품을 즐기는 데서 나아가, 직접 경험했다는 사실을 사진이나 영상으로 기록해 SNS에 공유하는 활동으로 이어지기도 합니다.\n소비가 ‘맛보기’와 ‘경험 인증’을 함께 위한 행동이 되는 것입니다.',
    },
  ],
};

const lifecycleStages = [
  { title: '등장', copy: '제품 출시 시기와 유행 시기는 다를 수 있음' },
  { title: '확산', copy: 'SNS·숏폼·추천 노출은 가능한 경로' },
  { title: '관심 정점', copy: '검색어 추이 분석에서 비교한 정점' },
  { title: '관심 하락', copy: '검색 관심도 하락 흐름을 기준으로 구분' },
];
const durationPhaseData = {
  hpc: {
    emergence: { year: 2014, source: '연합뉴스 2014.11.03 출시·품귀 보도' },
    diffusion: { year: 2014, source: '연합뉴스 2014.11.03 출시 후 매출 보도' },
    peak: null,
    decline: { year: 2016, source: '연합뉴스 2016.07.07 관심 감소 보도' },
  },
  buldak: {
    emergence: { year: 2012, source: '연합뉴스 2023.12.09 출시 연도 확인' },
    diffusion: { year: 2014, source: '연합뉴스 2023.12.09 챌린지 확산 회고' },
    peak: null,
    decline: null,
  },
  macaron: {
    emergence: null,
    diffusion: { year: 2019, source: '연합뉴스 2019.01.24 뚱카롱 SNS 열풍 보도' },
    peak: null,
    decline: null,
  },
  malatang: {
    emergence: null,
    diffusion: { year: 2019, source: '요기요 판매 업소·주문 증가 보도' },
    peak: null,
    decline: null,
  },
  breadnsticker: {
    emergence: { year: 2022, source: '연합뉴스 2022.03.03 재출시 보도' },
    diffusion: { year: 2022, source: '재출시 1주일 150만 개 판매 보도' },
    peak: null,
    decline: null,
  },
  tanghulu: {
    emergence: { year: 2023, source: 'BC카드 매출 증가 보도' },
    diffusion: { year: 2023, source: 'BC카드 매출 증가 보도' },
    peak: { year: 2023, source: 'BC카드 2023년 9월 매출 정점 보도' },
    decline: { year: 2024, source: 'BC카드 정점 후 매출 하락 보도' },
  },
  dubaichoco: {
    emergence: { year: 2024, source: '연합뉴스 2024.07.08 편의점 출시 보도' },
    diffusion: { year: 2024, source: '초도 물량 20만 개 소진 보도' },
    peak: { year: 2024, source: '출시 직후 품절·오픈런 보도' },
    decline: { year: 2024, source: '검색 관심도 추이 분석' },
  },
  mochi: {
    emergence: null,
    diffusion: { year: 2026, source: '뉴시스 2026.09.09 판매·대기 보도' },
    peak: null,
    decline: null,
  },
  chocomochi: {
    emergence: null,
    diffusion: { year: 2026, source: '뉴시스 2026.10.10 매장 대기·검색량 보도' },
    peak: null,
    decline: null,
  },
};

const durationPhaseMeta = [
  { key: 'emergence', label: '등장기' },
  { key: 'diffusion', label: '확산기' },
  { key: 'peak', label: '정점기' },
  { key: 'decline', label: '하락기' },
];

const shopRecords = trends.flatMap((trend, trendIndex) =>
  trend.shops.map((store, shopIndex) => ({
    ...store,
    trendIndex,
    shopIndex,
    closeClickCount: 0,
    state: store.initialState || 'open',
    visited: false,
    element: null,
    geometry: null,
    worldLeft: 0,
    worldRight: 0,
  })),
);

function createShopButtons() {
  shops = shopRecords.map((store) => {
    const button = document.createElement('button');
    button.className = `shop shop-trend-${store.trendIndex + 1} shop-${store.shopIndex + 1}`;
    button.type = 'button';
    button.dataset.trendIndex = String(store.trendIndex);
    button.dataset.shopIndex = String(store.shopIndex);
    button.dataset.shop = String(store.shopIndex);
    button.disabled = true;
    button.hidden = true;

    const image = document.createElement('img');
    image.alt = '';
    image.draggable = false;
    button.append(image);

    const status = document.createElement('span');
    status.className = 'shop-status';
    status.setAttribute('aria-live', 'polite');
    button.append(status);

    store.element = button;
    shopWorld.append(button);
    return button;
  });
}

const secondQuestions = [
  '마지막 기회야. 구매할까?',
  '정말 그냥 지나칠까?',
  '한 번쯤 경험해볼까?',
];
const experienceScenes = [
  '사진을 찍어 SNS에 올렸다.\n댓글이 많이 달렸다!',
  '맛을 보니 왜 유행한지 알겠다!',
  'SNS에 자랑했다.\n좋아요를 많이 받았다!',
  '친구들에게 나도 샀다고 자랑했다!\n친구들이 부러워한다.',
];

let selectedCharacter = '';
let selectedCard = null;
let playerWorldX = 0;
let cameraX = 0;
let cloudDriftDistance = 0;
let movementDirection = 0;
let walkFrame = 0;
let walkFrameElapsed = 0;
let lastFrameTime = 0;
let activePrompt = -1;
let activeShops = [];
let activeShopElements = [];
let currentTrendIndex = 0;
let promptKind = '';
let promptStartedAt = 0;
let promptDuration = 0;
let secondPromptUsed = false;
let sceneBusy = false;
let messageDeadline = 0;
let messageCallback = null;
let resultTimer = 0;
let resultCallback = null;
let noticeDeadline = 0;
let shopRetirementDeadline = 0;
let breadStickerPurpleCloseDeadline = 0;
let sceneWidth = window.innerWidth;
let sceneHeight = window.innerHeight;
let insightPanels = [];
let currentInsightIndex = 0;
let summarySequenceTimers = [];
let transitionPointerStartY = null;
let insightEntryWheelAccumulator = 0;
let insightEntryWheelResetTimer = 0;
let insightEntryTransitionActive = false;
let timelineWheelLocked = false;
let insightWheelLocked = false;
let insightWheelResetTimer = 0;
let insightWheelAccumulator = 0;
let insightWheelAccumulatorTimer = 0;
let insightWheelCooldownUntil = 0;
let insightPointerStartIndex = 0;
let timelineWheelResetTimer = 0;
let timelinePointerStartX = null;
let timelinePointerStartY = null;
let insightTouchScrollTarget = null;
let simulationWheelTimer = 0;
const heldKeys = new Set();

function showScreen(screenToShow, screenToHide) {
  screenToHide.hidden = true;
  screenToShow.hidden = false;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function makeParallaxTiles() {
  parallaxLayers.forEach((layer) => {
    const imagePath = layer.classList.contains('city-layer')
      ? 'images/background/be-move-street-city.png'
      : layer.classList.contains('forest-layer')
        ? 'images/background/bg-move-street-forest.png'
        : 'images/background/bg-move-street-only.png';
    for (let index = 0; index < 4; index += 1) {
      const tile = document.createElement('img');
      tile.className = `parallax-tile${index % 2 ? ' is-mirrored' : ''}`;
      tile.src = imagePath;
      tile.alt = '';
      tile.setAttribute('aria-hidden', 'true');
      tile.dataset.tile = String(index);
      layer.append(tile);
    }
  });
}

function refreshSize() {
  const previousWidth = sceneWidth;
  sceneWidth = simulationScreen.clientWidth || window.innerWidth;
  sceneHeight = simulationScreen.clientHeight || window.innerHeight;
  if (previousWidth > 0 && sceneWidth !== previousWidth) {
    playerWorldX *= sceneWidth / previousWidth;
    cloudImages.forEach((cloud) => {
      cloud.dataset.startX = String(Number(cloud.dataset.startRatio || 0.1) * sceneWidth);
    });
  }
  renderScene();
}

function currentTrend() {
  return trends[currentTrendIndex];
}

function applyShopGeometry(button, store) {
  const image = button.querySelector('img');
  const asset = store.images[store.state];
  const [left, , right, bottom] = asset.bounds;
  const contentWidth = right - left + 1;
  const scale = store.geometry.scale;
  image.style.position = 'absolute';
  image.style.width = `${asset.width * scale}px`;
  image.style.height = `${asset.height * scale}px`;
  image.style.left = `${(store.geometry.width - contentWidth * scale) / 2 - left * scale}px`;
  image.style.bottom = `${-(asset.height - bottom - 1) * scale}px`;
  image.style.maxWidth = 'none';
  image.style.objectFit = 'fill';
}

function layoutShopWorld() {
  const shopGap = (sceneWidth <= 620
    ? Math.max(9, Math.min(sceneWidth * 0.03, 16))
    : Math.max(15, Math.min(sceneWidth * 0.025, 30))) * SHOP_DISPLAY_SCALE;
  let nextShopLeft = sceneWidth * 0.03 * SHOP_DISPLAY_SCALE;

  trends.forEach((_, trendIndex) => {
    const trendStores = shopRecords.filter((store) => store.trendIndex === trendIndex);
    trendStores.forEach((store) => {
      const button = store.element;
      const assets = Object.values(store.images);
      const maxContentWidth = Math.max(...assets.map((asset) => asset.bounds[2] - asset.bounds[0] + 1));
      const maxContentHeight = Math.max(...assets.map((asset) => asset.bounds[3] - asset.bounds[1] + 1));
      const scale = Math.min(
        (sceneHeight * store.heightRatio) / maxContentHeight,
        (sceneWidth * store.widthRatio) / maxContentWidth,
      ) * SHOP_DISPLAY_SCALE;
      store.geometry = {
        scale,
        width: maxContentWidth * scale,
        height: maxContentHeight * scale,
      };
      button.style.width = `${store.geometry.width}px`;
      button.style.height = `${store.geometry.height}px`;
      applyShopGeometry(button, store);
      store.worldLeft = nextShopLeft;
      store.worldRight = nextShopLeft + store.geometry.width;
      button.dataset.worldX = String((store.worldLeft + store.worldRight) / 2);
      nextShopLeft = store.worldRight + shopGap;
    });
  });
}

function getWorldBoundary() {
  const unlockedStores = shopRecords.filter(
    (store) => store.trendIndex <= currentTrendIndex,
  );
  const lastUnlockedStore = unlockedStores[unlockedStores.length - 1];
  if (!lastUnlockedStore) {
    throw new Error(`Missing shops for trend ${currentTrendIndex}`);
  }
  return lastUnlockedStore.worldRight + sceneWidth * 0.3;
}

function positionClouds() {
  cloudImages.forEach((cloud) => {
    const startX = Number(cloud.dataset.startX || parseFloat(cloud.style.left) || 0);
    const width = cloud.getBoundingClientRect().width || sceneWidth * 0.2;
    const cameraSpeed = Number(cloud.dataset.cloudSpeed || 0.06);
    const span = sceneWidth + width;
    const x = ((startX - cameraX * cameraSpeed - cloudDriftDistance) % span + span) % span - width;
    cloud.style.left = `${x}px`;
  });
}

function renderScene() {
  layoutShopWorld();
  const targetScreenX = sceneWidth * 0.68;
  const maxCameraX = Math.max(0, getWorldBoundary() - sceneWidth - 2);
  const maxPlayerWorldX = maxCameraX + targetScreenX;
  playerWorldX = Math.max(sceneWidth * 0.04, Math.min(maxPlayerWorldX, playerWorldX));
  cameraX = Math.max(0, Math.min(maxCameraX, playerWorldX - targetScreenX));
  shopRecords.forEach((store) => {
    store.element.style.left = `${store.worldLeft - cameraX}px`;
  });
  const playerScreenX = Math.max(0, Math.min(sceneWidth, playerWorldX - cameraX));
  simulationCharacter.style.left = `${playerScreenX}px`;
  simulationCharacter.style.transform = `translateX(-50%) scaleX(${movementDirection < 0 ? -1 : 1})`;

  parallaxLayers.forEach((layer) => {
    const depth = Number(layer.dataset.depth || 1);
    const offset = (cameraX * depth) % (sceneWidth * 2);
    [...layer.querySelectorAll('.parallax-tile')].forEach((tile) => {
      tile.style.left = `${Number(tile.dataset.tile) * sceneWidth - offset}px`;
    });
  });

  positionClouds();
}

function setShopImage(store, state) {
  const asset = store.images[state];
  if (!asset) {
    throw new Error(`Missing ${state} image for ${store.name}`);
  }
  const button = store.element;
  store.state = state;
  button.dataset.state = state;
  button.setAttribute('aria-label', `${store.name}, ${shopStateLabel(state)} 가게 선택`);
  const image = button.querySelector('img');
  image.src = asset.src;
  image.alt = asset.alt;
  applyShopGeometry(button, store);
}

function shopStateLabel(state) {
  return {
    open: '영업 중',
    soldout: '품절',
    closed: '영업 종료',
    sale: '할인 중',
  }[state] || '영업 종료';
}

function getRetiredShopState(store) {
  if (store.initialState === 'soldout' && store.visited && store.images.closed) return 'closed';
  if (store.trendIndex === 0) {
    return store.shopIndex === 0 ? 'closed' : 'soldout';
  }
  if (store.completionState === 'soldout' && store.images.soldout) return 'soldout';
  if (store.completionState === 'closed' && store.images.closed) return 'closed';
  if (store.images.closed) return 'closed';
  if (store.images.soldout) return 'soldout';
  if (store.images.sale) return 'sale';
  return store.state;
}

function retireShop(store) {
  setShopImage(store, getRetiredShopState(store));
  store.visited = true;
  store.element.disabled = true;
  store.element.setAttribute('aria-disabled', 'true');
}

function retireTrendShops() {
  activeShops.forEach((store) => {
    retireShop(store);
    store.element.disabled = false;
    store.element.setAttribute('aria-disabled', 'false');
  });
}

function completeShopSelection(index) {
  const store = activeShops[index];
  if (!store || store.visited) return;
  retireShop(store);
}

function startShopRetirementWait() {
  sceneBusy = false;
  movementDirection = 0;
  setCharacterSprite('still');
  if (!hasAvailableOpenShop()) {
    advanceTrend();
    return;
  }

  const wait = SHOP_RETIREMENT_WAIT_MS[currentTrend().id];
  if (wait === undefined) {
    throw new Error(`Missing shop retirement wait for ${currentTrend().id}`);
  }
  shopRetirementDeadline = performance.now() + wait;
}

function finishShopRetirementWait() {
  if (!shopRetirementDeadline || activePrompt >= 0 || sceneBusy) return;
  shopRetirementDeadline = 0;
  activeShops.forEach((store) => {
    if (store.state === 'open' && !store.visited) retireShop(store);
  });
  advanceTrend();
}

function configureTrend(index) {
  currentTrendIndex = index;
  shopRetirementDeadline = 0;
  const trend = currentTrend();
  breadStickerPurpleCloseDeadline = trend.id === 'breadnsticker'
    ? performance.now() + 3_000
    : 0;
  const options = choiceOptions[trend.id];
  if (!options) {
    throw new Error(`Missing choice options for ${trend.id}`);
  }
  activeShops = shopRecords.filter((store) => store.trendIndex === index);
  activeShopElements = activeShops.map((store) => store.element);
  shopRecords.forEach((store) => {
    const button = store.element;
    const isCurrent = store.trendIndex === index;
    const isLockedFuture = store.trendIndex > index;
    button.hidden = isLockedFuture;
    button.disabled = isLockedFuture || (isCurrent && store.visited);
    button.setAttribute(
      'aria-disabled',
      String(isLockedFuture || (isCurrent && store.visited)),
    );
    if (button.hidden) return;
    const stateLabel = shopStateLabel(store.state);
    button.setAttribute('aria-label', `${store.name}, ${stateLabel} 가게 선택`);
    button.dataset.state = store.state;
    const asset = store.images[store.state];
    const image = button.querySelector('img');
    image.src = asset.src;
    image.alt = asset.alt;
    button.querySelector('.shop-status').textContent = '';
  });
  shopWorld.setAttribute('aria-label', `${trend.name} 구간까지 열린 거리`);
  sceneLabel.textContent = options.year;
  sceneLabel.dataset.trendId = trend.id;
  sceneLabel.dataset.userId = options.userId || trend.id;
  shopInstruction.textContent = '원하는 가게를 클릭하세요!';
  choiceItem.src = trend.items[0].src;
  choiceItem.alt = trend.items[0].alt;
  choiceOverlay.hidden = true;
  choiceOverlay.classList.remove('is-urgent');
  choiceResult.hidden = true;
  choiceActions.hidden = false;
  choiceTimerRow.hidden = false;
  activePrompt = -1;
  promptKind = '';
  promptDuration = 0;
  secondPromptUsed = false;
  sceneBusy = false;
  messageDeadline = 0;
  messageCallback = null;
  resultTimer = 0;
  resultCallback = null;
  noticeDeadline = 0;
  choiceResult.hidden = true;
}

function configureScene() {
  playerWorldX = sceneWidth * 0.23;
  cameraX = 0;
  breadStickerPurpleCloseDeadline = 0;
  simulationScreen.classList.remove('is-complete');
  endTransition.hidden = true;
  insightScreen.hidden = true;
  shopRecords.forEach((store) => {
    const initialState = store.initialState || 'open';
    const initialAsset = store.images[initialState] || store.images.open;
    if (!initialAsset) {
      throw new Error(`Missing ${initialState} image for ${store.name}`);
    }
    store.closeClickCount = 0;
    store.state = initialState;
    store.visited = false;
    store.element.dataset.state = initialState;
    const image = store.element.querySelector('img');
    image.src = initialAsset.src;
    image.alt = initialAsset.alt;
  });
  const cloudStartRatios = [0.07, 0.68, 0.35, 0.82];
  cloudImages.forEach((cloud, index) => {
    cloud.dataset.startRatio = String(cloudStartRatios[index] || 0.1);
    cloud.dataset.startX = String(sceneWidth * Number(cloud.dataset.startRatio));
    cloud.style.left = `${Number(cloud.dataset.startX)}px`;
  });
  cloudDriftDistance = 0;
  movementDirection = 0;
  heldKeys.clear();
  configureTrend(0);
  renderScene();
  setCharacterSprite('still');
}

function setCharacterSprite(type) {
  const sprite = characterSprites[selectedCharacter];
  if (!sprite) return;
  simulationCharacter.src = type === 'walk' ? sprite.walk : sprite.still;
  simulationCharacter.classList.add('is-visible');
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function renderEvidenceButtons(kind) {
  return insightEvidence[kind].map((item, index) => {
    const itemImages = item.images ?? [{ src: item.image, alt: item.alt }];
    const overlapClass = kind === 'impact' && itemImages.length > 1 ? ' has-overlap' : '';
    const art = item.beforeImage
      ? `
        <span class="evidence-art closure-transition-art">
          <img src="${item.beforeImage}" alt="시뮬레이션용 영업 중 상태 이미지" loading="lazy" />
          <span class="closure-transition-arrow" aria-hidden="true">→</span>
          <img src="${item.image}" alt="${item.alt}" loading="lazy" />
        </span>
      `
      : `
        <span class="evidence-art${overlapClass}">
          ${itemImages.map((image) => `<img src="${image.src}" alt="${image.alt}" loading="lazy" />`).join('')}
        </span>
      `;
    const text = kind === 'remnant'
      ? ''
      : `
        <span class="evidence-choice-title">${item.title}</span>
        <span class="evidence-choice-hint">자세히 보기 <span aria-hidden="true">→</span></span>
      `;
    return `
      <button
        class="evidence-choice"
        type="button"
        data-insight-kind="${kind}"
        data-insight-index="${index}"
        aria-label="${item.title} 정보 보기"
        aria-pressed="false"
      >
        ${art}
        ${text}
      </button>
    `;
  }).join('');
}

function renderEvidencePanel(kind) {
  return `
    <div class="evidence-layout" data-evidence-panel="${kind}">
      <div class="evidence-list" role="group" aria-label="선택 가능한 관점">
        ${renderEvidenceButtons(kind)}
      </div>
      <aside class="evidence-detail" aria-live="polite" aria-atomic="true">
        <p class="detail-overline">선택한 관점</p>
        <h2 data-evidence-title></h2>
        <p class="detail-copy" data-evidence-copy></p>
        <p class="detail-source" data-evidence-source></p>
        <div class="detail-source-links" data-evidence-links aria-label="자료 출처"></div>
      </aside>
    </div>
  `;
}

function buildTimelinePanel() {
  const timelineCards = timelineItems.map((item, itemIndex) => {
    const itemImages = item.images ?? (item.image ? [item.image] : []);
    const sparkles = Array.from({ length: 4 }, () =>
      '<img src="images/sparkle-particle.svg" alt="" />',
    ).join('');
    return `
      <article
        class="timeline-card${itemIndex === 0 ? ' is-active' : ''}"
        data-timeline-index="${itemIndex}"
        aria-current="${itemIndex === 0 ? 'true' : 'false'}"
        role="button"
        tabindex="0"
        aria-label="${item.displayName} 항목으로 이동"
      >
        <span class="timeline-point" aria-hidden="true"></span>
        ${itemImages.length ? `
          <div class="timeline-art${itemImages.length > 1 ? ' has-multiple-items' : ''}">
            ${itemImages.map((image) => `<img src="${image}" alt="${item.displayName}" loading="lazy" />`).join('')}
            <span class="timeline-sparkles" aria-hidden="true">${sparkles}</span>
          </div>
        ` : ''}
        <div class="timeline-copy">
          <p class="timeline-year">${item.year}</p>
          <h2>${item.displayName}</h2>
          <p>${item.description}</p>
          <div class="timeline-sources" aria-label="${item.displayName} 출처">
            ${item.sources.map((source) => `
              <a href="${source.url}" target="_blank" rel="noopener noreferrer">
                출처: ${source.label} ↗
              </a>
            `).join('')}
          </div>
        </div>
      </article>
    `;
  }).join('');
  const timelineShops = shopRecords.map((store, index) => {
    const asset = store.images.open;
    return `
      <img
        class="timeline-shop"
        data-timeline-shop-index="${index}"
        src="${asset.src}"
        alt=""
        aria-hidden="true"
        style="aspect-ratio: ${asset.width} / ${asset.height}"
      />
    `;
  }).join('');

  return `
    <section
      class="insight-panel timeline-panel"
      data-insight-title="유행 아이템 시간선"
      aria-label="시간순으로 이어지는 유행 아이템 시간선"
    >
      <div class="timeline-street" aria-hidden="true">
        <div class="timeline-parallax timeline-city" data-parallax-depth="0.18"></div>
        <div class="timeline-parallax timeline-forest" data-parallax-depth="0.45"></div>
        <div class="timeline-parallax timeline-sidewalk" data-parallax-depth="1"></div>
        <div class="timeline-shop-row">${timelineShops}</div>
      </div>
      <div class="insight-panel-content">
        <div class="timeline-heading">
          <p class="insight-scene-kicker">01 · 유행 아이템 시간선 · ${timelineItems.length}개 사례</p>
          <h1>거리 위에 이어진 유행들</h1>
          <p class="insight-lead">
            시기와 확산 요인은 보도에서 확인한 사례만 표시했습니다. 각 아이템의 출처를 확인할 수 있습니다.
          </p>
          <p class="insight-source-note">
            연도는 제품 출시와 유행 확산 시기를 구분해 적었습니다.
          </p>
        </div>
        <div class="timeline-cards">${timelineCards}</div>
      </div>
      <p class="timeline-navigation-hint">스크롤하거나 아이템을 클릭해 이동할 수 있어요</p>
    </section>
  `;
}

function layoutTimelinePanel() {
  const panel = insightTrack.querySelector('.timeline-panel');
  if (!panel) return;
  const content = panel.querySelector('.insight-panel-content');
  const shopRow = panel.querySelector('.timeline-shop-row');
  const cards = panel.querySelector('.timeline-cards');
  const firstCard = cards.querySelector('.timeline-card');
  const trackWidth = insightTrack.clientWidth || window.innerWidth;
  const cardWidth = firstCard.getBoundingClientRect().width ||
    Number.parseFloat(window.getComputedStyle(panel).getPropertyValue('--timeline-item-slot')) ||
    Math.min(360, trackWidth);
  const edgeSpace = Math.max(0, (trackWidth - cardWidth) / 2);
  cards.style.paddingInline = `${edgeSpace}px`;
  const panelWidth = Math.ceil(
    Math.max(content.scrollWidth, cards.scrollWidth, shopRow.scrollWidth, insightTrack.clientWidth),
  );
  panel.style.width = `${panelWidth}px`;
  panel.style.flexBasis = `${panelWidth}px`;
}

function updateTimelineFocus() {
  const panel = insightTrack.querySelector('.timeline-panel');
  if (!panel) return;
  const trackCenter = insightTrack.getBoundingClientRect().left + insightTrack.clientWidth / 2;
  const cards = [...panel.querySelectorAll('.timeline-card')];
  let closestIndex = 0;
  let closestDistance = Number.POSITIVE_INFINITY;
  cards.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });
  cards.forEach((card, index) => {
    const active = index === closestIndex;
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-current', String(active));
  });
}

function scrollTimelineToItem(index) {
  const panel = insightTrack.querySelector('.timeline-panel');
  const cards = panel?.querySelectorAll('.timeline-card');
  const card = cards?.[index];
  if (!panel || !card) return;
  const content = panel.querySelector('.insight-panel-content');
  const cardRow = panel.querySelector('.timeline-cards');
  const targetLeft = panel.offsetLeft + content.offsetLeft + cardRow.offsetLeft
    + card.offsetLeft + card.offsetWidth / 2 - insightTrack.clientWidth / 2;
  insightTrack.scrollTo({ left: targetLeft, behavior: 'smooth' });
}

function stepTimeline(direction) {
  const panel = insightTrack.querySelector('.timeline-panel');
  if (!panel || currentInsightIndex !== 0 || timelineWheelLocked) return;
  timelineWheelLocked = true;
  window.clearTimeout(timelineWheelResetTimer);
  timelineWheelResetTimer = window.setTimeout(() => {
    timelineWheelLocked = false;
  }, 520);

  const cards = [...panel.querySelectorAll('.timeline-card')];
  const activeIndex = cards.findIndex((card) => card.classList.contains('is-active'));
  const nextIndex = Math.max(0, Math.min(cards.length - 1, activeIndex + direction));
  if (nextIndex === activeIndex) {
    if (direction > 0 && activeIndex === cards.length - 1) moveInsightTo(1);
    return;
  }
  scrollTimelineToItem(nextIndex);
}

function updateTimelineShopImages() {
  insightTrack.querySelectorAll('.timeline-shop').forEach((image) => {
    const store = shopRecords[Number(image.dataset.timelineShopIndex)];
    const asset = store.images[store.state] || store.images.open;
    image.src = asset.src;
    image.style.aspectRatio = `${asset.width} / ${asset.height}`;
  });
  layoutTimelinePanel();
}

function updateTimelineParallax() {
  const panel = insightTrack.querySelector('.timeline-panel');
  if (!panel) return;
  const scrollLeft = insightTrack.scrollLeft;
  panel.querySelectorAll('[data-parallax-depth]').forEach((layer) => {
    const depth = Number(layer.dataset.parallaxDepth);
    layer.style.backgroundPositionX = `${scrollLeft * (1 - depth)}px`;
  });
}

function stopSummarySequence(panel) {
  if (!panel) return;
  summarySequenceTimers.forEach((timer) => window.clearTimeout(timer));
  summarySequenceTimers = [];
  panel.classList.remove('is-summary-sequence-active');
  panel.querySelectorAll('[data-summary-line]').forEach((line) => {
    line.classList.remove('is-visible');
    line.setAttribute('aria-hidden', 'true');
  });
  const replayButton = panel.querySelector('#insight-replay');
  if (replayButton) {
    replayButton.classList.remove('is-visible');
    replayButton.disabled = true;
    replayButton.setAttribute('aria-hidden', 'true');
  }
  panel.querySelector('.summary-easteregg-wrap')?.classList.remove('is-visible');
  closeSummaryEasteregg(panel);
}

function startSummarySequence(panel) {
  if (!panel || panel.classList.contains('is-summary-sequence-active')) return;
  stopSummarySequence(panel);

  const [firstLine, secondLine, finalLine] = panel.querySelectorAll('[data-summary-line]');
  const replayButton = panel.querySelector('#insight-replay');
  if (!firstLine || !secondLine || !finalLine || !replayButton) return;

  const showLine = (line) => {
    line.removeAttribute('aria-hidden');
    line.classList.add('is-visible');
  };
  const hideLine = (line) => {
    line.classList.remove('is-visible');
    line.setAttribute('aria-hidden', 'true');
  };
  const schedule = (delay, callback) => {
    summarySequenceTimers.push(window.setTimeout(callback, delay));
  };

  panel.classList.add('is-summary-sequence-active');
  showLine(firstLine);
  schedule(3_300, () => hideLine(firstLine));
  schedule(4_500, () => showLine(secondLine));
  schedule(7_800, () => hideLine(secondLine));
  schedule(9_000, () => showLine(finalLine));
  schedule(12_300, () => {
    replayButton.disabled = false;
    replayButton.removeAttribute('aria-hidden');
    replayButton.classList.add('is-visible');
    panel.querySelector('.summary-easteregg-wrap')?.classList.add('is-visible');
  });
}

function closeSummaryEasteregg(panel) {
  if (!panel) return;
  const talk = panel.querySelector('#easteregg-talk');
  const button = panel.querySelector('.summary-easteregg');
  if (talk) talk.hidden = true;
  if (button) {
    button.classList.remove('is-talking');
    button.setAttribute('aria-expanded', 'false');
  }
}

function toggleSummaryEasteregg(panel, button) {
  if (!panel || !button) return;
  const isOpen = button.getAttribute('aria-expanded') === 'true';
  closeSummaryEasteregg(panel);
  if (isOpen) return;

  const talk = panel.querySelector('#easteregg-talk');
  if (!talk) return;
  talk.hidden = false;
  button.classList.add('is-talking');
  button.setAttribute('aria-expanded', 'true');
}

function setEvidenceDetail(panel, kind, index) {
  const item = insightEvidence[kind]?.[index];
  if (!item || !panel) return;
  panel.querySelector('[data-evidence-title]').textContent = item.title;
  panel.querySelector('[data-evidence-copy]').textContent = [item.detail, item.additional]
    .filter(Boolean)
    .join('\n\n');
  panel.querySelector('[data-evidence-source]').textContent = item.source;
  const sourceLinks = panel.querySelector('[data-evidence-links]');
  sourceLinks.replaceChildren();
  (item.sources ?? []).forEach((source) => {
    const link = document.createElement('a');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = `출처: ${source.label} ↗`;
    sourceLinks.append(link);
  });
  panel.querySelectorAll(`[data-insight-kind="${kind}"]`).forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.insightIndex) === index));
  });
}

function buildInsightPanel(title, className, content) {
  return `
    <section class="insight-panel ${className}" data-insight-title="${title}">
      <div class="insight-panel-content">${content}</div>
    </section>
  `;
}

function buildDurationChart() {
  const rows = trends.map((trend, order) => {
    const yearLabel = choiceOptions[trend.id].year;
    const years = yearLabel.match(/\d{4}/g).map(Number);
    return {
      id: trend.id,
      name: trend.name,
      yearLabel,
      yearStart: years[0],
      yearEnd: years[1] ?? years[0],
      phases: durationPhaseData[trend.id] ?? {},
      image: trend.items[0]?.src ?? '',
      order,
    };
  });

  rows.sort((a, b) => a.yearStart - b.yearStart || a.order - b.order);

  const phaseYears = rows.flatMap((row) =>
    Object.values(row.phases)
      .filter(Boolean)
      .map((phase) => phase.year),
  );

  const firstYear = Math.min(
    ...rows.map((row) => row.yearStart),
    ...phaseYears,
  );
  const lastYear = Math.max(
    ...rows.map((row) => row.yearEnd),
    ...phaseYears,
  );
  const yearSpan = Math.max(1, lastYear - firstYear);
  const yearPosition = (year) => 2 + ((year - firstYear) / yearSpan) * 96;
  const yearTicks = [];
  for (let year = firstYear; year <= lastYear; year += 2) yearTicks.push(year);
  if (yearTicks[yearTicks.length - 1] !== lastYear) yearTicks.push(lastYear);

  const rowMarkup = rows.map((row) => {
    const position = yearPosition(row.yearStart);
    const rangeWidth = ((row.yearEnd - row.yearStart) / yearSpan) * 96;
    const phaseMarkers = durationPhaseMeta
      .map((stage) => {
        const phase = row.phases?.[stage.key];
        if (!phase) return '';

        const position = yearPosition(phase.year);

        return `
      <span
        class="duration-phase-point duration-phase-${stage.key}"
        style="left: ${position}%"
        title="${stage.label} · ${phase.year}년 · ${phase.source}"
        aria-hidden="true"
      ></span>
        `;
      })
      .join('');
    return `
      <button
        class="duration-chart-row"
        type="button"
        role="listitem"
        data-duration-year="${row.yearStart}"
        data-duration-summary="${row.name} · 등장 시기 ${row.yearLabel}"
        aria-label="${row.name}, 등장 시기 ${row.yearLabel}"
        aria-pressed="false"
      >
        <span class="duration-row-label">
  <img
    class="duration-row-image"
    src="${row.image}"
    alt=""
    loading="lazy"
  />
  <span class="duration-row-copy">
    <strong>${row.name}</strong>
    <small>${row.yearLabel}</small>
  </span>
</span>
        <span class="duration-year-track" aria-hidden="true">
          ${yearTicks.map((year) => `
            <span
              class="duration-year-gridline"
              style="left: ${yearPosition(year)}%"
            ></span>
          `).join('')}
          ${phaseMarkers}
        </span>
      </button>
    `;
  }).join('');
  const axisMarkup = yearTicks.map((year) => `
    <span class="duration-year-tick" style="left: ${yearPosition(year)}%">
      ${year}
    </span>
  `).join('');

  return `
    <div class="duration-legend" role="list" aria-label="유행 단계 범례">
      ${lifecycleStages.map((stage, index) => {
        const phase = ['emergence', 'diffusion', 'peak', 'decline'][index];
        const label = ['등장기', '확산', '정점기', '하락기'][index];
        return `
          <div class="duration-legend-item duration-legend-${phase}" role="listitem">
            <span class="duration-phase-marker" aria-hidden="true"></span>
            <span class="duration-legend-copy">
              <strong>${label}</strong>
              <small>${stage.copy}</small>
            </span>
          </div>
        `;
      }).join('')}
    </div>
    <div
  class="duration-chart-frame"
  data-first-year="${firstYear}"
  data-last-year="${lastYear}"
>
      <div class="duration-chart-axis" aria-hidden="true">
        <span class="duration-axis-label">유행 아이템 · 등장 시기</span>
        <span class="duration-year-axis">${axisMarkup}</span>
      </div>
      <div class="duration-chart" role="list" aria-label="유행 아이템 등장 시기">
        ${rowMarkup}
      </div>
    </div>
    <p class="duration-data-note">
      등장 시기는 기존 시뮬레이션 연도 기준입니다.
    </p>
  `;
}

function updateDurationActiveRow(chart, preferredRow = null) {
  if (!chart) return;

  const rows = [...chart.querySelectorAll('.duration-chart-row')];
  if (!rows.length) return;

  let activeRow = preferredRow;

  if (!activeRow) {
    const rowHeight = rows[0].getBoundingClientRect().height;
    const activeIndex = Math.min(
      rows.length - 1,
      Math.round(chart.scrollTop / Math.max(1, rowHeight)),
    );
    activeRow = rows[activeIndex];
  }

  chart.classList.add('has-selection');

  rows.forEach((row) => {
    row.setAttribute('aria-pressed', String(row === activeRow));
  });

  const frame = chart.closest('.duration-chart-frame');
  const firstYear = Number(frame?.dataset.firstYear);
  const lastYear = Number(frame?.dataset.lastYear);
  const activeYear = Number(activeRow.dataset.durationYear);
  const yearSpan = Math.max(1, lastYear - firstYear);
  const yearProgress = Math.max(
    0,
    Math.min(1, (activeYear - firstYear) / yearSpan),
  );
  const trackWidth = activeRow.querySelector('.duration-year-track')
    ?.getBoundingClientRect().width ?? 0;

  frame?.style.setProperty(
    '--duration-year-shift',
    `${-yearProgress * trackWidth * 0.5}px`,
  );
}
function renderInsightPanels() {
  const firstSectionNumber = 2;
  const timelineMarkup = buildTimelinePanel();
  const durationMarkup = buildInsightPanel(
    '유행은 얼마나 지속될까?',
    'duration-panel',
    `
      <div class="duration-heading">
        <p class="insight-scene-kicker">${String(firstSectionNumber).padStart(2, '0')} · 유행의 시간</p>
        <h1>유행은 얼마나 지속될까?</h1>
        <p class="insight-lead">
          유행 아이템이 등장한 시기를 기존 시뮬레이션 연도에 맞춰 표시했습니다.
        </p>
      </div>
      ${buildDurationChart()}
    `,
  );
  const impactMarkup = buildInsightPanel(
    '이런 유행은 누구에게, 어떤 영향을 남길까?',
    'impact-panel',
    `
      <p class="insight-scene-kicker">${String(firstSectionNumber + 1).padStart(2, '0')} · 유행의 영향</p>
      <h1>이런 유행은 누구에게, 어떤 영향을 남길까?</h1>
      <p class="insight-lead">소비자, 소상공인, 환경과 지역 사회의 상황을 살펴보세요.</p>
      ${renderEvidencePanel('impact')}
      <p class="insight-source-note">
        소비자 수치는 전국 만 13~59세 남녀 1,000명의 2026년 조사 응답입니다. 상인 수치는 탕후루 업종 사례, 환경 내용은 홍대·대구 동성로 현장 보도입니다.
      </p>
    `,
  );
  const closureMarkup = buildInsightPanel(
    '사라진 가게들, 남겨진 거리',
    'closure-panel',
    `
      <div class="closure-intro">
        <h1>사라진 가게들, 남겨진 거리</h1>
        <p class="closure-subtitle">왜 이 거리는 점점 비어가고 있을까?</p>
        <div class="closure-narrative">
          <p>한때 사람들로 가득했던 이 거리엔,</p>
          <p>지금은 비어 있는 가게들이 늘어나고 있습니다.</p>
          <p>우리는 이 거리의 변화를 따라가며, 그 이유를 찾아보려 합니다.</p>
        </div>
      </div>
    `,
  );
  const remnantMarkup = buildInsightPanel(
    '시야를 낮추면 보이는 것들',
    'remnant-panel',
    `
      <p class="insight-scene-kicker">${String(firstSectionNumber + 3).padStart(2, '0')} · 거리의 흔적</p>
      <h1>시야를 낮추면 보이는 것들</h1>
      <p class="insight-lead">
        흔적을 클릭하면 거리의 쓰레기와 수거 관련 현장 보도를 확인할 수 있습니다.
      </p>
      ${renderEvidencePanel('remnant')}
      <p class="insight-source-note">
      </p>
    `,
  );
  const speedMarkup = buildInsightPanel(
    '유행은 왜 점점 빨라질까?',
    'speed-panel',
    `
      <p class="insight-scene-kicker">${String(firstSectionNumber + 4).padStart(2, '0')} · 유행이 빨라지는 이유</p>
      <h1>유행은 왜 점점 빨라질까?</h1>
      <p class="insight-lead">
        공식 플랫폼 설명과 보도된 유통업계 사례를 바탕으로 가능한 확산 경로를 살펴봅니다. 각 단계는 인과관계를 입증하는 설명이 아닙니다.
      </p>
      <div class="speed-flow" role="group" aria-label="유행 가속 과정">
        ${insightEvidence.speed.map((item, index) => `
          <button
            class="speed-step"
            type="button"
            data-insight-kind="speed"
            data-insight-index="${index}"
            aria-pressed="false"
          >
            <span class="speed-number">0${index + 1}</span>
            <span class="speed-title">${item.title.slice(5)}</span>
          </button>
        `).join('')}
      </div>
      <div class="speed-detail evidence-detail" aria-live="polite" aria-atomic="true">
        <p class="detail-overline">선택한 단계</p>
        <h2 data-evidence-title></h2>
        <p class="detail-copy" data-evidence-copy></p>
        <p class="detail-source" data-evidence-source></p>
        <div class="detail-source-links" data-evidence-links aria-label="자료 출처"></div>
      </div>
      <p class="insight-source-note">
        추천 신호·유통업계 사례·검색 관심도 자료를 함께 제시하지만, 어느 한 요인이 유행 속도를 직접 만들었다고 단정하지 않습니다.
      </p>
    `,
  );
  const summaryMarkup = buildInsightPanel(
    '마지막 질문',
    'summary-panel',
    `
      <div class="summary-sequence" aria-live="polite" aria-atomic="true">
        <p class="summary-sequence-line" data-summary-line aria-hidden="true">유행은 지나가도, 질문은 남는다.</p>
        <p class="summary-sequence-line" data-summary-line aria-hidden="true">우리는 다음 유행으로 넘어갔다.\n\n이전 유행이 남긴 것들은 어디로 갔을까?</p>
        <p class="summary-sequence-line" data-summary-line aria-hidden="true">유행을 따라가는 우리는 어떤 선택을 할 수 있을까?</p>
        <button class="summary-replay" id="insight-replay" type="button" disabled aria-hidden="true">시뮬레이션 다시 하기</button>
        <div class="summary-easteregg-wrap">
          <div class="easteregg-talk" id="easteregg-talk" role="status" aria-live="polite" hidden>
            <img src="images/easteregg-talk.png" alt="" aria-hidden="true" />
            <span>하나의 폐업한 가게를 연속 3번 클릭하면 재밌는 비밀이..?!</span>
          </div>
          <button
            class="summary-easteregg"
            type="button"
            aria-label="이스터에그 아이템 열기"
            aria-controls="easteregg-talk"
            aria-expanded="false"
          >
            <span class="summary-easteregg-particles" aria-hidden="true">
              <img src="images/sparkle-particle.svg" alt="" />
              <img src="images/sparkle-particle.svg" alt="" />
              <img src="images/sparkle-particle.svg" alt="" />
              <img src="images/sparkle-particle.svg" alt="" />
            </span>
            <img class="summary-easteregg-image" src="images/easteregg.png" alt="" />
          </button>
        </div>
      </div>
    `,
  );

  insightTrack.innerHTML = [
    timelineMarkup,
    durationMarkup,
    impactMarkup,
    closureMarkup,
    remnantMarkup,
    speedMarkup,
    summaryMarkup,
  ].join('');
  insightPanels = [...insightTrack.querySelectorAll('.insight-panel')];
  insightProgress.max = insightPanels.length;
  insightPanels.forEach((panel, index) => {
    panel.dataset.insightIndex = String(index);
    const kind = panel.querySelector('[data-evidence-panel]')?.dataset.evidencePanel;
    if (kind) setEvidenceDetail(panel, kind, 0);
  });
  const speedPanel = insightTrack.querySelector('.speed-panel');
  if (speedPanel) setEvidenceDetail(speedPanel, 'speed', 0);
  const durationChart = insightTrack.querySelector('.duration-chart');

if (durationChart) {
  durationChart.addEventListener('scroll', () => {
    window.requestAnimationFrame(() => {
      updateDurationActiveRow(durationChart);
    });
  }, { passive: true });

  // 처음에는 가장 오래된 항목을 선택 상태로 표시
  updateDurationActiveRow(
    durationChart,
    durationChart.querySelector('.duration-chart-row'),
  );
}
  layoutTimelinePanel();
  updateInsightProgress();
}

function updateInsightProgress(index = null) {
  if (!insightPanels.length) return;
  let visiblePanelIndex = currentInsightIndex;
  if (insightTrack.clientWidth > 0) {
    const trackLeft = insightTrack.getBoundingClientRect().left;
    const viewportCenter = insightTrack.scrollLeft + insightTrack.clientWidth / 2;
    visiblePanelIndex = 0;
    insightPanels.forEach((panel, panelIndex) => {
      const panelStart = panel.getBoundingClientRect().left - trackLeft + insightTrack.scrollLeft;
      if (panelStart <= viewportCenter) visiblePanelIndex = panelIndex;
    });
  }
  const current = Math.max(0, Math.min(insightPanels.length - 1, index ?? visiblePanelIndex));
  currentInsightIndex = current;
  insightPanels.forEach((panel, panelIndex) => {
    panel.classList.toggle('is-current-panel', panelIndex === current);
  });
  insightProgress.value = current + 1;
  insightProgressLabel.textContent =
    `${String(current + 1).padStart(2, '0')} / ${String(insightPanels.length).padStart(2, '0')}`;
  insightCurrent.textContent = insightPanels[current].dataset.insightTitle;

  const summaryIndex = insightPanels.findIndex((panel) => panel.classList.contains('summary-panel'));
  const summaryPanel = insightPanels[summaryIndex];
  if (visiblePanelIndex === summaryIndex) {
    startSummarySequence(summaryPanel);
  } else if (summaryPanel?.classList.contains('is-summary-sequence-active')) {
    stopSummarySequence(summaryPanel);
  }
}

function moveInsightTo(index, behavior = 'smooth') {
  const nextIndex = Math.max(0, Math.min(insightPanels.length - 1, index));
  currentInsightIndex = nextIndex;
  const trackLeft = insightTrack.getBoundingClientRect().left;
  const panelLeft = insightPanels[nextIndex].getBoundingClientRect().left - trackLeft
    + insightTrack.scrollLeft;
  insightTrack.scrollTo({
    left: panelLeft,
    behavior,
  });
  updateInsightProgress(nextIndex);
}
function stepInsightPanel(direction, fromIndex = currentInsightIndex) {
  if (!insightPanels.length || insightWheelLocked) return;

  const nextIndex = Math.max(
    0,
    Math.min(insightPanels.length - 1, fromIndex + direction),
  );

  if (nextIndex === fromIndex) return;

  insightWheelLocked = true;
  window.clearTimeout(insightWheelResetTimer);
  insightWheelResetTimer = window.setTimeout(() => {
    insightWheelLocked = false;
  }, 520);

  moveInsightTo(nextIndex);
}

function stepInsightPanelWithStreetTransition(
  direction,
  fromIndex = currentInsightIndex,
  isVerticalInput = true,
) {
  const nextIndex = Math.max(0, Math.min(insightPanels.length - 1, fromIndex + direction));
  const isStreetTransition =
    (fromIndex >= 3 && fromIndex <= 5 && nextIndex === fromIndex + 1) ||
    (fromIndex >= 4 && fromIndex <= 6 && nextIndex === fromIndex - 1);

  if (!isStreetTransition) {
    stepInsightPanel(direction, fromIndex);
    return;
  }
  if (!isVerticalInput) return;
  if (insightWheelLocked || nextIndex === fromIndex) return;

  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 1
    : 900;
  insightWheelLocked = true;
  window.clearTimeout(insightWheelResetTimer);
  insightWheelResetTimer = window.setTimeout(() => {
    insightWheelLocked = false;
  }, duration + 160);
  insightWheelCooldownUntil = Date.now() + 850;

  const lowerIndex = Math.min(fromIndex, nextIndex);
  const upperIndex = Math.max(fromIndex, nextIndex);
  const sourcePanel = insightPanels[fromIndex];
  const targetPanel = insightPanels[nextIndex];
  const transitionLayer = document.createElement('div');
  const isConnectorTransition = lowerIndex === 3 && upperIndex === 4;
  transitionLayer.className = [
    'vertical-scene-transition',
    isConnectorTransition ? 'is-connector-transition' : 'is-sidewalk-transition',
    direction > 0 ? 'is-transition-down' : 'is-transition-up',
  ].join(' ');
  if (!isConnectorTransition && sourcePanel.classList.contains('is-sidewalk-at-bottom')) {
    transitionLayer.classList.add('is-starting-at-bottom');
  }

  sourcePanel.classList.add('is-transition-source');
  targetPanel.classList.add('is-transition-target');
  transitionLayer.append(sourcePanel, targetPanel);
  insightScreen.append(transitionLayer);

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      transitionLayer.classList.add('is-moving');
    });
  });

  window.setTimeout(() => {
    sourcePanel.classList.remove('is-transition-source');
    targetPanel.classList.remove('is-transition-target');
    if (direction > 0) {
      sourcePanel.classList.add('is-sidewalk-at-bottom');
      if (isConnectorTransition) {
        targetPanel.classList.remove('is-sidewalk-at-bottom');
      } else {
        targetPanel.classList.add('is-sidewalk-at-bottom');
      }
    } else {
      sourcePanel.classList.remove('is-sidewalk-at-bottom');
      targetPanel.classList.remove('is-sidewalk-at-bottom');
    }

    const followingPanel = insightPanels[upperIndex + 1] || null;
    insightTrack.insertBefore(insightPanels[lowerIndex], followingPanel);
    insightTrack.insertBefore(insightPanels[upperIndex], followingPanel);
    moveInsightTo(nextIndex, 'instant');
    transitionLayer.remove();
  }, duration + 60);
}

function canMobileScrollerHandleVerticalSwipe(element, direction) {
  if (
    !element ||
    !window.matchMedia('(max-width: 760px)').matches ||
    element.scrollHeight <= element.clientHeight + 1
  ) {
    return false;
  }

  return direction > 0
    ? element.scrollTop + element.clientHeight < element.scrollHeight - 1
    : element.scrollTop > 0;
}

function startInsightExperience() {
  if (endTransition.hidden || insightPanels.length === 0 || insightEntryTransitionActive) return;
  updateTimelineShopImages();
  const transitionDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 1
    : 1_200;
  insightEntryTransitionActive = true;
  insightScreen.classList.add('is-transition-entering');
  insightScreen.hidden = false;
  currentInsightIndex = 0;
  window.requestAnimationFrame(() => {
    layoutTimelinePanel();
    insightTrack.scrollTo({ left: 0, behavior: 'instant' });
    updateTimelineParallax();
    updateTimelineFocus();
    updateInsightProgress();
    insightTrack.focus({ preventScroll: true });
    window.requestAnimationFrame(() => {
      insightScreen.classList.remove('is-transition-entering');
    });
  });
  window.setTimeout(() => {
    endTransition.hidden = true;
    simulationScreen.hidden = true;
    insightEntryTransitionActive = false;
  }, transitionDuration + 40);
}

function showInsightDetail(event) {
  const button = event.target.closest('[data-insight-kind][data-insight-index]');
  if (!button) return;
  const panel = button.closest('.insight-panel');
  setEvidenceDetail(panel, button.dataset.insightKind, Number(button.dataset.insightIndex));
}

function renderChoices(options) {
  choiceActions.hidden = false;
  choiceActions.classList.toggle('is-grid', options.length > 2);
  choices.forEach((button, index) => {
    const option = options[index];
    button.hidden = !option;
    button.classList.remove('choice-buy', 'choice-skip');
    if (!option) {
      button.removeAttribute('data-action');
      return;
    }
    button.classList.add(option.style === 'buy' ? 'choice-buy' : 'choice-skip');
    button.dataset.action = option.action;
    button.querySelector('span').textContent = option.label;
  });
}

function showPrompt(index, kind = 'first') {
  const store = activeShops[index];
  if (
    !store ||
    store.visited ||
    activeShopElements[index].disabled ||
    activePrompt >= 0 ||
    sceneBusy
  ) return;

  activePrompt = index;
  promptKind = kind;
  movementDirection = 0;
  heldKeys.clear();
  promptStartedAt = performance.now();
  promptDuration = currentTrend().duration;
  const trend = currentTrend();
  const optionsForTrend = choiceOptions[trend.id];
  const item = randomChoice(trend.items);
  choiceStoreName.textContent = store.name;
  choiceItem.src = item.src;
  choiceItem.alt = item.alt;

  let question;
  let options;
  if (kind === 'first') {
    question = randomChoice(trend.prompts);
    options = [
      { action: 'buy', label: randomChoice(optionsForTrend.buy), style: 'buy' },
      { action: 'skip', label: randomChoice(optionsForTrend.skip), style: 'skip' },
    ];
  } else if (kind === 'second') {
    question = randomChoice(secondQuestions);
    options = [
      { action: 'buy', label: randomChoice(optionsForTrend.buy), style: 'buy' },
      { action: 'skip', label: randomChoice(optionsForTrend.skip), style: 'skip' },
    ];
  } else if (store.state === 'soldout') {
    question = randomChoice([
      '품절이다… 다음 기회를 노려볼까?',
      '재고가 모두 소진됐어. 다른 가게를 찾아볼까?',
      '오늘은 품절! 웃돈을 주고 살까?',
    ]);
    options = [
      {
        action: 'retry',
        label: randomChoice(['다음 기회를 노린다', '다음에 다시 온다']),
        style: 'skip',
      },
      {
        action: 'find',
        label: randomChoice(['다른 가게를 찾아본다', '영업 중인 가게를 찾는다']),
        style: 'buy',
      },
      {
        action: 'premium',
        label: randomChoice(['웃돈을 주고 산다', '웃돈을 내고 구매한다']),
        style: 'buy',
      },
      {
        action: 'leave',
        label: randomChoice(['포기하고 나간다', '상점에서 나간다']),
        style: 'skip',
      },
    ];
  } else {
    question = randomChoice([
      '문을 닫았네… 다른 가게를 찾아볼까?',
      '폐업한 것 같아. 거리로 나갈까?',
    ]);
    options = [
      {
        action: 'find',
        label: randomChoice(['다른 가게를 찾아본다', '영업 중인 가게를 찾는다']),
        style: 'buy',
      },
      {
        action: 'leave',
        label: randomChoice(['포기하고 나간다', '상점에서 나간다']),
        style: 'skip',
      },
    ];
  }

  choiceQuestion.textContent = question;
  renderChoices(options);
  timerProgress.setAttribute('aria-valuemax', String(promptDuration / 1000));
  timerProgress.setAttribute('aria-valuenow', String(promptDuration / 1000));
  timerBar.style.transform = 'scaleX(1)';
  timerSeconds.textContent = (promptDuration / 1000).toFixed(1);
  choiceTimerRow.hidden = false;
  choiceOverlay.hidden = false;
  choiceOverlay.classList.remove('is-urgent');
  choiceResult.hidden = true;
  resultTimer = 0;
  resultCallback = null;
  choices.find((button) => !button.hidden)?.focus();
}

function closePrompt() {
  const context = { index: activePrompt, kind: promptKind };
  activePrompt = -1;
  promptKind = '';
  choiceOverlay.hidden = true;
  choiceOverlay.classList.remove('is-urgent');
  return context;
}

function showTransientMessage(text, duration, callback) {
  movementDirection = 0;
  sceneBusy = true;
  choiceOverlay.hidden = true;
  choiceResult.textContent = text;
  choiceResult.hidden = false;
  resultTimer = performance.now() + duration;
  resultCallback = callback;
}

function showHistoricalNotice(store) {
  let message;
  if (store.state === 'closed' || store.state === 'close') {
    store.closeClickCount += 1;
    message = store.closeClickCount >= 3
      ? '유행이 지나 사장님은 다른 유행 거리를 찾아 떠났다...\n다음 달 새로운 가게에서 사장님을 또 뵐 수도...?'
      : randomChoice([
        '문을 닫았다..',
        '유행이 지나 장사가 잘 안 팔렸다..',
      ]);
  } else if (store.state === 'soldout') {
    message = randomChoice([
      '재고가 소진되어 문을 닫았다..',
      '품절되었다..!',
    ]);
  } else if (store.state === 'sale') {
    message = randomChoice([
      '유행이 지나 할인 판매를 시작했다.',
      '유행이 지나 재고가 많이 남았다.',
      '사장님이 미쳤어요..!\n특별 할인!!',
    ]);
  } else {
    message = '더 이상 판매하지 않는다…';
  }
  choiceResult.textContent = message;
  choiceResult.hidden = false;
  noticeDeadline = performance.now() + 1_400;
}

function showSceneMessage(eyebrow, text, duration, callback) {
  movementDirection = 0;
  heldKeys.clear();
  sceneBusy = true;
  choiceResult.hidden = true;
  choiceActions.hidden = true;
  choiceTimerRow.hidden = true;
  choiceStoreName.textContent = eyebrow;
  choiceQuestion.textContent = text;
  choiceOverlay.hidden = false;
  choiceOverlay.classList.remove('is-urgent');
  messageDeadline = duration ? performance.now() + duration : 0;
  messageCallback = callback;
  if (duration) choiceQuestion.focus();
}

function showPurchaseExperience(onComplete = advanceTrend) {
  const trend = currentTrend();
  showSceneMessage(`${trend.name} 구매 완료`, `${trend.name}을 구매했어요!`, 900, () => {
    if (Math.random() < 0.5) {
      showSceneMessage('구매 후', randomChoice(experienceScenes), 1_500, onComplete);
    } else {
      onComplete();
    }
  });
}

function hasAvailableOpenShop() {
  return activeShops.some((store, index) =>
    store.state === 'open' && !activeShopElements[index].disabled,
  );
}

function handleUnavailableChoice(index, action) {
  const store = activeShops[index];
  store.visited = true;
  activeShopElements[index].disabled = true;
  const message = {
    retry: '다음 기회를 기다려볼게요.',
    find: '다른 영업 중인 가게를 찾아보세요.',
    leave: '가게를 나와 거리로 돌아왔어요.',
  }[action];

  if (!hasAvailableOpenShop()) {
    showTransientMessage(
      '영업 중인 가게가 없어요. 다음 유행으로 넘어갑니다.',
      1_200,
      advanceTrend,
    );
    return;
  }
  showTransientMessage(message, 900, () => {
    sceneBusy = false;
    setCharacterSprite('still');
  });
}

function resolveChoice(action) {
  if (activePrompt < 0) return;
  const { index, kind } = closePrompt();
  if (action === 'buy' || action === 'premium') {
    if (kind === 'first' || kind === 'second') {
      completeShopSelection(index);
      showPurchaseExperience(startShopRetirementWait);
    } else {
      showPurchaseExperience();
    }
    return;
  }
  if (kind === 'first' && action === 'skip') {
    secondPromptUsed = true;
    if (Math.random() < 0.5) {
      showPrompt(index, 'second');
    } else {
      completeShopSelection(index);
      showTransientMessage('이번 유행은 지나쳤어요.', 1_000, startShopRetirementWait);
    }
    return;
  }
  if (kind === 'second' && action === 'skip') {
    completeShopSelection(index);
    showTransientMessage('이번 유행은 지나쳤어요.', 1_000, startShopRetirementWait);
    return;
  }
  if (kind === 'unavailable') {
    handleUnavailableChoice(index, action);
  }
}

function handlePromptTimeout() {
  const { index, kind } = closePrompt();
  if (kind === 'first' || kind === 'second') {
    completeShopSelection(index);
    showTransientMessage(
      '선택 시간이 끝났어요. 이번 유행은 지나갑니다.',
      1_000,
      startShopRetirementWait,
    );
    return;
  }
  showTransientMessage('선택 시간이 끝났어요. 이번 유행은 지나갑니다.', 1_000, advanceTrend);
}

function showCompletion() {
  sceneBusy = true;
  movementDirection = 0;
  choiceOverlay.hidden = true;
  choiceResult.hidden = true;
  simulationScreen.classList.add('is-complete');
  endTransition.hidden = false;
  endQuestion.focus();
}
function skipSimulationToInsight() {
  if (simulationScreen.hidden || insightPanels.length === 0) return;

  if (activePrompt >= 0) {
    closePrompt();
  }

  movementDirection = 0;
  heldKeys.clear();
  sceneBusy = true;

  // 진행 중인 타이머와 예약된 전환을 취소
  messageDeadline = 0;
  messageCallback = null;
  resultTimer = 0;
  resultCallback = null;
  noticeDeadline = 0;
  shopRetirementDeadline = 0;
  window.clearTimeout(simulationWheelTimer);
  simulationWheelTimer = 0;

  choiceOverlay.hidden = true;
  choiceResult.hidden = true;

  // 기존 완료 처리를 거친 뒤 정보 화면으로 바로 이동
  showCompletion();
  startInsightExperience();
}

function advanceTrend() {
  retireTrendShops();
  const nextIndex = currentTrendIndex + 1;
  if (nextIndex >= trends.length) {
    showCompletion();
    return;
  }
  currentTrendIndex = nextIndex;
  movementDirection = 0;
  heldKeys.clear();
  configureTrend(currentTrendIndex);
  setCharacterSprite('still');
  renderScene();
}

function restartSimulation() {
  stopSummarySequence(insightTrack.querySelector('.summary-panel'));
  insightScreen.hidden = true;
  endTransition.hidden = true;
  simulationScreen.classList.remove('is-complete');
  choiceOverlay.hidden = true;
  simulationScreen.classList.remove('is-ready');
  sceneBusy = false;
  activePrompt = -1;
  shopRecords.forEach((store) => {
    store.closeClickCount = 0;
  });
  showScreen(introScreen, simulationScreen);
}

function setDirection(direction) {
  if (activePrompt >= 0 || sceneBusy) return;
  movementDirection = direction;
  if (direction !== 0) setCharacterSprite('walk');
}

function frameLoop(now) {
  if (!lastFrameTime) lastFrameTime = now;
  const delta = Math.min(50, now - lastFrameTime);
  lastFrameTime = now;

  if (!simulationScreen.hidden && activePrompt < 0 && !sceneBusy) {
    cloudDriftDistance += (CLOUD_DRIFT_SPEED * delta) / 1000;
    positionClouds();
  }

  if (
    !simulationScreen.hidden &&
    activePrompt < 0 &&
    !sceneBusy &&
    movementDirection !== 0
  ) {
    const targetScreenX = sceneWidth * 0.68;
    const maxCameraX = Math.max(0, getWorldBoundary() - sceneWidth - 2);
    const maxPlayerWorldX = maxCameraX + targetScreenX;
    playerWorldX = Math.max(
      sceneWidth * 0.04,
      Math.min(maxPlayerWorldX, playerWorldX + movementDirection * delta * 0.32),
    );
    walkFrameElapsed += delta;
    if (walkFrameElapsed >= 150) {
      walkFrame = 1 - walkFrame;
      walkFrameElapsed = 0;
      setCharacterSprite(walkFrame ? 'walk' : 'still');
    }
    renderScene();
  }

  if (activePrompt >= 0) {
    const remaining = Math.max(0, promptDuration - (now - promptStartedAt));
    choiceOverlay.classList.toggle(
      'is-urgent',
      remaining <= Math.min(5_000, promptDuration * 0.3),
    );
    timerBar.style.transform = `scaleX(${remaining / promptDuration})`;
    timerSeconds.textContent = (remaining / 1000).toFixed(1);
    timerProgress.setAttribute('aria-valuenow', (remaining / 1000).toFixed(1));
    if (remaining <= 0) handlePromptTimeout();
  }
  if (messageDeadline && now >= messageDeadline) {
    messageDeadline = 0;
    choiceOverlay.hidden = true;
    const callback = messageCallback;
    messageCallback = null;
    if (callback) callback();
    else sceneBusy = false;
  }
  if (resultTimer && now >= resultTimer) {
    resultTimer = 0;
    choiceResult.hidden = true;
    const callback = resultCallback;
    resultCallback = null;
    if (callback) callback();
    else sceneBusy = false;
  }
  if (noticeDeadline && now >= noticeDeadline) {
    noticeDeadline = 0;
    choiceResult.hidden = true;
  }
  if (breadStickerPurpleCloseDeadline && now >= breadStickerPurpleCloseDeadline) {
    breadStickerPurpleCloseDeadline = 0;
    const purpleConvenienceStore = shopRecords.find((store) => store.name === '별빛24');
    if (
      currentTrend().id === 'breadnsticker' &&
      purpleConvenienceStore &&
      purpleConvenienceStore.state === 'soldout' &&
      !purpleConvenienceStore.visited
    ) {
      purpleConvenienceStore.visited = true;
      retireShop(purpleConvenienceStore);
    }
  }
  if (
    shopRetirementDeadline &&
    now >= shopRetirementDeadline &&
    activePrompt < 0 &&
    !sceneBusy
  ) {
    finishShopRetirementWait();
  }
  window.requestAnimationFrame(frameLoop);
}

function enterSimulation() {
  if (!selectedCharacter || !selectedCard) return;
  try { localStorage.setItem('trend-simulator-character', selectedCharacter); } catch (error) { /* 선택 저장은 선택 사항 */ }
  simulationScreen.hidden = false;
  characterScreen.hidden = true;
  configureScene();
  window.requestAnimationFrame(() => simulationScreen.classList.add('is-ready'));
  confirmButton.disabled = false;
}

renderInsightPanels();
createShopButtons();
makeParallaxTiles();
window.addEventListener('resize', refreshSize);
window.requestAnimationFrame(frameLoop);

startButton.addEventListener('click', () => {
  showScreen(characterScreen, introScreen);
  characterCards[0].focus();
});

backButton.addEventListener('click', () => {
  showScreen(introScreen, characterScreen);
  startButton.focus();
});

characterCards.forEach((card) => {
  card.addEventListener('click', () => {
    selectedCard = card;
    selectedCharacter = card.dataset.character;
    characterCards.forEach((option) => {
      const isSelected = option === card;
      option.classList.toggle('is-selected', isSelected);
      option.setAttribute('aria-pressed', String(isSelected));
    });
    confirmButton.disabled = false;
    selectionNote.textContent = `${selectedCharacter} 캐릭터를 선택했어요.`;
  });
});

confirmButton.addEventListener('click', enterSimulation);

document.addEventListener('keydown', (event) => {
  if (!insightScreen.hidden) {
  if (
    event.key === 'ArrowRight' ||
    event.key === 'ArrowLeft' ||
    event.key === 'PageDown' ||
    event.key === 'PageUp'
  ) {
    event.preventDefault();

    const direction =
      event.key === 'ArrowRight' || event.key === 'PageDown' ? 1 : -1;

    if (currentInsightIndex === 0) {
      stepTimeline(direction);
    } else {
      stepInsightPanelWithStreetTransition(
        direction,
        currentInsightIndex,
        event.key === 'PageDown' || event.key === 'PageUp',
      );
    }
  }
  return;
}
  if (simulationScreen.hidden) return;
  if (activePrompt >= 0) {
    if (event.key === 'Escape') {
      resolveChoice(
        promptKind === 'first' || promptKind === 'second' ? 'skip' : 'leave',
      );
    }
   return;
  }
  if (sceneBusy) return;
  const key = event.key.toLowerCase();
  if (key === 'arrowright' || key === 'd') {
    event.preventDefault();
    heldKeys.add(key);
    setDirection(1);
  } else if (key === 'arrowleft' || key === 'a') {
    event.preventDefault();
    heldKeys.add(key);
    setDirection(-1);
  }
});

document.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  heldKeys.delete(key);
  if (['arrowright', 'd', 'arrowleft', 'a'].includes(key)) {
    const rightHeld = heldKeys.has('arrowright') || heldKeys.has('d');
    const leftHeld = heldKeys.has('arrowleft') || heldKeys.has('a');
    setDirection(rightHeld ? 1 : leftHeld ? -1 : 0);
    if (movementDirection === 0 && activePrompt < 0) setCharacterSprite('still');
  }
});

window.addEventListener('blur', () => {
  heldKeys.clear();
  movementDirection = 0;
  if (activePrompt < 0 && !simulationScreen.hidden) setCharacterSprite('still');
});

directionButtons.forEach((button) => {
  const direction = button.dataset.direction === 'right' ? 1 : -1;
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    setDirection(direction);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((name) => button.addEventListener(name, () => {
    setDirection(0);
    if (activePrompt < 0) setCharacterSprite('still');
  }));
});

simulationScreen.addEventListener('wheel', (event) => {
  if (simulationScreen.hidden) return;
  const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX)
    ? event.deltaY
    : event.deltaX;
  if (delta === 0) return;
  event.preventDefault();
  if (activePrompt >= 0 || sceneBusy) return;

  setDirection(delta > 0 ? 1 : -1);
  window.clearTimeout(simulationWheelTimer);
  simulationWheelTimer = window.setTimeout(() => {
    simulationWheelTimer = 0;
    const rightHeld = heldKeys.has('arrowright') || heldKeys.has('d');
    const leftHeld = heldKeys.has('arrowleft') || heldKeys.has('a');
    setDirection(rightHeld ? 1 : leftHeld ? -1 : 0);
    if (movementDirection === 0 && activePrompt < 0) setCharacterSprite('still');
  }, Math.max(100, Math.min(360, Math.abs(delta) * 2.5)));
}, { passive: false });

shops.forEach((shop) => {
  shop.addEventListener('click', () => {
    const trendIndex = Number(shop.dataset.trendIndex);
    const index = Number(shop.dataset.shopIndex);
    const store = shopRecords.find((record) =>
      record.trendIndex === trendIndex && record.shopIndex === index,
    );
    if (!store || shop.hidden) return;
    if (
      shopRetirementDeadline &&
      performance.now() >= shopRetirementDeadline &&
      activePrompt < 0 &&
      !sceneBusy
    ) {
      finishShopRetirementWait();
    }
    if (trendIndex < currentTrendIndex) {
      showHistoricalNotice(store);
      return;
    }
    if (
      trendIndex > currentTrendIndex ||
      !activeShops[index] ||
      shop.disabled ||
      activePrompt >= 0 ||
      sceneBusy
    ) return;
    if (
      store.initialState === 'soldout' &&
      store.state === 'soldout' &&
      store.images.closed
    ) {
      showTransientMessage('오픈런으로 인해 품절..', 1_700, () => {
        sceneBusy = false;
        setCharacterSprite('still');
      });
      return;
    }
    showPrompt(index, activeShops[index].state === 'open' ? 'first' : 'unavailable');
    if ('vibrate' in navigator) navigator.vibrate(35);
  });
});

choiceActions.addEventListener('click', (event) => {
  const button = event.target.closest('.choice-button');
  if (!button || button.hidden) return;
  const { action } = button.dataset;
  if (action === 'restart') {
    restartSimulation();
    return;
  }
  if (activePrompt < 0 || !action) return;
  if ('vibrate' in navigator) navigator.vibrate(18);
  resolveChoice(action);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    heldKeys.clear();
    movementDirection = 0;
    if (activePrompt < 0) setCharacterSprite('still');
  }
});

endQuestion.addEventListener('click', startInsightExperience);
simulationInfoButton.addEventListener('click', skipSimulationToInsight);
endTransition.querySelector('.end-transition-hint').addEventListener(
  'click',
  startInsightExperience,
);
endTransition.addEventListener('pointerdown', (event) => {
  transitionPointerStartY = event.clientY;
});
endTransition.addEventListener('pointerup', (event) => {
  if (
    transitionPointerStartY !== null &&
    transitionPointerStartY - event.clientY > 40
  ) {
    startInsightExperience();
  }
  transitionPointerStartY = null;
});
endTransition.addEventListener('pointercancel', () => {
  transitionPointerStartY = null;
});
endTransition.addEventListener('wheel', (event) => {
  const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX)
    ? event.deltaY
    : event.deltaX;
  if (delta <= 0) return;

  event.preventDefault();
  insightEntryWheelAccumulator += delta;
  window.clearTimeout(insightEntryWheelResetTimer);
  insightEntryWheelResetTimer = window.setTimeout(() => {
    insightEntryWheelAccumulator = 0;
  }, 220);

  if (insightEntryWheelAccumulator < 110) return;
  insightEntryWheelAccumulator = 0;
  startInsightExperience();
}, { passive: false });
insightScreen.addEventListener('wheel', (event) => {
  if (insightEntryTransitionActive) {
    event.preventDefault();
    return;
  }

  const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX)
    ? event.deltaY
    : event.deltaX;

  if (delta === 0) return;

  const direction = delta > 0 ? 1 : -1;
  const isVerticalScroll = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
  const durationChart =
    event.target instanceof Element
      ? event.target.closest('.duration-chart')
      : null;

  if (durationChart && currentInsightIndex === 1) {
    const canScrollChart =
      direction > 0
        ? durationChart.scrollTop + durationChart.clientHeight
            < durationChart.scrollHeight - 1
        : durationChart.scrollTop > 0;

    // 표 안에서 스크롤할 수 있으면 장면은 넘기지 않고 표만 스크롤
    if (canScrollChart) return;
  }

  const mobileScroller =
    window.matchMedia('(max-width: 760px)').matches && event.target instanceof Element
      ? event.target.closest(
          '.impact-panel .insight-panel-content, .remnant-panel .insight-panel-content, .speed-panel .insight-panel-content',
        )
      : null;
  if (canMobileScrollerHandleVerticalSwipe(mobileScroller, direction)) return;

  event.preventDefault();

  if (Date.now() < insightWheelCooldownUntil) return;

  insightWheelAccumulator += delta;

  window.clearTimeout(insightWheelAccumulatorTimer);
  insightWheelAccumulatorTimer = window.setTimeout(() => {
    insightWheelAccumulator = 0;
  }, 220);

  // 휠 입력이 충분히 쌓였을 때만 장면 이동
  if (Math.abs(insightWheelAccumulator) < 110) return;

  const stepDirection = insightWheelAccumulator > 0 ? 1 : -1;
  insightWheelAccumulator = 0;
  insightWheelCooldownUntil = Date.now() + 850;

  if (currentInsightIndex === 0) {
    stepTimeline(stepDirection);
  } else {
    stepInsightPanelWithStreetTransition(
      stepDirection,
      currentInsightIndex,
      isVerticalScroll,
    );
  }
}, { passive: false });
insightTrack.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch') return;

  timelinePointerStartX = null;
  timelinePointerStartY = null;
  insightTouchScrollTarget = event.target.closest(
    '.duration-chart, .impact-panel .insight-panel-content, .remnant-panel .insight-panel-content, .speed-panel .insight-panel-content',
  );
  if (event.target.closest('.duration-chart')) return;

  timelinePointerStartX = event.clientX;
  timelinePointerStartY = event.clientY;
  insightPointerStartIndex = currentInsightIndex;
});

insightTrack.addEventListener('pointerup', (event) => {
  if (timelinePointerStartX === null) return;

  const delta = timelinePointerStartX - event.clientX;
  const deltaY = timelinePointerStartY - event.clientY;
  const startIndex = insightPointerStartIndex;
  const touchScrollTarget = insightTouchScrollTarget;
  timelinePointerStartX = null;
  timelinePointerStartY = null;
  insightTouchScrollTarget = null;

  if (canMobileScrollerHandleVerticalSwipe(touchScrollTarget, deltaY)) return;

  if (Math.abs(deltaY) > 40 && Math.abs(deltaY) > Math.abs(delta)) {
    const direction = deltaY > 0 ? 1 : -1;
    if (startIndex === 0) {
      stepTimeline(direction);
    } else {
      stepInsightPanelWithStreetTransition(direction, startIndex);
    }
    return;
  }

  if (Math.abs(delta) <= 40) return;

  const direction = delta > 0 ? 1 : -1;

  if (insightPointerStartIndex === 0) {
    stepTimeline(direction);
  } else {
    stepInsightPanelWithStreetTransition(direction, insightPointerStartIndex, false);
  }
});

insightTrack.addEventListener('pointercancel', () => {
  timelinePointerStartX = null;
  timelinePointerStartY = null;
  insightTouchScrollTarget = null;
});
insightTrack.addEventListener('scroll', () => {
  if (insightScreen.querySelector('.vertical-scene-transition')) return;

  window.requestAnimationFrame(() => {
    updateInsightProgress();
    updateTimelineParallax();
    updateTimelineFocus();
  });
});
insightTrack.addEventListener('click', (event) => {
  const timelineCard = event.target.closest('.timeline-card');
  if (timelineCard && !event.target.closest('a')) {
    scrollTimelineToItem(Number(timelineCard.dataset.timelineIndex));
    return;
  }
  const durationRow = event.target.closest('.duration-chart-row');
  if (durationRow) {
  updateDurationActiveRow(
    durationRow.closest('.duration-chart'),
    durationRow,
  );
  return;
}
  showInsightDetail(event);
  if (event.target.closest('#insight-replay')) restartSimulation();
});
insightScreen.addEventListener('click', (event) => {
  const summaryPanel = insightTrack.querySelector('.summary-panel');
  const eastereggButton = event.target.closest('.summary-easteregg');
  if (eastereggButton) {
    toggleSummaryEasteregg(eastereggButton.closest('.summary-panel'), eastereggButton);
    return;
  }
  closeSummaryEasteregg(summaryPanel);
});
insightTrack.addEventListener('keydown', (event) => {
  const timelineCard = event.target.closest('.timeline-card');
  if (timelineCard && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    scrollTimelineToItem(Number(timelineCard.dataset.timelineIndex));
  }
});
window.addEventListener('resize', () => {
  if (!insightScreen.hidden) {
    layoutTimelinePanel();
    updateTimelineParallax();
    updateTimelineFocus();
    updateInsightProgress();
  } else if (!endTransition.hidden) {
    layoutTimelinePanel();
  }
});
