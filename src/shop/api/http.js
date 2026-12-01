import axios from 'axios';

// 방 화면(room/api/roomApi.js)과 같은 환경변수를 사용한다.
//  - VITE_API_URL이 있으면 그 주소로 직접 호출 (예: http://localhost:8080/api, ngrok 주소)
//  - 없으면 '/api' → Vite 개발 서버가 vite.config.js의 proxy로 localhost:8080에 넘겨줌
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'ngrok-skip-browser-warning': 'true' }, // ngrok 경고 페이지 건너뛰기 (방 화면과 동일)
});
