# Fake Copang — Frontend

가상 화폐로 상품을 "가짜로" 주문하고, 배송이 끝난 상품을 내 방에 3D로 배치해 보는 모의 쇼핑 사이트의 프론트엔드예요.

**배포 주소:** https://frontend-fakepang.vercel.app

## 주요 기능

| 화면 | 기능 |
| --- | --- |
| 로그인·회원가입 | 이메일 로그인, 회원가입(이메일 중복확인, 닉네임), 새로고침 후 로그인 유지 |
| 상품 목록 | 상품 조회, 장바구니 담기 |
| 장바구니·주문 | 가상 화폐로 주문, 주문 내역과 배송 상태(주문 → 배송 중 → 배송 완료) 확인 |
| 내 지갑 | 잔액 확인, 하루 한 번 출석 보상 |
| 내 방 | 배송 완료된 상품을 3D 방에 칸 단위로 배치 |

### 내 방(방 배치) 기능

- 왼쪽 목록에서 상품을 방으로 드래그해 배치하고, 방 안에서 옮기기·90도 회전·목록으로 빼기
- 바닥 8×8칸, 벽 2면(각 가로 8칸 × 높이 5칸). 벽 전용 상품은 벽에만 걸 수 있음
- 겹치거나 방 밖으로 나가는 칸은 주황색으로 표시되고 놓이지 않음
- 침대·책상 위에 작은 상품 올리기 (가구를 옮기면 위의 상품도 함께 이동)
- 되돌리기/다시하기, 저장, 저장 안 하고 나가기 확인
<img width="1671" height="830" alt="스크린샷 2026-12-15 오후 12 59 46" src="https://github.com/user-attachments/assets/6c3a9093-e567-4c27-af6c-889e47f0776f" />

## 기술 스택

- React 19 + Vite 7
- React Three Fiber, drei, three.js (3D 방)
- Zustand (방 배치·로그인 상태), TanStack Query (주문 데이터)
- 백엔드: Spring Boot (별도 저장소), 세션 쿠키 로그인

## 실행 방법

**필요한 것:** Node.js 24 LTS

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173`을 열면 돼요.

Windows PowerShell에서 `npm`이 "스크립트를 실행할 수 없으므로" 오류를 내면, 아래 명령을 한 번 실행하고 `Y`를 입력하세요.

```bash
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### 백엔드 연결 (`.env`)

프로젝트 폴더(`package.json`이 있는 곳)에 `.env` 파일을 만들어요. `.env`는 커밋하지 않아요.

```
VITE_API_URL=/api
API_PROXY_TARGET=https://백엔드-주소
```

| 변수 | 설명 |
| --- | --- |
| `VITE_API_URL` | 프론트가 요청할 주소. `/api`로 두면 Vite 프록시를 거쳐 CORS 없이 연결돼요. 비워두면 방 배치는 임시 데이터로 동작해요. |
| `API_PROXY_TARGET` | 실제 백엔드 주소 (끝에 `/api`를 붙이지 않음). 없으면 `http://localhost:8080` |
| `VITE_USE_AUTH_API` | `true`면 로그인·회원가입을 서버로 요청해요. 없으면 임시 계정으로 동작해요. |

`.env`를 바꾸면 `npm run dev`를 다시 켜야 반영돼요.

### 테스트 계정

백엔드 로그인 API를 쓰지 않을 때(`VITE_USE_AUTH_API`가 없을 때) 쓸 수 있어요.

- 이메일: `test@test.com`
- 비밀번호: `test1234`

## 폴더 구조

```
src/
├── auth/            로그인·회원가입
├── room/            방 배치 (3D)
│   ├── api/         방 데이터 요청, 임시 데이터
│   ├── store/       배치 상태, 칸 계산 규칙
│   ├── scene/       3D 장면 (방, 가구, 드래그, 카메라)
│   └── ui/          상품 목록, 상단 바, 확인창
├── shop/            상품·장바구니·주문·지갑
├── App.jsx
└── main.jsx
public/
├── models/          3D 모델 (.glb) 24개
└── thumbnails/      상품 사진 (.png) 24개
```

## 3D 모델

모든 모델은 웹용으로 압축했어요(meshopt + WebP 텍스처, 최대 1024px). 24개 합계 약 19.5MB예요.
모델은 칸 크기 안에 맞게 자동으로 줄여서 배치돼요.

### 가구 10종 — 직접 제작

Claude(AI)가 Blender로 처음부터 만든 모델이에요. 외부 에셋이나 사진을 쓰지 않아서 **출처 표시 없이 자유롭게 쓸 수 있어요.**

| 파일 | 상품 | 위치 | 칸 |
| --- | --- | --- | --- |
| `bed.glb` | 1인용 침대 | 바닥 (위에 올리기 가능) | 2×4 |
| `desk.glb` | 원목 책상 | 바닥 (위에 올리기 가능) | 3×1 |
| `chair.glb` | 사무용 의자 | 바닥 | 1×1 |
| `shelf.glb` | 3단 책장 | 바닥 | 2×1 |
| `sofa.glb` | 2인용 소파 | 바닥 | 3×1 |
| `rug.glb` | 러그 | 바닥 | 3×2 |
| `lamp.glb` | 스탠드 조명 | 바닥 | 1×1 |
| `frame.glb` | 액자 | 벽 | 2×1 |
| `wall-shelf.glb` | 벽 선반 | 벽 | 3×1 |
| `clock.glb` | 벽시계 | 벽 | 1×1 |

- 앞면은 방 안쪽을 봐요. 의자만 예외로 뒷벽(책상) 쪽을 봐요.
- 책상 상판 높이는 정확히 0.75라서, 위에 올린 상품이 상판에 딱 붙어요.

