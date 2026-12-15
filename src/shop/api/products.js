import { USE_BACKEND as BACKEND } from '../config';
import { apiClient as backendClient } from './http';
import { CATALOG, enrichFromCatalog } from '../data/catalog';

// true: 우리 Spring Boot 백엔드(/api/products) / false: 임시 상품 목록(data/catalog.js) (스위치는 config.js)
const USE_BACKEND = BACKEND.products;

/*
 * 화면(UI)은 항상 아래 모양의 상품 객체만 사용한다.
 * { id, name, price, imageUrl, category, tags, sizeLabel, modelUrl }
 * 서버 응답을 이 모양으로 맞추고, 화면에 보이는 정보는 data/catalog.js와 통일한다.
 */
function fromBackend(p) {
  return enrichFromCatalog({
    id: p.id,
    name: p.name,
    price: p.price,
    imageUrl: p.imageUrl,
    category: p.category,
    tags: p.tags ?? [],
    modelUrl: p.modelUrl,
  });
}

// 전체 상품 (이름은 예전 그대로지만 가구만이 아니라 24개 전체를 돌려준다)
export async function fetchFurnitureProducts() {
  if (USE_BACKEND) {
    const { data } = await backendClient.get('/products');
    return data.map(fromBackend);
  }
    return [...CATALOG, ...readDevProducts().map(enrichFromCatalog)].map((p) => ({ ...p }));
}

const DEV_KEY = 'mock-dev-products';

function readDevProducts() {
  try {
    return JSON.parse(localStorage.getItem(DEV_KEY)) ?? [];
  } catch {
    return [];
  }
}

export async function createDevProduct(body) {
  if (USE_BACKEND) {
    const { data } = await backendClient.post('/dev/products', body);
    return data;
  }
  const list = readDevProducts();
  const product = {
    id: Date.now(),
    name: body.name,
    price: body.price,
    imageUrl: body.imageUrl,
    modelUrl: body.modelUrl,
    category: body.category,
    tags: body.tags,
  };
  localStorage.setItem(DEV_KEY, JSON.stringify([...list, product]));
  return product;
}

export async function fetchProductById(id) {
  if (USE_BACKEND) {
    const { data } = await backendClient.get(`/products/${id}`);
    return fromBackend(data);
  }
    const found = [...CATALOG, ...readDevProducts()].find((p) => String(p.id) === String(id));
  if (!found) throw new Error(`상품을 찾을 수 없어요: ${id}`);
  return { ...found };
}

// 이름, 카테고리, 태그에서 검색 (백엔드에 검색 API가 없어서 전체를 가져와 거른다)
export async function searchFurnitureProducts(query) {
  const all = await fetchFurnitureProducts();
  const keyword = query?.trim().toLowerCase();
  if (!keyword) return all;
  return all.filter((p) =>
    [p.name, p.category, ...(p.tags ?? [])].some((v) => v?.toLowerCase().includes(keyword))
  );
}

// 카테고리 필터 버튼용: 상품에 나온 순서대로 중복 제거
export function extractCategories(products) {
  return [...new Set(products.map((p) => p.category).filter(Boolean))];
}
