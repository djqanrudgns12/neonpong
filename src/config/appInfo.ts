/**
 * Official application metadata synchronized with package.json via Vite define.
 */
export const APP_INFO = {
  nameKo: '네온 퐁',
  nameEn: 'Neon Pong',
  displayName: '네온 퐁 (Neon Pong)',
  productName: typeof __APP_NAME__ !== 'undefined' ? __APP_NAME__ : 'Neon Pong',
  version: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.2.0',
} as const;
