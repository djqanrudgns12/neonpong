# 🏓 PROJECT "네온 퐁 (Neon Pong)" : ULTRA-PRECISION PRD & SYSTEM ARCHITECTURE
> **Version:** 1.2.0  
> **Author:** 15-Year Senior Game System Architect & Lead Product Designer  
> **Target Audience:** Coding Agent (Cursor, Claude, Copilot, Antigravity) & Vibe Coder  
> **Status:** Stage 1 Design Gate Active (Interactive Clarification Ready)

---

## 🚨 [CRITICAL GATE] 기획 세부 수치 선다형 확정 질의 (Interactive Decision Gate)
> **[원칙 준수]** 시스템 아키텍트는 임의로 밸런스 및 조작 파라미터를 단독 결정하지 않습니다.  
> 코딩 에이전트의 구현 시작에 앞서, 아래 **5가지 핵심 항목(Q1~Q5)**에 대한 당신의 선택(A, B, C 중 택1)을 확정해 주십시오.  
> 본 PRD는 아래 기본 권장치(A안)를 기준으로 작성되었으며, 사용자의 선택에 따라 파라미터 테이블이 즉시 치환됩니다.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ [Q1] 1게임 승리 목표 점수 (Match Winning Score)                                        │
│   (A) [Recommended] 아케이드 숏 매치 : 5점 선승제 (판당 2~3분 빠른 호흡, 캐주얼 아케이드 최적)     │
│   (B) 클래식 핑퐁 : 11점 선승제 (2점 차 듀스 룰 적용, 심리전과 역전 가능성 증대)             │
│   (C) 토너먼트 롱 매치 : 21점 선승제 (정통 탁구 룰, 높은 집중력과 체력 요구)                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [Q2] 2인용(2P) 로컬 키보드 조작키 매핑 (Local Multi-Controls)                          │
│   (A) [Recommended] 표준 WS / 상하 화살표 (1P: [W]/[S], 2P: [▲]/[▼])                   │
│   (B) 좌우 분할 컴팩트 (1P: [A]/[Z], 2P: [K]/[M]) - 양손 간섭 최소화 배열              │
│   (C) 완전 커스텀 바인딩 (기본 A안 제공 + 설정 모달에서 사용자가 원하는 키로 재할당 가능)    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [Q3] 상점 론칭 카탈로그 볼륨 및 등급 구성 (Item Catalog Volume)                         │
│   (A) [Recommended] 알짜 런치팩 (총 14종: 패들 6종, 테이블 4종, 볼 트레일 4종)          │
│   (B) 풍성한 볼륨팩 (총 28종: 패들 12종, 테이블 8종, 볼 트레일 8종)                     │
│   (C) 업적 해금형 하이브리드 (상점 구매 8종 + 50연속 랠리 등 도전과제 달성 시 해금 6종)    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [Q4] 경기 결과 보상 코인 지급 밸런스 (Game Economy)                                     │
│   (A) [Recommended] 승자 독식 & 1P 전용 (1P 승리 +100코인, 패배 +20코인, 2P 모드는 친선용 0)  │
│   (B) 범용 기여도 비례 (1P 승 +100 / 패 +30, 2P 모드도 승자 +50 / 패자 +20 코인 지급)      │
│   (C) 랠리 성과 연동형 (기본 승리 +80코인 + [최대 랠리 횟수 × 2코인] 보너스 지급)            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [Q5] 사운드 시스템 구현 방식 (Audio Architecture)                                       │
│   (A) [Recommended] Web Audio API 절차적 합성 (Zero-Asset, 무용량, 8bit/레트로 신스 완벽 재현) │
│   (B) 외부 사운드 에셋 파일 로드 (.ogg/.mp3 기반의 풍부한 스튜디오 사운드 및 BGM)          │
│   (C) 하이브리드 구성 (타격/충돌 효과음은 Web Audio API 실시간 합성 + BGM만 배경 루프 음원)  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

# 1. TCREI 프레임워크 개요

