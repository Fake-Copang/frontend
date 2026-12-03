
import {
  DAILY_GRANT,
  readBalance,
  writeBalance,
  readLastCheckIn,
  writeLastCheckIn,
  todayKey,
} from './mockDb';
import { USE_BACKEND, userParams } from '../config';
import { apiClient } from './http';

export { DAILY_GRANT };

/* ---------------- 실제 API ---------------- */

// 지갑 조회
async function realFetchWallet() {
  const { data } = await apiClient.get('/wallet', {
    params: userParams(),
  });
  return data;
}

// 출석체크
async function realCheckIn() {
  const { data } = await apiClient.post(
    '/wallet/check-in',
    null,
    {
      params: userParams(),
    }
  );
  return data;
}

// 개발자 전용 충전
async function realChargeWallet(amount) {
  const { data } = await apiClient.post(
    '/wallet/dev-charge',
    { amount }
  );
  return data;
}

/* ---------------- 임시 Mock ---------------- */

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

async function mockCheckIn() {
  if (readLastCheckIn() === todayKey()) {
    throw mockError(
      '오늘은 이미 출석체크를 했어요',
      409
    );
  }

  writeBalance(readBalance() + DAILY_GRANT);
  writeLastCheckIn(todayKey());

  return mockFetchWallet();
}

async function mockChargeWallet(amount) {
  if (
    !Number.isInteger(amount) ||
    amount <= 0 ||
    amount > 1_000_000
  ) {
    throw mockError(
      '충전 금액이 올바르지 않아요',
      400
    );
  }

  writeBalance(readBalance() + amount);

  return mockFetchWallet();
}

export const fetchWallet = USE_BACKEND.wallet
  ? realFetchWallet
  : mockFetchWallet;

export const checkIn = USE_BACKEND.wallet
  ? realCheckIn
  : mockCheckIn;

export const chargeWallet = USE_BACKEND.wallet
  ? realChargeWallet
  : mockChargeWallet;
