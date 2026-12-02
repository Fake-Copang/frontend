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

/*
 * 백엔드가 '세션 로그인 방식'(auth 브랜치: 세션 쿠키 + CSRF)일 때 켜는 스위치.
 * 로그인 화면(auth)과 같은 환경변수 VITE_USE_AUTH_API=true 를 쓴다.
 *   켜짐 → userId를 보내지 않고(서버가 세션으로 사용자를 구분), 쓰기 요청마다 CSRF 토큰을 붙인다.
 *          세션이 풀리면(401) 로그인 화면으로 돌아간다.
 *   꺼짐 → 지금 백엔드 main처럼 ?userId=1 로 요청한다.
 */
export const USE_SESSION = USE_REAL && import.meta.env.VITE_USE_AUTH_API === 'true';

// 세션 로그인을 쓰기 전까지 모든 요청에 이 사용자 id를 고정해서 보냄
export const CURRENT_USER_ID = 1;

// 요청에 붙이는 사용자 정보 (세션 모드에서는 비움)
export const userParams = () => (USE_SESSION ? undefined : { userId: CURRENT_USER_ID });
export const userBody = () => (USE_SESSION ? {} : { userId: CURRENT_USER_ID });

// 무료 충전 UI 표시 여부. 서버에 충전 API가 없다면 false로 
export const SHOW_CHARGE = false;