| 프레임워크 단계 | 전략적 정의 및 목표 명세 |
| :--- | :--- |
| **T (Task)** | • 단일 실행 파일(`.exe`, Windows Desktop) 및 GitHub Pages(정적 Web) 듀얼 빌드 호환.<br>• 60fps+ 네온 사이버펑크 아케이드 2D 핑퐁 게임의 무결점 구현을 위한 PRD 및 아키텍처 명세. |
| **C (Context)** | • **클라이언트 퍼스트 & 서버리스 로컬 실행**: 기본 상태는 LocalStorage/IndexedDB에 무결점 영속화.<br>• **클라우드 DB 즉시 이관 가능 구조**: DIP(의존성 역전 원칙)에 기반한 Repository Interface 추상화로 Supabase/PostgreSQL 백엔드 플러그인 교체 보장. |
| **R (References)** | • GitHub 오픈소스 아케이드 물리 엔진 및 Swept AABB CCD(Continuous Collision Detection) 터널링 방지 알고리즘.<br>• Reddit `r/gamedev`, `r/webdev`에서 검증된 패들 스핀/접촉 각도 전이 수학 공식 및 휴리스틱 AI 3단계 반응 모델. |
| **E (Evaluate)** | • **성능**: 60fps 고정 방어 (Frame Drop < 1%).<br>• **물리**: 공의 속도가 2500px/s 이상 극한 도달 시에도 벽/패들 터널링 0건 보장.<br>• **데이터**: CRUD 트랜잭션 멱등성 보장, 인벤토리/코인 불일치 0건.<br>• **시각**: Common ~ Legendary 4단계 등급별 셰이더/파티클 시각적 차별성 100% 검증. |
| **I (Iterate)** | • 상단 [Interactive Decision Gate] 피드백을 통해 세부 파라미터 즉각 확정 후 단위 구현 스프린트로 직결. |

---

# 2. 클린 아키텍처 (Clean Architecture) & 듀얼 배포 설계

본 시스템은 **어떠한 외부 프레임워크나 렌더러에도 종속되지 않는 순수 TypeScript 도메인 레이어**를 핵심에 둡니다.

```mermaid
flowchart TD
    subgraph Presentation_Layer["Presentation Layer (UI & Rendering)"]
        UI["React 19 Components (HUD, Menu, Shop, Settings)"]
        Renderer["PixiJS v8 Canvas (Entities, Neon Bloom, CRT Shader, Particles)"]
    end

    subgraph Application_Layer["Application Layer (Use Cases)"]
        MatchUC["PlayMatchUseCase / MatchEngine"]
        ShopUC["PurchaseItemUseCase / EquipItemUseCase"]
        UserUC["ManageUserProfileUseCase / SettingsUseCase"]
    end

    subgraph Domain_Layer["Domain Layer (Pure TypeScript - Zero External Deps)"]
        Physics["Physics Engine (Swept AABB CCD, Vector2D, Reflection/Spin)"]
        BallPaddle["Entities (Ball, Paddle, Field, ScoreBoard)"]
        AI["AI Decision Model (Easy, Normal, Hard Predictive Engine)"]
        MatchSM["Match State Machine (Ready, InPlay, PointScored, GameOver)"]
    end

    subgraph Infrastructure_Layer["Infrastructure Layer (Data & Platform)"]
        RepoIF["<< Interface >>\nIUserRepository / IInventoryRepository / IMatchLogRepository"]
        LocalAdapter["LocalAdapter (LocalStorage / IndexedDB Implementation)"]
        CloudAdapter["CloudAdapter (Supabase / PostgreSQL REST API - Ready for Swap)"]
        AudioAdapter["AudioEngine (Web Audio API Synthesizer)"]
        PlatformAdapter["Platform Window (Vite SPA Web / Electron IPC Bridge)"]
    end

    UI --> Application_Layer
    Renderer --> Application_Layer
    Application_Layer --> Domain_Layer
    Application_Layer --> RepoIF
    LocalAdapter -.->|implements| RepoIF
    CloudAdapter -.->|implements| RepoIF
```

