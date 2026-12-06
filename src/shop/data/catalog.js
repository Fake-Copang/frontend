/*
 * 주문 화면과 방 배치 화면이 같이 쓰는 상품 24개.
 * 방 화면의 MOCK_ITEMS(src/room/api/roomApi.js), public/models/*.glb, public/thumbnails/*.png 와 이름이 같다.
 *
 * - 임시 데이터 모드(.env 없음): 이 목록이 그대로 상품 목록이 된다.
 * - 실제 백엔드 모드: 서버 상품의 id·이름·가격은 서버 값을 쓰고,
 *   이미지·카테고리·태그·칸 수 표기는 이 목록에서 같은 상품을 찾아 채운다 (products.js의 enrichFromCatalog).
 *
 * ★ price는 대충 넣은 임시 값. 변경 가능.
 */
const BASE = import.meta.env.BASE_URL;
const thumb = (file) => `${BASE}thumbnails/${file}.png`;
const model = (file) => `${BASE}models/${file}.glb`;

// file: 썸네일/3D 모델 파일 이름(확장자 제외), kind: floor=바닥 / wall=벽 전용
// w, len: 칸 수 (바닥 상품은 가로×깊이, 벽 상품은 가로×높이) — 방 화면의 w, d / h 와 같은 값
const RAW = [
  { id: 1, file: 'bed', name: '1인용 침대', price: 189000, category: '가구', tags: ['침대'], kind: 'floor', w: 2, len: 4 },
  { id: 2, file: 'desk', name: '원목 책상', price: 129000, category: '가구', tags: ['책상'], kind: 'floor', w: 3, len: 1 },
  { id: 3, file: 'frame', name: '액자', price: 29000, category: '인테리어 소품', tags: ['액자', '벽 장식'], kind: 'wall', w: 2, len: 1 },
  { id: 4, file: 'chair', name: '사무용 의자', price: 99000, category: '가구', tags: ['의자'], kind: 'floor', w: 1, len: 1 },
  { id: 5, file: 'shelf', name: '3단 책장', price: 89000, category: '가구', tags: ['책장', '수납'], kind: 'floor', w: 2, len: 1 },
  { id: 6, file: 'wall-shelf', name: '벽 선반', price: 35000, category: '인테리어 소품', tags: ['선반', '벽 장식'], kind: 'wall', w: 3, len: 1 },
  { id: 7, file: 'sofa', name: '2인용 소파', price: 259000, category: '가구', tags: ['소파'], kind: 'floor', w: 3, len: 1 },
  { id: 8, file: 'clock', name: '벽시계', price: 25000, category: '인테리어 소품', tags: ['벽시계', '벽 장식'], kind: 'wall', w: 1, len: 1 },
  { id: 9, file: 'rug', name: '러그', price: 59000, category: '인테리어 소품', tags: ['러그'], kind: 'floor', w: 3, len: 2 },
  { id: 10, file: 'lamp', name: '스탠드 조명', price: 49000, category: '인테리어 소품', tags: ['조명'], kind: 'floor', w: 1, len: 1 },
  { id: 11, file: 'switch2-box', name: '닌텐도 스위치 2', price: 650000, category: '전자기기', tags: ['게임기'], kind: 'floor', w: 1, len: 1 },
  { id: 12, file: 'gucci-shoes', name: '구찌 신발', price: 990000, category: '패션·잡화', tags: ['신발'], kind: 'floor', w: 1, len: 1 },
  { id: 13, file: 'jordan1-dior', name: '에어 조던 1 로우 디올', price: 2500000, category: '패션·잡화', tags: ['신발'], kind: 'floor', w: 1, len: 1 },
  { id: 14, file: 'ipad-pro', name: '아이패드 프로', price: 1500000, category: '전자기기', tags: ['태블릿'], kind: 'floor', w: 1, len: 1 },
  { id: 15, file: 'macbook-pro-16', name: '맥북 프로 16', price: 3500000, category: '전자기기', tags: ['노트북'], kind: 'floor', w: 1, len: 1 },
  { id: 16, file: 'chanel-bag', name: '샤넬 가방', price: 12000000, category: '패션·잡화', tags: ['가방'], kind: 'floor', w: 1, len: 1 },
  { id: 17, file: 'gucci-bag', name: '구찌 가방', price: 3000000, category: '패션·잡화', tags: ['가방'], kind: 'floor', w: 1, len: 1 },
  { id: 18, file: 'tforce-ram', name: 'T-FORCE DELTA 램', price: 150000, category: '전자기기', tags: ['PC 부품'], kind: 'floor', w: 1, len: 1 },
  { id: 19, file: 'rtx5070', name: 'RTX 5070 그래픽카드', price: 850000, category: '전자기기', tags: ['PC 부품'], kind: 'floor', w: 1, len: 1 },
  { id: 20, file: 'ps5', name: '플레이스테이션 5', price: 700000, category: '전자기기', tags: ['게임기'], kind: 'floor', w: 1, len: 1 },
  { id: 21, file: 'dualsense', name: '듀얼센스', price: 90000, category: '전자기기', tags: ['게임기'], kind: 'floor', w: 1, len: 1 },
  { id: 22, file: 'rolex', name: '롤렉스 데이저스트 26', price: 9000000, category: '패션·잡화', tags: ['손목시계'], kind: 'floor', w: 1, len: 1 },
  { id: 23, file: 'iphone-duo', name: '아이폰 듀오', price: 1500000, category: '전자기기', tags: ['스마트폰'], kind: 'floor', w: 1, len: 1 },
  { id: 24, file: 'chanel-n19', name: '샤넬 N°19 오 드 퍼퓸', price: 200000, category: '뷰티', tags: ['향수'], kind: 'floor', w: 1, len: 1 },
];

export const CATALOG = RAW.map(({ file, kind, w, len, ...p }) => ({
  ...p,
  file,
  kind,
  imageUrl: thumb(file),
  modelUrl: model(file),
  // 방 화면 목록과 같은 표기: '바닥 2×4칸', '벽 전용 2×1칸'
  sizeLabel: `${kind === 'wall' ? '벽 전용' : '바닥'} ${w}×${len}칸`,
}));

const fileOf = (modelUrl) =>
  String(modelUrl ?? '').split('?')[0].split('/').pop().replace(/\.glb$/i, '');

/**
 * 서버 상품과 같은 상품을 목록에서 찾는다. 3D 모델 파일 이름이 같으면 같은 상품, 없으면 상품명이 같으면 같은 상품.
 * 못 찾으면 null.
 */
export function findInCatalog(product) {
  const file = fileOf(product.modelUrl);
  return (
    (file && CATALOG.find((c) => c.file === file)) ||
    CATALOG.find((c) => c.name === product.name) ||
    null
  );
}

/**
 * 화면에 보이는 정보(이미지, 카테고리, 태그, 칸 수 표기)는 목록 값으로 통일한다.
 * id, 이름, 가격은 서버 값을 그대로 쓴다. 목록에 없는 상품은 서버 값 그대로 보여준다.
 */
export function enrichFromCatalog(product) {
  const match = findInCatalog(product);
  if (!match) return { ...product, sizeLabel: null };
  return {
    ...product,
    imageUrl: match.imageUrl,
    category: match.category,
    tags: match.tags,
    sizeLabel: match.sizeLabel,
  };
}
