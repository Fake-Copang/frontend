// 백엔드 연결 설정 

/*
 * 영역별 스위치
 *   false : 브라우저 안의 임시 데이터(mock) 사용  → 백엔드 없이 화면 확인 가능
 *   true  : 실제 백엔드(/api/...) 사용
 *
 * 켜는 순서 가이드
 *   - products : 백엔드 상품에 image_url, category, tags가 채워지면 바로 켜도 됨
 *   - orders, checkout, wallet : 팀원이 '지갑 API + 주문 시 잔액 차감'을 만든 뒤 셋을 같이 켤 것
 *       (checkout만 켜고 orders를 끄면 주문 내역에 안 보이고, wallet을 끄면 잔액이 서버와 따로 놈)
 */
export const USE_BACKEND = {
  products: false, // GET /api/products
  orders: false, //   GET /api/orders?userId=
  checkout: false, // POST /api/orders
  wallet: false, //   GET /api/wallet?userId=, POST /api/wallet/check-in?userId=
};

// 로그인이 아직 없어서 모든 요청에 이 사용자 id를 고정해서 보냄 (TODO: 로그인 연동 시 교체)
export const CURRENT_USER_ID = 1;

// 무료 충전 UI 표시 여부. 서버에 충전 API가 없다면 false로 
export const SHOW_CHARGE = false;