### 계층별 책임 및 격리 원칙
1. **Domain Layer (`src/domain/`)**:
   - 순수 TypeScript만 사용 (`Math`, `Array` 등 언어 내장 API 외 `import` 금지).
   - `Ball`, `Paddle`, `Vector2D`, `CollisionEngine`, `AIDriver` 등 게임의 본질적 규칙과 수학 계산 담당.
2. **Application Layer (`src/usecases/` or `src/application/`)**:
   - 게임 루프의 틱(Tick) 오케스트레이션, 경기 결과 정산, 코인 차감/지급, 아이템 장착 트랜잭션 등 비즈니스 시나리오 처리.
3. **Presentation Layer (`src/presentation/`)**:
   - **React 19**: 로비, 상점, 설정, 인벤토리, 매치 히스토리 모달, HUD 점수판 렌더링 (TailwindCSS v4 활용).
   - **PixiJS v8**: 캔버스 내 게임 필드, 패들, 볼, 네온 블룸 필터(`@pixi/filter-glow` 또는 커스텀 GLSL), CRT 스캔라인 포스트 프로세싱.
4. **Infrastructure Layer (`src/infrastructure/` or `src/data/`)**:
   - 데이터 저장소 구현체, Web Audio API 사운드 합성기, Electron IPC / Window API 핸들러.

### 듀얼 배포 아키텍처 (Single EXE & GitHub Pages)
- **Vite 설정 (`vite.config.ts`)**: `base: './'` 상대경로를 사용하여 파일 프로토콜(`file://`)과 웹 루트 어디서든 동일하게 동작.
- **Single EXE Target**: Electron + `electron-builder`를 통해 NSIS 인스톨러 및 단일 포터블 `.exe` 생성. `file://` 기반 로컬 에셋 로드.
- **GitHub Pages Target**: `npm run build` 결과물인 `/dist` 폴더를 GitHub Pages 브랜치 또는 GitHub Actions를 통해 무설치 웹 즉시 배포.

---

# 3. CRUD 데이터 아키텍처 및 스키마 명세

시스템의 모든 영속 상태는 관계형 DB(PostgreSQL/Supabase)와 100% 상응하는 DDL 및 JSON 스키마로 관리됩니다.

### 3.1. 엔티티별 CRUD 라이프사이클 정의표

| 도메인 엔티티 | Create (생성) 시점 | Read (조회) 시점 | Update (수정) 시점 | Delete (삭제/초기화) 시점 | 검증 및 비즈니스 규칙 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Users (유저/지갑)** | 앱 최초 구동 시 기본 계정 생성 (`user_id: 'default'`) | 앱 초기화 시 잔액, 닉네임 로드 | 경기 완료 보상 지급, 상점 아이템 구매로 코인 차감 | 설정 메뉴의 '데이터 완전 초기화' 클릭 시 | • `coins >= 0` (잔액 음수 불가)<br>• 닉네임 길이 1~12자 영문/숫자/한글 |
| **Items (카탈로그)** | 시스템 초기 부트스트랩 시 마스터 데이터 등록 | 상점 오픈 시, 인벤토리 아이템 메타데이터 결합 시 | 관리자/패치 업데이트 시 가격/옵션 변경 | 카탈로그는 런타임 삭제 불가 (소프트 삭제 `is_active`) | • `price >= 0`<br>• 중복 `item_id` 불가<br>• 카테고리/등급 ENUM 검증 |
| **User Inventory** | 상점에서 아이템 구매 승인 시 레코드 삽입 | 상점 및 인벤토리 창 로드, 장착 아이템 확인 | `is_equipped` 상태 변경 (동일 카테고리는 1개만 `true`) | 데이터 초기화 시 전체 삭제 | • 미보유 아이템 장착 불가<br>• 동일 아이템 중복 구매 방지(Unique) |
| **Match Logs** | 경기(1P/2P) 종료 시 매치 결과 레코드 삽입 | 전적 통계 모달, 승률 차트 로드 시 | 수정 불가 (Append-Only 불변 데이터) | 데이터 초기화 시 전체 삭제 | • `player1_score`, `player2_score` 유효성<br>• `play_time_seconds > 0` |
| **Settings (설정)** | 앱 최초 구동 시 기본 설정값 자동 생성 | 오디오 재생 전, 게임 시작 전 난이도 판독 | BGM/SFX 볼륨 슬라이더 조절, 키바인딩 변경 시 | '기본값으로 복원' 클릭 시 디폴트 덮어쓰기 | • `volume` 범위: 0.0 ~ 1.0<br>• 1P/2P 조작키 충돌 방지 |

