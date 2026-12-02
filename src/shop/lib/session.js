// 로그인이 풀렸을 때(401) 주문 쪽 API가 App에 알려주기 위한 작은 연결 고리.
// auth 코드를 직접 가져오지 않고, App이 처리 방법을 등록한다.
let handler = null;

export function setUnauthorizedHandler(fn) {
  handler = fn;
}

export function notifyUnauthorized() {
  if (handler) handler();
}
