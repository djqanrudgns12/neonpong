# 🏓 네온 퐁 (Neon Pong) v1.2.0

사이버펑크 네온 아케이드 2D 핑퐁 게임 **네온 퐁 (Neon Pong)** 입니다.
초고속 Swept AABB 연속 충돌 물리 엔진, 네온 사이버펑크 캔버스 렌더링, Web Audio API 절차적 신스 사운드를 탑재한 정적 웹 & 데스크톱 아케이드 게임입니다.

- **공식 프로젝트명**: 네온 퐁 (Neon Pong)
- **버전**: `1.2.0`
- **패키지명 / App ID**: `neonpong` / `com.djqanrudgns12.neonpong`

## 주요 특징

- **Zero-DB 클라이언트 로컬 캐싱 아키텍처**: 별도 데이터베이스 서버나 백엔드 API 없이 브라우저 내부에 모든 상태를 저장/캐싱합니다.
  - **1차 캐시 (Memory Map)**: 게임 루프 중 0ms 지연의 인메모리 write-through 캐시
  - **2차 영속 저장 (LocalStorage)**: 프로필, 코인, 인벤토리/장착 스킨, 최근 50경기 전적(`MatchLog`), 사운드/난이도/CRT 설정
  - **3차 복구 미러 (IndexedDB)**: `neon_pong_local_cache_v1`에 비동기 미러링 및 자동 복원 + 다중 탭 `storage` 이벤트 동기화
  - **JSON 백업 내보내기 / 불러오기**: 설정 모달에서 로컬 저장 데이터를 `.json` 파일로 내보내거나 복원 가능
- **듀얼 빌드 호환 (`base: './'`)**: GitHub Pages 정적 웹 배포 및 Electron 데스크톱 빌드 지원
- **게임 모드 & 시스템**:
  - `1인용 vs AI` (쉬움 / 보통 / 어려움 궤적 예측 엔진)
  - `2인 로컬 대전 (PvP)` (`1P: [W]/[S]`, `2P: [▲]/[▼]`)
  - 정확히 2점 차 열세 시 발동하는 `초광속 하이퍼 스매시` 특수 공격
  - 사이버 상점 / 락커룸 (패들, 테이블, 볼 트레일 스킨 구매 및 장착)
  - 서브 미니게임 포함 (`동물 상식 퀴즈`, `인공지능 끝말잇기`)

## 로컬 실행 및 빌드

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 린트 & 타입 체크 & 웹 프로덕션 빌드 (GitHub Pages용 dist/ 생성)
npm run lint
npm run build:web

# 로컬 빌드 프리뷰
npm run preview

# 데스크톱 Electron 빌드 (선택)
npm run build:electron
```

## GitHub Pages 배포

`.github/workflows/deploy-pages.yml` 워크플로우가 `main` 브랜치 푸시 시 자동으로 린트, 웹 빌드(`dist/`), GitHub Pages 업로드를 수행합니다.

- 저장소 Settings → Pages → **Source**를 **GitHub Actions**로 설정하면 `https://djqanrudgns12.github.io/neonpong/` 주소에서 바로 플레이할 수 있습니다.