### 3.2. 정규화된 PostgreSQL / Supabase DDL
```sql
-- 1. 유저 및 재화 테이블
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    coins INTEGER NOT NULL DEFAULT 500 CHECK (coins >= 0),
    total_wins INTEGER NOT NULL DEFAULT 0,
    total_losses INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 상점 아이템 카탈로그 (마스터 데이터)
CREATE TYPE item_category AS ENUM ('PADDLE', 'TABLE', 'BALL_TRAIL', 'HIT_FX');
CREATE TYPE item_rarity AS ENUM ('COMMON', 'RARE', 'EPIC', 'LEGENDARY');

CREATE TABLE IF NOT EXISTS items (
    id VARCHAR(50) PRIMARY KEY, -- e.g., 'paddle_cyber_blue'
    name VARCHAR(100) NOT NULL,
    category item_category NOT NULL,
    rarity item_rarity NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    style_payload JSONB NOT NULL, -- 색상 HEX, 글로우 강도, 파티클 스펙
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 유저 인벤토리 및 장착 상태 (N:M 매핑)
CREATE TABLE IF NOT EXISTS user_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id VARCHAR(50) NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    is_equipped BOOLEAN NOT NULL DEFAULT FALSE,
    acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_item UNIQUE(user_id, item_id)
);

-- 4. 매치 로그 (전적 기록)
CREATE TYPE match_mode AS ENUM ('SINGLE_AI_EASY', 'SINGLE_AI_NORMAL', 'SINGLE_AI_HARD', 'LOCAL_PVP');

CREATE TABLE IF NOT EXISTS match_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mode match_mode NOT NULL,
    player1_score INTEGER NOT NULL CHECK (player1_score >= 0),
    player2_score INTEGER NOT NULL CHECK (player2_score >= 0),
    winner VARCHAR(20) NOT NULL, -- 'PLAYER_1', 'PLAYER_2', 'AI'
    coins_rewarded INTEGER NOT NULL DEFAULT 0,
    max_rally_count INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL,
    played_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. 유저 클라이언트 설정
CREATE TABLE IF NOT EXISTS settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    bgm_volume REAL NOT NULL DEFAULT 0.7 CHECK (bgm_volume BETWEEN 0.0 AND 1.0),
    sfx_volume REAL NOT NULL DEFAULT 0.8 CHECK (sfx_volume BETWEEN 0.0 AND 1.0),
    ai_difficulty VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    p1_up_key VARCHAR(20) NOT NULL DEFAULT 'KeyW',
    p1_down_key VARCHAR(20) NOT NULL DEFAULT 'KeyS',
    p2_up_key VARCHAR(20) NOT NULL DEFAULT 'ArrowUp',
    p2_down_key VARCHAR(20) NOT NULL DEFAULT 'ArrowDown',
    crt_shader_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    bloom_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 3.3. 로컬 환경 JSON Schema (TypeScript Interfaces)
```typescript
export interface UserState {
  id: string;
  username: string;
  coins: number;
  totalWins: number;
  totalLosses: number;
  createdAt: string;
}

export type ItemCategory = 'PADDLE' | 'TABLE' | 'BALL_TRAIL' | 'HIT_FX';
export type ItemRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface ShopItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  price: number;
  stylePayload: {
    primaryColor: string;
    secondaryColor?: string;
    glowColor: string;
    glowStrength: number;
    trailLength?: number;
    particleCount?: number;
  };
}

export interface InventoryRecord {
  itemId: string;
  isEquipped: boolean;
  acquiredAt: string;
}

