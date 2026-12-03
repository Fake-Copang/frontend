import { getCsrf, resetCsrf } from '../../shop/api/http'

const API_URL = import.meta.env.VITE_API_URL
const USER_ID = 1
const model = (file) => `${import.meta.env.BASE_URL}models/${file}.glb`

const MOCK_ITEMS = [
  { id: 'bed', name: '1인용 침대', kind: 'floor', surface: true, w: 2, d: 4, height: 0.55, color: '#f3efe6', model: model('bed') },
  { id: 'desk', name: '원목 책상', kind: 'floor', surface: true, w: 3, d: 1, height: 0.75, color: '#d9c4a3', model: model('desk') },
  { id: 'frame', name: '액자', kind: 'wall', w: 2, h: 1, color: '#ffffff', model: model('frame') },
  { id: 'chair', name: '사무용 의자', kind: 'floor', w: 1, d: 1, height: 0.9, color: '#9aa3ad', model: model('chair') },
  { id: 'shelf', name: '3단 책장', kind: 'floor', w: 2, d: 1, height: 1.8, color: '#e8e2d6', model: model('shelf') },
  { id: 'wall-shelf', name: '벽 선반', kind: 'wall', w: 3, h: 1, color: '#d9c4a3', model: model('wall-shelf') },
  { id: 'sofa', name: '2인용 소파', kind: 'floor', w: 3, d: 1, height: 0.8, color: '#b8c4d6', model: model('sofa') },
  { id: 'clock', name: '벽시계', kind: 'wall', w: 1, h: 1, color: '#ffffff', model: model('clock') },
  { id: 'rug', name: '러그', kind: 'floor', w: 3, d: 2, height: 0.04, color: '#e9d8c4', model: model('rug') },
  { id: 'lamp', name: '스탠드 조명', kind: 'floor', w: 1, d: 1, height: 1.6, color: '#f1e3b8', model: model('lamp') },
  { id: 'switch2', name: '닌텐도 스위치 2', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#e60012', model: model('switch2-box') },
  { id: 'gucci-shoes', name: '구찌 신발', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#f2efe8', model: model('gucci-shoes') },
  { id: 'jordan1-dior', name: '에어 조던 1 로우 디올', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#d9dde3', model: model('jordan1-dior') },
  { id: 'ipad-pro', name: '아이패드 프로', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#3a3a3c', model: model('ipad-pro') },
  { id: 'macbook-pro-16', name: '맥북 프로 16', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#7d7e80', model: model('macbook-pro-16') },
  { id: 'chanel-bag', name: '샤넬 가방', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#1f1f1f', model: model('chanel-bag') },
  { id: 'gucci-bag', name: '구찌 가방', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#8a6a4a', model: model('gucci-bag') },
  { id: 'tforce-ram', name: 'T-FORCE DELTA 램', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#2b2b2b', model: model('tforce-ram') },
  { id: 'rtx5070', name: 'RTX 5070 그래픽카드', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#3d3d3d', model: model('rtx5070') },
  { id: 'ps5', name: '플레이스테이션 5', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#f2f2f2', model: model('ps5') },
  { id: 'dualsense', name: '듀얼센스', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#f2f2f2', model: model('dualsense') },
  { id: 'rolex', name: '롤렉스 데이저스트 26', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#c9a46a', model: model('rolex') },
  { id: 'iphone-duo', name: '아이폰 듀오', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#e8e8e8', model: model('iphone-duo') },
  { id: 'chanel-n19', name: '샤넬 N°19 오 드 퍼퓸', kind: 'floor', stackable: true, w: 1, d: 1, height: 1, color: '#b9b04a', model: model('chanel-n19') },
]

const MOCK_PLACEMENTS = {
  bed: { x: 0, z: 3, rot: 0 },
  desk: { x: 4, z: 0, rot: 0 },
  chair: { x: 5, z: 1, rot: 0 },
  shelf: { x: 1, z: 0, rot: 0 },
  lamp: { x: 7, z: 0, rot: 0 },
  frame: { wall: 'left', col: 4, row: 2 },
  'wall-shelf': { wall: 'back', col: 4, row: 3 }
}

const CELL_CM = 50
const ROW_CM = 30
const DEFAULT_COLOR = '#d6d3ca'
const toCells = (cm, unit) => (cm > 0 ? Math.ceil(cm / unit) : 1)

function normalizeItem(raw) {
  const kind = raw.kind ?? 'floor'
  const sizeX = raw.sizeX ?? raw.size_x
  const sizeY = raw.sizeY ?? raw.size_y
  const sizeZ = raw.sizeZ ?? raw.size_z
  const item = {
    id: String(raw.id),
    name: raw.name,
    kind,
    w: raw.w ?? toCells(sizeX, CELL_CM),
    color: raw.color ?? DEFAULT_COLOR,
    image: raw.image ?? raw.imageUrl ?? raw.image_url ?? null,
    model: raw.model ?? raw.modelUrl ?? raw.model_url ?? null,
    surface: raw.surface ?? raw.isSurface ?? raw.is_surface ?? false,
    stackable: raw.stackable ?? false,
  }
  if (kind === 'wall') {
    item.h = raw.h ?? toCells(sizeY, ROW_CM)
  } else {
    item.d = raw.d ?? toCells(sizeZ, CELL_CM)
    item.height = raw.height ?? (sizeY > 0 ? sizeY / CELL_CM : 1)
  }
  return item
}

let mockSaved = structuredClone(MOCK_PLACEMENTS)
let mockVersion = 0
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export class ApiError extends Error {
  constructor(message, { status, code, itemId } = {}) {
    super(message)
    this.status = status
    this.code = code
    this.itemId = itemId
  }
}

async function toApiError(res, fallback) {
  const body = await res.json().catch(() => null)
  return new ApiError(body?.message || fallback, { status: res.status, code: body?.code, itemId: body?.itemId })
}

export async function fetchRoom() {
  if (!API_URL) {
    await wait(300)
    return { room: { version: mockVersion }, items: MOCK_ITEMS.map(normalizeItem), placements: structuredClone(mockSaved) }
  }
  const res = await fetch(`${API_URL}/room?userId=${USER_ID}`, {
    credentials: 'include',
    headers: { 'ngrok-skip-browser-warning': 'true' },
  })
  if (!res.ok) throw await toApiError(res, '방 정보를 불러오지 못했어요.')
  const data = await res.json()
  return { ...data, items: data.items.map(normalizeItem) }
}

async function putPlacements(placements, version) {
  const headers = { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' }
  const csrf = await getCsrf()
  if (csrf) headers[csrf.headerName] = csrf.token
  return fetch(`${API_URL}/room/placements?userId=${USER_ID}`, {
    method: 'PUT',
    headers,
    credentials: 'include',
    body: JSON.stringify({ version, placements }),
  })
}

export async function saveRoom(placements, version) {
  if (!API_URL) {
    await wait(400)
    if (version !== mockVersion) {
      throw new ApiError('다른 곳에서 배치가 바뀌었어요. 새로고침 후 다시 시도해 주세요', { status: 409, code: 'VERSION_CONFLICT' })
    }
    mockSaved = structuredClone(placements)
    mockVersion += 1
    return { version: mockVersion }
  }
  let res = await putPlacements(placements, version)
  if (res.status === 403) {
    resetCsrf()
    res = await putPlacements(placements, version)
  }
  if (!res.ok) throw await toApiError(res, '배치를 저장하지 못했어요.')
  return res.json()
}