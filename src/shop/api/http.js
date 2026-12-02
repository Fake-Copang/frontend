import axios from 'axios';
import { USE_SESSION } from '../config';
import { notifyUnauthorized } from '../lib/session';

// 방 화면(room/api/roomApi.js)과 같은 환경변수를 사용한다.
//  - VITE_API_URL이 있으면 그 주소로 직접 호출 (예: http://localhost:8080/api, ngrok 주소)
//  - 없으면 '/api' → Vite 개발 서버가 vite.config.js의 proxy로 localhost:8080에 넘겨줌
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const HEADERS = { 'ngrok-skip-browser-warning': 'true' }; // ngrok 경고 페이지 건너뛰기 (방 화면과 동일)

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: HEADERS,
  withCredentials: USE_SESSION, // 세션 쿠키(JSESSIONID)를 함께 보냄
});

/* ---------------- CSRF (세션 로그인 모드에서만) ----------------
 * 백엔드가 쓰기 요청(POST/PUT/PATCH/DELETE)마다 CSRF 토큰 헤더를 요구한다.
 * GET /api/auth/csrf → { headerName, token } 을 받아 한 번만 저장해 두고 재사용한다.
 * - 로그인/로그아웃으로 토큰이 바뀌면 403이 오는데, 그때 토큰을 다시 받아 한 번만 재시도한다.
 * - csrf 엔드포인트가 없는 서버(지금 main)면 토큰 없이 그대로 진행한다.
 */
let csrfPromise = null;

async function loadCsrf() {
  try {
    const { data } = await axios.get(`${API_BASE_URL}/auth/csrf`, {
      headers: HEADERS,
      withCredentials: true,
    });
    return data?.headerName && data?.token ? data : null;
  } catch {
    return null;
  }
}

export function getCsrf() {
  if (!csrfPromise) csrfPromise = loadCsrf();
  return csrfPromise;
}

export function resetCsrf() {
  csrfPromise = null;
}

const SAFE_METHODS = ['get', 'head', 'options'];
const isWrite = (config) => !SAFE_METHODS.includes((config?.method || 'get').toLowerCase());

if (USE_SESSION) {
  apiClient.interceptors.request.use(async (config) => {
    if (!isWrite(config)) return config;
    const csrf = await getCsrf();
    if (csrf) config.headers[csrf.headerName] = csrf.token;
    return config;
  });

  apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const status = error.response?.status;
      const config = error.config;

      // 403: CSRF 토큰이 바뀌었을 수 있음 → 토큰을 다시 받아 한 번만 재시도
      if (status === 403 && config && isWrite(config) && !config.csrfRetried) {
        config.csrfRetried = true;
        resetCsrf();
        return apiClient(config);
      }

      // 401: 로그인이 풀림 → App이 로그인 화면으로 돌려보냄
      if (status === 401) notifyUnauthorized();

      throw error;
    }
  );
}