export interface MatchLog {
  id: string;
  mode: 'SINGLE_AI_EASY' | 'SINGLE_AI_NORMAL' | 'SINGLE_AI_HARD' | 'LOCAL_PVP';
  p1Score: number;
  p2Score: number;
  winner: 'P1' | 'P2' | 'AI';
  coinsRewarded: number;
  maxRally: number;
  durationSeconds: number;
  playedAt: string;
}

export interface GameSettings {
  bgmVolume: number;
  sfxVolume: number;
  aiDifficulty: 'EASY' | 'NORMAL' | 'HARD';
  keys: {
    p1Up: string;
    p1Down: string;
    p2Up: string;
    p2Down: string;
  };
  visuals: {
    crtShader: boolean;
    bloomFilter: boolean;
  };
}
```

---

# 4. 코어 게임플레이 물리 및 AI 수학 공식 명세

### 4.1. 가상 좌표계 및 해상도 불변 법칙
- **가상 작업 해상도 (Virtual Canvas)**: `1920 × 1080` (16:9 기준).
- **스케일링 전략**: Viewport 크기 변화에 따라 CSS 레터박스(Letterbox) 및 균등 종횡비 유지(Fit Aspect Ratio). 물리 계산은 항상 가상 해상도 `1920 × 1080` 기반 정수/실수 연산을 수행하며 화면 크기에 따라 렌더링 스케일링만 적용.

### 4.2. 볼-패들 충돌 및 각도 전이 수학 모델
공이 패들의 어느 부위에 맞았는지(정규화 접촉점 $d$)와 패들의 이동 속도($V_{paddle}$)를 결합하여 다이내믹한 반사각을 생성합니다.

```
       Paddle Top (-1.0)  --> -60° 상단 반사
      ┌───────────────┐
      │               │
      │       ●       │   --> d = 0.0 (수평 정면 반사, 0°)
      │               │
      └───────────────┘
       Paddle Bottom (+1.0) --> +60° 하단 반사
```

1. **정규화 접촉 거리 ($d$)**:
   $$d = \frac{Y_{ball} - Y_{paddle}}{H_{paddle} / 2} \quad (-1.0 \le d \le 1.0)$$
2. **기본 반사각 ($\theta$)**:
   $$\theta = d \times \theta_{max} \quad (\theta_{max} = 60^\circ = \frac{\pi}{3} \text{ rad})$$
3. **속도 벡터 계산**:
   $$V_x = \text{Direction} \times |V| \times \cos(\theta)$$
   $$V_y = |V| \times \sin(\theta) + (V_{paddle\_y} \times k_{spin})$$
   - $k_{spin} = 0.25$ (패들 스핀 전이 마찰 계수)
   - 속도 보정 후 벡터 정규화 및 가속 배율 적용:
     $$|V_{new}| = \min(|V_{current}| \times a_{rally}, V_{max})$$
     - 초기 속도 $V_0 = 700\text{ px/s}$
     - 랠리 1회당 가속 계수 $a_{rally} = 1.05$ (+5% 가속)
     - 최고 속도 한계 $V_{max} = 2200\text{ px/s}$

### 4.3. 터널링 완전 방지 (Continuous Collision Detection - Swept AABB)
고속 이동 시 이전 프레임 좌표($P_0$)와 현재 프레임 좌표($P_1$) 사이에 패들을 건너뛰는 **터널링 현상**을 Swept Box 테스트로 100% 방지합니다.

```typescript
// Domain Layer: Swept Collision Math Algorithm (Pure TS)
export interface Box { x: number; y: number; w: number; h: number; }
export interface RayCastHit { hit: boolean; time: number; normalX: number; normalY: number; }

