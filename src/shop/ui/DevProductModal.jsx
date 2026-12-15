import { useEffect, useState } from 'react';
import { DEV_PRESETS, buildDevProduct } from '../data/devPresets';
import { useCreateDevProduct } from '../hooks/useProducts';
import './DevProductModal.css';

const MAX_PRICE = 1000000000;

function errorText(error) {
  const status = error?.response?.status;
  if (status === 403) return '개발자 계정만 상품을 추가할 수 있어요.';
  if (status === 400) return '입력한 내용을 다시 확인해 주세요.';
  return '상품을 추가하지 못했어요. 다시 시도해 주세요.';
}

export default function DevProductModal({ onClose }) {
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [formError, setFormError] = useState('');
  const create = useCreateDevProduct();

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function choose(preset) {
    setSelected(preset);
    setName(preset.name);
    setPrice(String(preset.price));
    setFormError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    const value = Number(price);
    if (!selected) return setFormError('추가할 상품의 모델을 골라 주세요.');
    if (!trimmed) return setFormError('상품 이름을 입력해 주세요.');
    if (!Number.isInteger(value) || value < 1 || value > MAX_PRICE) {
      return setFormError('가격은 1원 이상 10억 원 이하의 정수로 입력해 주세요.');
    }
    setFormError('');
    create.mutate(buildDevProduct(selected, { name: trimmed, price: value }), { onSuccess: onClose });
  }

  const message = formError || (create.isError ? errorText(create.error) : '');

  return (
    <div className="dev-modal__backdrop" onMouseDown={onClose}>
      <form
        className="dev-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dev-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <header className="dev-modal__head">
          <h2 id="dev-modal-title">상품 추가</h2>
          <button type="button" className="dev-modal__close" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>

        <p className="dev-modal__label">3D 모델과 사진</p>
        <div className="dev-modal__grid">
          {DEV_PRESETS.map((preset) => (
            <button
              key={preset.file}
              type="button"
              className={`dev-modal__preset${selected?.file === preset.file ? ' is-active' : ''}`}
              onClick={() => choose(preset)}
            >
              <img src={preset.imageUrl} alt="" />
              <span className="dev-modal__preset-name">{preset.name}</span>
              <span className="dev-modal__preset-size">{preset.sizeLabel}</span>
            </button>
          ))}
        </div>

        <div className="dev-modal__fields">
          <label>
            <span>상품 이름</span>
            <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="상품 이름" />
          </label>
          <label>
            <span>가격 (원)</span>
            <input
              type="number"
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="가격"
            />
          </label>
        </div>

        {message && (
          <p className="dev-modal__error" role="alert">
            {message}
          </p>
        )}

        <footer className="dev-modal__foot">
          <button type="button" className="dev-modal__btn" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="dev-modal__btn dev-modal__btn--primary" disabled={create.isPending}>
            {create.isPending ? '추가 중...' : '추가하기'}
          </button>
        </footer>
      </form>
    </div>
  );
}