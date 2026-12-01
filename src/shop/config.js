// 백엔드 연결 설정 

/*
 * 방 배치 화면(room), 로그인(auth)과 같은 기준으로 동작한다.
 *   .env에 VITE_API_URL이 있다 → 실제 백엔드 사용 (예: VITE_API_URL=/api)
 *   .env가 없다               → 브라우저 안의 임시 데이터(mock)로 동작 (백엔드 없이 화면 확인)
 * VITE_API_URL이 있어도 주문 쪽만 임시 데이터로 보고 싶으면 .env.local에 VITE_USE_MOCK=true 를 적는다.
 *
 * orders, checkout, wallet은 서로 연결돼 있으니 같이 켜고 끌 것
 * (checkout만 켜고 orders를 끄면 주문 내역에 안 보이고, wallet을 끄면 잔액이 서버와 따로 논다).
 */
const USE_REAL = Boolean(import.meta.env.VITE_API_URL) && import.meta.env.VITE_USE_MOCK !== 'true';

export const USE_BACKEND = {
  products: USE_REAL, // GET /api/products
  orders: USE_REAL, //   GET /api/orders?userId=
  checkout: USE_REAL, // POST /api/orders
  wallet: USE_REAL, //   GET /api/wallet?userId=, POST /api/wallet/check-in?userId=
};

// 로그인이 아직 없어서 모든 요청에 이 사용자 id를 고정해서 보냄 (TODO: 로그인 연동 시 교체)
export const CURRENT_USER_ID = 1;

// 무료 충전 UI 표시 여부. 서버에 충전 API가 없다면 false로 
export const SHOW_CHARGE = false;