export function sweepAABB(ball: Box, velocityX: number, velocityY: number, paddle: Box): RayCastHit {
  const invEntryX = velocityX > 0 ? (paddle.x - (ball.x + ball.w)) : ((paddle.x + paddle.w) - ball.x);
  const invEntryY = velocityY > 0 ? (paddle.y - (ball.y + ball.h)) : ((paddle.y + paddle.h) - ball.y);
  
  const invExitX = velocityX > 0 ? ((paddle.x + paddle.w) - ball.x) : (paddle.x - (ball.x + ball.w));
  const invExitY = velocityY > 0 ? ((paddle.y + paddle.h) - ball.y) : (paddle.y - (ball.y + ball.h));

  const entryX = velocityX === 0 ? -Infinity : invEntryX / velocityX;
  const entryY = velocityY === 0 ? -Infinity : invEntryY / velocityY;
  const exitX = velocityX === 0 ? Infinity : invExitX / velocityX;
  const exitY = velocityY === 0 ? Infinity : invExitY / velocityY;

  const entryTime = Math.max(entryX, entryY);
  const exitTime = Math.min(exitX, exitY);

  if (entryTime > exitTime || (entryX < 0 && entryY < 0) || entryX > 1 || entryY > 1) {
    return { hit: false, time: 1.0, normalX: 0, normalY: 0 };
  }

  let normalX = 0;
  let normalY = 0;
  if (entryX > entryY) {
    normalX = invEntryX < 0 ? 1 : -1;
  } else {
    normalY = invEntryY < 0 ? 1 : -1;
  }

  return { hit: true, time: entryTime, normalX, normalY };
}
```

### 4.4. 3단계 AI 결정 모델 명세
| AI 난이도 | 반응 지연 시간 (Reaction Latency) | 목표 예측 오차 (Noise Jitter) | 패들 이동 속도 (Speed Cap) | 특수 전략 및 행동 패턴 |
| :--- | :--- | :--- | :--- | :--- |
| **EASY** | 200ms 지연 | $\pm 80\text{px}$ 오차 범위 | $450\text{ px/s}$ | 공이 자신의 진영으로 완전히 넘어와야 반응 시작 |
| **NORMAL** | 100ms 지연 | $\pm 30\text{px}$ 오차 범위 | $750\text{ px/s}$ | 중앙선을 넘는 즉시 Y축 예측 추적 |
| **HARD** | 0ms (실시간) | $\pm 0\text{px}$ (정밀 스위트스팟) | $1100\text{ px/s}$ | 벽면 반사 궤적을 사전 계산(Raycast)하여 패들 모서리로 스핀 유도 공격 |

---

# 5. 네온 아케이드 비주얼 & 절차적 오디오 FX 명세

### 5.1. 렌더링 파이프라인 (PixiJS v8 4단 레이어)
1. **Layer 1: Retro Neon Grid (배경)**
   - 짙은 남색/칠흑(`0x050510`) 배경 위로 사이안(`0x00f3ff`) 3D 퍼스펙티브 네온 그리드 라인.
2. **Layer 2: Entities & Afterimage Trails (오브젝트 & 잔상)**
   - 볼 이동 궤적에 따른 잔상 서클 12프레임 알파 페이드 아웃 (`alpha: 0.8 -> 0.0`).
   - 패들 이동 시 사이버 트레일 잔상 블러.
3. **Layer 3: Bloom Filter & Particle Sparks (발광 & 스파크)**
   - 충돌 발생 좌표에서 반경 360도로 뿜어져 나오는 20~30개 네온 스파크 파티클.
   - PixiJS GlowFilter를 전역 및 오브젝트에 적용 (Inner/Outer Strength).
4. **Layer 4: CRT Post-Processing Shader (레트로 감성)**
   - 스캔라인(Scanlines), 배럴 왜곡(Vignette Curved Glass), 색수차(Chromatic Aberration RGB Split).

### 5.2. 아이템 등급(Rarity)별 시각적 차별성 기준표
| 등급 | 기본 색상 구성 | 블룸/글로우 강도 | 애니메이션 효과 | 충돌 파티클 스펙 |
| :--- | :--- | :--- | :--- | :--- |
| **COMMON** | 단색 네온 (Cyan / Green) | 외곽선 1.5px, Glow 4px | 기본 정적 발광 | 충돌 시 단순 점형 스파크 8개 |
| **RARE** | 2톤 그라디언트 (Magenta + Blue) | 외곽선 2.5px, Glow 8px | 0.5Hz 호흡 펄스 (Pulse Glow) | 스파크 16개 + 짧은 페이드 트레일 |
| **EPIC** | 3색 네온 + 메탈릭 코어 | 외곽선 3.5px, Glow 14px | RGB 색상 순환 (Rainbow Shimmer) | 스파크 28개 + 스타 버스트 링 폭발 |
| **LEGENDARY** | 홀로그래픽 골드 & 바이올렛 | 외곽선 5.0px, Glow 22px | 글리치 노이즈 잔상 + 라이트닝 볼트 | 스파크 40개 + 충격파(Shockwave) 왜곡 링 |

### 5.3. Web Audio API 절차적 사운드 합성 명세 (Zero-Asset)
외부 음원 다운로드 없이 브라우저 내장 Web Audio API 오실레이터로 100% 레트로 네온 사운드를 실시간 합성합니다.

```typescript
// Audio Layer: Procedural Synth Engine
export class NeonSoundSynth {
  private ctx: AudioContext;

