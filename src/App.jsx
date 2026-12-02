import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ProductList from './shop/ui/ProductList';
import Cart from './shop/ui/Cart';
import Orders from './shop/ui/Orders';
import MyWallet from './shop/ui/MyWallet';
import { useWallet } from './shop/hooks/useWallet';
import { clearCart } from './shop/api/mockDb';
import { resetCsrf } from './shop/api/http';
import { setUnauthorizedHandler } from './shop/lib/session';
import { useAuthStore } from './auth/useAuthStore';
import RoomPage from './room/RoomPage';
import './App.css';

const TABS = [
  { key: 'products', label: '상품 목록' },
  { key: 'cart', label: '장바구니' },
  { key: 'orders', label: '주문 내역' },
  { key: 'wallet', label: '내 지갑' },
  { key: 'room', label: '내 방' },
];

export default function App() {
  // TODO: react-router-dom 세팅되면 이 탭 전환 대신 라우트로 교체
  const [page, setPage] = useState('products');
  const { data: wallet } = useWallet();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  // 다른 계정으로 로그인했을 때 이전 사용자의 데이터(잔액, 주문, 장바구니)가 보이지 않도록 비운다
  const clearUserData = useCallback(() => {
    clearCart();
    resetCsrf();
    queryClient.clear();
  }, [queryClient]);

  // 로그인이 풀리면(401) 로그인 화면으로 돌아간다
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearUserData();
      useAuthStore.setState({ user: null });
    });
    return () => setUnauthorizedHandler(null);
  }, [clearUserData]);

  async function handleLogout() {
    try {
      await logout();
      clearUserData();
    } catch {
      alert('로그아웃에 실패했어요. 잠시 후 다시 시도해주세요.');
    }
  }

  if (page === 'room') return <RoomPage onBack={() => setPage('products')} />;

  return (
    <div>
      <nav className="app-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={page === tab.key ? 'is-active' : ''}
            onClick={() => setPage(tab.key)}
          >
            {tab.label}
          </button>
        ))}
        {wallet && <span className="app-tabs__balance">잔액 {wallet.balance.toLocaleString()}원</span>}
        <button type="button" className="app-tabs__logout" onClick={handleLogout}>
          로그아웃
        </button>
      </nav>

      {page === 'products' && <ProductList />}
      {page === 'cart' && (
        <Cart onOrderComplete={() => setPage('orders')} onGoWallet={() => setPage('wallet')} />
      )}
      {page === 'orders' && <Orders />}
      {page === 'wallet' && <MyWallet />}
    </div>
  );
}
