import type { ShopItem } from '../domain/types';

export const SHOP_CATALOG: ShopItem[] = [
  // --- PADDLES ---
  {
    id: 'paddle_cyber_cyan',
    name: '사이버 사이안',
    category: 'PADDLE',
    rarity: 'COMMON',
    price: 0,
    style: {
      primaryColor: '#00f3ff',
      glowColor: '#00f3ff',
      glowStrength: 10
    },
    description: '신스웨이브 아케이드의 상징적인 네온 사이안 기본 패들.'
  },
  {
    id: 'paddle_neon_pink',
    name: '레이저 펑크 핑크',
    category: 'PADDLE',
    rarity: 'RARE',
    price: 250,
    style: {
      primaryColor: '#ff007f',
      secondaryColor: '#ff88ff',
      glowColor: '#ff007f',
      glowStrength: 16
    },
    description: '강렬한 마젠타 핑크 레이저 코팅과 펄스 발광.'
  },
  {
    id: 'paddle_matrix_green',
    name: '매트릭스 터미널',
    category: 'PADDLE',
    rarity: 'RARE',
    price: 300,
    style: {
      primaryColor: '#00ff66',
      secondaryColor: '#ccffdd',
      glowColor: '#00ff66',
      glowStrength: 18
    },
    description: '초록빛 디지털 코드 스트림이 흐르는 해커 테마 패들.'
  },
  {
    id: 'paddle_solar_orange',
    name: '솔라 플레어',
    category: 'PADDLE',
    rarity: 'EPIC',
    price: 650,
    style: {
      primaryColor: '#ff7700',
      secondaryColor: '#ffee00',
      glowColor: '#ff6600',
      glowStrength: 24,
      particleColor: '#ffaa00'
    },
    description: '태양의 흑점 폭발을 연상시키는 이글거리는 주황빛 글로우.'
  },
  {
    id: 'paddle_hyper_purple',
    name: '보이드 바이올렛',
    category: 'PADDLE',
    rarity: 'EPIC',
    price: 750,
    style: {
      primaryColor: '#b000ff',
      secondaryColor: '#e088ff',
      glowColor: '#b000ff',
      glowStrength: 26,
      particleColor: '#e088ff'
    },
    description: '심우주의 왜곡된 보이드 에너지로 빚어낸 패들.'
  },
  {
    id: 'paddle_aurora_god',
    name: '오로라 엠페러',
    category: 'PADDLE',
    rarity: 'LEGENDARY',
    price: 1500,
    style: {
      primaryColor: '#ffd700',
      secondaryColor: '#00ffff',
      glowColor: '#ffd700',
      glowStrength: 35,
      particleColor: '#ffffaa'
    },
    description: '순금과 오로라가 공명하는 전설적인 아케이드 챔피언 패들.'
  },

  // --- TABLES ---
  {
    id: 'table_deep_abyss',
    name: '심연의 사이버 그리드',
    category: 'TABLE',
    rarity: 'COMMON',
    price: 0,
    style: {
      primaryColor: '#070716',
      secondaryColor: '#0e122b',
      glowColor: '#00f3ff',
      glowStrength: 8
    },
    description: '어두운 우주 공간과 사이안 그리드 라인.'
  },
  {
    id: 'table_synth_sunset',
    name: '신스웨이브 선셋',
    category: 'TABLE',
    rarity: 'RARE',
    price: 350,
    style: {
      primaryColor: '#1a0026',
      secondaryColor: '#38004f',
      glowColor: '#ff007f',
      glowStrength: 14
    },
    description: '레트로 퓨처리즘 석양 감성의 딥 퍼플 테이블.'
  },
  {
    id: 'table_matrix_core',
    name: '메인프레임 코어',
    category: 'TABLE',
    rarity: 'EPIC',
    price: 800,
    style: {
      primaryColor: '#021208',
      secondaryColor: '#062912',
      glowColor: '#00ff66',
      glowStrength: 20
    },
    description: '사이버펑크 데이터센터 코어 그리드.'
  },
  {
    id: 'table_cyber_gold',
    name: '미다스 콜로세움',
    category: 'TABLE',
    rarity: 'LEGENDARY',
    price: 1800,
    style: {
      primaryColor: '#161002',
      secondaryColor: '#2b2005',
      glowColor: '#ffaa00',
      glowStrength: 28
    },
    description: '황금빛 챔피언십 결승전 전용 사이버 콜로세움.'
  },

  // --- BALL TRAILS ---
  {
    id: 'trail_plasma_cyan',
    name: '플라즈마 사이안',
    category: 'BALL_TRAIL',
    rarity: 'COMMON',
    price: 0,
    style: {
      primaryColor: '#00f3ff',
      glowColor: '#00f3ff',
      glowStrength: 12,
      trailLength: 10
    },
    description: '빠르게 반응하는 기본 사이안 플라즈마 구체.'
  },
  {
    id: 'trail_comet_ruby',
    name: '루비 혜성',
    category: 'BALL_TRAIL',
    rarity: 'RARE',
    price: 280,
    style: {
      primaryColor: '#ff0055',
      glowColor: '#ff0077',
      glowStrength: 18,
      trailLength: 14
    },
    description: '공간을 가르는 붉은 루비빛 혜성 잔상.'
  },
  {
    id: 'trail_electric_spark',
    name: '일렉트릭 썬더',
    category: 'BALL_TRAIL',
    rarity: 'EPIC',
    price: 700,
    style: {
      primaryColor: '#ffff00',
      glowColor: '#ffea00',
      glowStrength: 25,
      trailLength: 18
    },
    description: '번개가 응축되어 고속 비행하는 볼 트레일.'
  },
  {
    id: 'trail_stardust_rainbow',
    name: '스타더스트 프리즘',
    category: 'BALL_TRAIL',
    rarity: 'LEGENDARY',
    price: 1600,
    style: {
      primaryColor: '#ffffff',
      glowColor: '#00ffff',
      glowStrength: 32,
      trailLength: 24
    },
    description: '무지갯빛 스펙트럼과 별가루가 쏟아지는 최상급 트레일.'
  }
];