  constructor() {
    this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }

  // 1. 패들 타격음: 고주파 핑 사운드 (800Hz -> 300Hz 빠른 감쇄)
  playPaddleHit(pitchMultiplier = 1.0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880 * pitchMultiplier, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.6, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  // 2. 벽면 충돌음: 중저음 톡 사운드 (350Hz)
  playWallHit() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // 3. 득점/폭발음: 화이트 노이즈 버스트 + 저음 럼블
  playScoreExplosion() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }
}
```

---

# 6. 상점, 인벤토리 및 코인 경제 시스템 명세

### 6.1. 상점 아이템 런치팩 기본 데이터셋
```json
[
  {
    "id": "paddle_cyber_cyan",
    "name": "사이버 사이안",
    "category": "PADDLE",
    "rarity": "COMMON",
    "price": 0,
    "stylePayload": { "primaryColor": "#00f3ff", "glowColor": "#00f3ff", "glowStrength": 6 }
  },
  {
    "id": "paddle_laser_pink",
    "name": "레이저 펑크 핑크",
    "category": "PADDLE",
    "rarity": "RARE",
    "price": 250,
    "stylePayload": { "primaryColor": "#ff007f", "secondaryColor": "#ff77ff", "glowColor": "#ff007f", "glowStrength": 10 }
  },
  {
    "id": "paddle_hyper_matrix",
    "name": "하이퍼 매트릭스",
    "category": "PADDLE",
    "rarity": "EPIC",
    "price": 600,
    "stylePayload": { "primaryColor": "#00ff66", "secondaryColor": "#ffffff", "glowColor": "#00ff66", "glowStrength": 16, "particleCount": 20 }
  },
  {
    "id": "paddle_solar_eclipse",
    "name": "솔라 이클립스",
    "category": "PADDLE",
    "rarity": "LEGENDARY",
    "price": 1500,
    "stylePayload": { "primaryColor": "#ffaa00", "secondaryColor": "#ff0044", "glowColor": "#ffaa00", "glowStrength": 24, "particleCount": 35 }
  },
  {
    "id": "table_classic_dark",
    "name": "심연의 그리드",
    "category": "TABLE",
    "rarity": "COMMON",
    "price": 0,
    "stylePayload": { "primaryColor": "#050515", "glowColor": "#00f3ff", "glowStrength": 4 }
  },
  {
    "id": "table_synthwave_sunset",
    "name": "신스웨이브 선셋",
    "category": "TABLE",
    "rarity": "EPIC",
    "price": 800,
    "stylePayload": { "primaryColor": "#1a0033", "secondaryColor": "#ff007f", "glowColor": "#ff007f", "glowStrength": 12 }
  },
  {
    "id": "trail_neon_spark",
    "name": "플라즈마 볼 트레일",
    "category": "BALL_TRAIL",
    "rarity": "RARE",
    "price": 300,
    "stylePayload": { "primaryColor": "#00f3ff", "glowColor": "#00ffff", "glowStrength": 8, "trailLength": 16 }
  }
]
```

### 6.2. 트랜잭션 무결성 검증 시퀀스
1. **아이템 구매 (`PurchaseItemUseCase`)**:
   - `User.coins >= Item.price` 확인 (부족 시 `INSUFFICIENT_FUNDS` 에러 반환).
   - `Inventory.has(Item.id)` 확인 (보유 중이면 `ALREADY_OWNED` 거절).
   - 단일 원자적 작업(Atomic Transaction)으로 `coins -= price` 및 `Inventory.add(item)` 동시 커밋.
2. **아이템 장착 (`EquipItemUseCase`)**:
   - 대상 아이템이 인벤토리에 실존하는지 확인.
   - 동일 `category`에 속한 기존 장착 아이템의 `isEquipped`를 `false`로 일괄 갱신.
   - 대상 아이템의 `isEquipped`를 `true`로 설정 후 영속화.

---

# 7. 코딩 에이전트(Coding Agent)를 위한 단계별 구현 로드맵

코딩 에이전트는 본 로드맵의 Step 1부터 순서대로 모듈을 작성하고 검증합니다.

```
Step 1: Domain Entities & Math Engine (Zero-Dependency TypeScript)
  ├── Vector2D.ts, Box.ts, CollisionEngine.ts (Swept AABB)
  ├── Ball.ts, Paddle.ts, Field.ts
  └── AIDriver.ts (Easy, Normal, Hard)

