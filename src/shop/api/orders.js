import { readOrders } from './mockDb';
import { USE_BACKEND, CURRENT_USER_ID } from '../config';
import { getDeliveryStatus } from '../lib/orderUtils';
import { apiClient } from './http';

// 주문 생성은 cart.js의 결제(checkout)에서 처리. 여기는 주문 내역 조회만 담당. (스위치는 config.js)

// 백엔드: GET /api/orders?userId=1 (배송 상태는 서버가 자동으로 ORDERED → SHIPPING → DELIVERED로 바꿈)
async function realFetchOrders() {
  const { data } = await apiClient.get('/orders', { params: { userId: CURRENT_USER_ID } });
  return data;
}

// mock: 시간이 지나면 상태가 바뀌도록 조회할 때마다 계산해서 내려줌
async function mockFetchOrders() {
  return readOrders().map((order) => ({ ...order, status: getDeliveryStatus(order) }));
}

export const fetchOrders = USE_BACKEND.orders ? realFetchOrders : mockFetchOrders;