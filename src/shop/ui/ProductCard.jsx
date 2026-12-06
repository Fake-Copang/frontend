export default function ProductCard({ product, onAddToCart }) {
  // 방 화면과 같은 칸 수 표기 (예: 바닥 2×4칸, 벽 전용 2×1칸). 목록에서 찾은 상품에만 있다.
  const sizeLabel = product.sizeLabel;

  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <span className="product-card__no-image">이미지 없음</span>
        )}
      </div>
      <div className="product-card__body">
        <div className="product-card__tags">
          {product.category && <span className="chip-tag">{product.category}</span>}
          {sizeLabel && <span className="chip-size">{sizeLabel}</span>}
        </div>
        <h3 className="product-card__title">{product.name}</h3>
        <p className="product-card__price">{product.price.toLocaleString()}원</p>
        <button
          type="button"
          className="product-card__add-btn"
          onClick={() => onAddToCart(product)}
        >
          장바구니 담기
        </button>
      </div>
    </article>
  );
}