### 상품 14종 — 외부 모델 (출처 표시 필요)

모두 바닥 1×1칸이고, 침대·책상 위에 올릴 수 있어요. Sketchfab에서 받아 압축했고, 일부는 방향을 바로잡거나 상자를 추가했어요.

| 파일 | 상품 | 원본 모델 | 제작자 | 라이선스 |
| --- | --- | --- | --- | --- |
| `switch2-box.glb` | 닌텐도 스위치 2 | [Nintendo Switch 2 box](https://sketchfab.com/3d-models/nintendo-switch-2-box-a2f1e6a487a44823b5d82e060024f42e) | rtql8d | CC BY 4.0 |
| `gucci-shoes.glb` | 구찌 신발 | [Gucci shoes](https://sketchfab.com/3d-models/gucci-shoes-ed083ae5f5014f20b60157fe0a17dac4) | Aditya.Som | CC BY 4.0 |
| `jordan1-dior.glb` | 에어 조던 1 로우 디올 | [Air Jordan 1 Low Dior](https://sketchfab.com/3d-models/air-jordan-1-low-dior-cc4e34d5480b4eea80da16cfc2b95acf) | VTX | CC BY-NC-SA 4.0 |
| `ipad-pro.glb` | 아이패드 프로 | [Apple iPad Pro](https://sketchfab.com/3d-models/apple-ipad-pro-e5ffb3c80b2d4d6690249f8ee2bdafbe) | DatSketch | CC BY-NC 4.0 |
| `macbook-pro-16.glb` | 맥북 프로 16 | [macbook pro M3 16 inch 2024](https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4) | jackbaeten | CC BY 4.0 |
| `chanel-bag.glb` | 샤넬 가방 | [Chanel Leather Bag for Women](https://sketchfab.com/3d-models/chanel-leather-bag-for-women-76b020e7137b4293b09b66c26091f42f) | alitural | CC BY 4.0 |
| `gucci-bag.glb` | 구찌 가방 | [Gucci](https://sketchfab.com/3d-models/gucci-2886ed098a7c4c4ba02a94d38aeba446) | Konstantin R. | CC BY 4.0 |
| `tforce-ram.glb` | T-FORCE DELTA 램 | [TEAMGROUP T-FORCE DELTA DDR5 DDR4 RAM](https://sketchfab.com/3d-models/teamgroup-t-force-delta-ddr5-ddr4-ram-20fca3b38af3438f9d55a169d29450f0) | PolyDavid | CC BY 4.0 |
| `rtx5070.glb` | RTX 5070 그래픽카드 | [Nvidia GeForce RTX 5070 - MSI Gaming X Trio](https://sketchfab.com/3d-models/nvidia-geforce-rtx-5070-msi-gaming-x-trio-26fbe59aa2ab4a749ef71583aefdadd5) | darky.vip21 | CC BY 4.0 |
| `ps5.glb` | 플레이스테이션 5 | [PS5](https://sketchfab.com/3d-models/ps5-d788de3735964151a3e24fd59c0f1956) | rtql8d | CC BY 4.0 |
| `dualsense.glb` | 듀얼센스 | [ps5 controller](https://sketchfab.com/3d-models/ps5-controller-f75caead1dc1474195eb32a7f4c71117) | Fred Drabble | CC BY 4.0 |
| `rolex.glb` | 롤렉스 데이저스트 26 | [Rolex watch](https://sketchfab.com/3d-models/rolex-watch-bcb4491bd35949d1bcc6664b58893e8a) | Kunal.Kohli | CC BY 4.0 |
| `iphone-duo.glb` | 아이폰 듀오 | [Apple iPhone Duo Fold Star White 2026 (Animated)](https://sketchfab.com/3d-models/apple-iphone-duo-fold-star-white-2026-animated-240492141edd4594ae13082a7fcbbb29) | extraakash | Sketchfab Standard |
| `chanel-n19.glb` | 샤넬 N°19 오 드 퍼퓸 | [N°19 Chanel Paris (Eau De Parfum)](https://sketchfab.com/3d-models/n19-chanel-paris-eau-de-parfum-81b837b4ad9b41b6a48a1b2950d90981) | B/W Productshots | CC BY 4.0 |

#### 수정한 내용

- 모든 모델: 웹용으로 압축하고, 바닥에 바로 서도록 파일 구조를 정리했어요.
- `dualsense.glb`: 책상에 놓인 것처럼 눕혔어요.
- `chanel-n19.glb`: 누워 있던 병을 똑바로 세웠어요.
- `rolex.glb`: 로고 없는 시계 상자를 새로 만들어 시계를 넣었어요. 상자는 직접 만든 것이라 별도 출처가 없어요.
- `iphone-duo.glb`: 원본의 접히는 애니메이션은 재생되지 않고, 펼친 상태로 보여요.

#### 라이선스 주의

- **CC BY 4.0**: 위 표처럼 제작자와 원본 링크를 표시하면 수정해서 쓸 수 있어요.
- **CC BY-NC / CC BY-NC-SA** (조던, 아이패드): 비상업적 용도로만 쓸 수 있어요. 조던 모델은 수정본도 같은 라이선스로 공유해야 해요.
- **Sketchfab Standard** (아이폰 듀오): 프로젝트 안에서 쓰는 건 되지만, 모델 파일 자체를 그대로 다시 배포하는 건 허용되지 않아요.

## 알려진 문제

- 개발 모드에서 3D 이름표가 사라질 때(드래그, 화면 이동) 콘솔에 `removeChild` 오류가 뜰 수 있어요. drei의 `Html`과 React 19를 함께 쓸 때 생기는 문제로, 화면 동작에는 영향이 없어요.
