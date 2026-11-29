import {
  DAILY_GRANT,
  readBalance,
  writeBalance,
  readLastCheckIn,
  writeLastCheckIn,
  todayKey,
} from './mockDb';
import { USE_BACKEND, CURRENT_USER_ID } from '../config';
import { apiClient } from './http';

export { DAILY_GRANT };

/* ---------------- 실제 API (백엔드 명세 기준, 로그인이 없어서 userId=1 고정) ---------------- */

// GET /api/wallet?userId=1 → { balance, checkedInToday }
async function realFetchWallet() {
  const { data } = await apiClient.get('/wallet', { params: { userId: CURRENT_USER_ID } });
  return data;
}

// POST /api/wallet/check-in?userId=1 → { balance, checkedInToday }, 출석 보상 100,000원 (이미 받았으면 409)
async function realCheckIn() {
  const { data } = await apiClient.post('/wallet/check-in', null, {
    params: { userId: CURRENT_USER_ID },
  });
  return data;
}

// 백엔드에 충전 API가 없어서 화면에서 숨겨 둠(config.js의 SHOW_CHARGE=false). 충전을 다시 쓰게 되면 경로/응답을 맞출 것.
async function realChargeWallet(amount) {
  const { data } = await apiClient.post('/wallet/charge', { amount }, {
    params: { userId: CURRENT_USER_ID },
  });
  return data;
}

/* ---------------- 임시 mock (localStorage) ---------------- */

function mockError(message, status) {
  const err = new Error(message);
  err.response = { status };
  return err;
}

async function mockFetchWallet() {
  return {
    balance: readBalance(),
    checkedInToday: readLastCheckIn() === todayKey(),
  };
}

// 출석체크: 하루에 한 번만 DAILY_GRANT만큼 지급
async function mockCheckIn() {
  if (readLastCheckIn() === todayKey()) {
    throw mockError('오늘은 이미 출석체크를 했어요', 409);
  }
  writeBalance(readBalance() + DAILY_GRANT);
  writeLastCheckIn(todayKey());
  return mockFetchWallet();
}

// 무료 충전 (실제 결제 없음)
async function mockChargeWallet(amount) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw mockError('충전 금액이 올바르지 않아요', 400);
  }
  writeBalance(readBalance() + amount);
  return mockFetchWallet();
}

export const fetchWallet = USE_BACKEND.wallet ? realFetchWallet : mockFetchWallet;
export const checkIn = USE_BACKEND.wallet ? realCheckIn : mockCheckIn;
export const chargeWallet = USE_BACKEND.wallet ? realChargeWallet : mockChargeWallet;