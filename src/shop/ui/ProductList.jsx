import { useMemo, useState } from 'react';
import { useFurnitureProducts, useProductSearch } from '../hooks/useProducts';
import { extractCategories } from '../api/products';
import { useAddToCart } from '../hooks/useCart';
import ProductCard from './ProductCard';
import DevProductModal from './DevProductModal';
import { useAuthStore } from '../../auth/useAuthStore';
import './ProductList.css';

export default function ProductList() {
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);

  const [showDevModal, setShowDevModal] = useState(false);
  const isDeveloper = useAuthStore((s) => s.user?.role === 'DEVELOPER');

  const { mutate: addToCart } = useAddToCart();
  const allProducts = useFurnitureProducts();
  const searchResults = useProductSearch(query);

  const isSearching = query.trim().length > 0;
  const baseList = isSearching ? searchResults.data : allProducts.data;

  const categories = useMemo(
    () => extractCategories(allProducts.data ?? []),
    [allProducts.data]
  );

  const filteredProducts = useMemo(() => {
    if (!baseList) return [];
    if (!activeCategory) return baseList;
    return baseList.filter((p) => p.category === activeCategory);
  }, [baseList, activeCategory]);

  const isLoading = isSearching ? searchResults.isLoading : allProducts.isLoading;
  const isError = isSearching ? searchResults.isError : allProducts.isError;

  function handleSearchSubmit(e) {
    e.preventDefault();
    setQuery(searchInput);
    setActiveCategory(null);
  }

  function handleAddToCart(product) {
    addToCart(product);
  }

  return (
    <div className="shop">
      <aside className="shop__sidebar">
        <div className="shop__brand">Fake Coupang</div>

        <div className="shop__sidebar-head">
          <h2>상품 목록</h2>
          <span className="shop__count">{filteredProducts.length}개</span>
        </div>

        <form className="shop__search" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="상품명, 카테고리 검색"
          />
          <button type="submit">검색</button>
        </form>

        {!isSearching && categories.length > 0 && (
          <nav className="shop__chips" aria-label="카테고리 필터">
            <button
              type="button"
              className={activeCategory === null ? 'is-active' : ''}
              onClick={() => setActiveCategory(null)}
            >
              전체
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={activeCategory === category ? 'is-active' : ''}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </nav>
        )}

        <p className="shop__hint">상품을 골라 장바구니에 담아보세요. 결제하면 내 방에 배치할 수 있어요.</p>

        {isDeveloper && (
          <button type="button" className="shop__dev-add" onClick={() => setShowDevModal(true)}>
            + 상품 추가
          </button>
        )}
      </aside>

      <main className="shop__main">
        {isLoading && <p className="shop__status">상품을 불러오는 중이에요...</p>}
        {isError && <p className="shop__status">상품을 불러오지 못했어요. 다시 시도해주세요.</p>}
        {!isLoading && !isError && filteredProducts.length === 0 && (
          <p className="shop__status">조건에 맞는 상품이 없어요.</p>
        )}

        <div className="shop__grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </main>

      {showDevModal && <DevProductModal onClose={() => setShowDevModal(false)} />}
    </div>
  );
}