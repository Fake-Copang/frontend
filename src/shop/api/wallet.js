import axios from 'axios';
import {
  DAILY_GRANT,
  readBalance,
  writeBalance,
  readLastCheckIn,
  writeLastCheckIn,
  todayKey,
} from './mockDb';
import { USE_BACKEND, CURRENT_USER_ID } from '../config';

export { DAILY_GRANT };

const apiClient = axios.create({ baseURL: '/api' });

/* ---------------- 실제 API (팀원에게 요청한 명세 기준) ---------------- */

// GET /api/wallet?userId=1 → { balance, checkedInToday }
async function realFetchWallet() {
  const { data } = await apiClient.get('/wallet', { params: { userId: CURRENT_USER_ID } });
  return data;
}

// POST /api/wallet/check-in?userId=1 → { balance, checkedInToday } (이미 받았으면 409)
async function realCheckIn() {
  const { data } = await apiClient.post('/wallet/check-in', null, {
    params: { userId: CURRENT_USER_ID },
  });
  return data;
}

// 충전 API는 아직 팀에서 정하지 않음 (보류). 정해지면 경로/응답을 맞출 것. 서버에 없으면 config.js의 SHOW_CHARGE를 false로.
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