Step 2: State Machine & UseCases
  ├── MatchStateMachine.ts (Ready -> Serve -> InPlay -> Goal -> GameOver)
  ├── IStorageRepository.ts (추상화 인터페이스)
  ├── LocalStorageRepository.ts (기본 로컬 저장소 구현)
  └── PlayMatchUseCase.ts, ShopUseCase.ts

Step 3: Web Audio Synth System
  └── NeonSoundSynth.ts (Web Audio API 오실레이터 핑퐁 사운드)

Step 4: PixiJS v8 캔버스 렌더링 파이프라인
  ├── CanvasContainer.tsx (React 마운트 브릿지)
  ├── NeonRenderer.ts (엔티티 렌더링, 잔상 트레일, 충돌 파티클)
  └── Shaders (CRT 스캔라인, 블룸 글로우 필터)

Step 5: React 19 UI & 메인 플로우
  ├── LobbyScreen.tsx (모드 선택: 1P vs AI, 2P 로컬)
  ├── GameHUD.tsx (스코어, 랠리 수 카운터, 일시정지)
  ├── ShopModal.tsx & InventoryModal.tsx
  └── SettingsModal.tsx (사운드 볼륨, 키 매핑, CRT On/Off)

Step 6: 단일 EXE 빌드 및 GitHub Pages 배포 설정
  ├── electron/main.cjs (창 크기 1280x720 고정, 하드웨어 가속)
  ├── vite.config.ts (base: './')
  └── package.json scripts (build -> electron-builder / gh-pages)
```

---

# 8. 품질 평가(Evaluate) 및 QA 검증 체크리스트

| 검증 항목 | 합격 기준 (Success Metrics) | 테스트 방법 및 시나리오 |
| :--- | :--- | :--- |
| **프레임 방어율 (FPS)** | 60.0 FPS 고정 (1% Low > 55 FPS) | Chrome Performance DevTools로 10분 연속 플레이 프로파일링 |
| **물리 터널링 방지** | 패들/벽 뚫림 현상 발생률 0.00% | 디버그 모드에서 볼 속도를 $3500\text{px/s}$로 강제 설정 후 1,000회 충돌 시뮬레이션 |
| **재화/데이터 정합성** | 음수 코인 0건, 중복 구매 0건 | 상점 구매 버튼 1초 내 연속 20회 다중 클릭(Double Click Spam) 테스트 |
| **2인용 키 간섭** | 동시 입력 키 누락(Ghosting) 0건 | 1P [W] 누른 상태에서 2P [▲] 조작 시 양 패들 정상 동시 이동 검증 |
| **듀얼 빌드 호환성** | Web 및 EXE 환경 모두 정상 구동 | 1) GitHub Pages 배포 후 콘솔 404 에러 0건<br>2) Electron 포터블 EXE 실행 후 로컬 저장 데이터 유지 확인 |

---
*End of PRD. Next Step: 사용자 피드백(Q1~Q5) 수렴 즉시 코드 구현에 착수합니다.*
