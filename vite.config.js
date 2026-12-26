import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 카카오톡 등에서 SVG 미리보기가 비어 보일 수 있어, 1200x630 PNG를 빌드 결과에 포함한다.
// PNG 원본은 base64 텍스트(og-preview-20261226.b64)로 보관한다.
function ogPreviewPng() {
  return {
    name: 'og-preview-png',
    generateBundle() {
      const base64 = readFileSync(new URL('./og-preview-20261226.b64', import.meta.url), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'og-preview-20261226.png',
        source: Buffer.from(base64.replace(/\s/g, ''), 'base64'),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), ogPreviewPng()],
  // GitHub Pages 하위 경로(/petTestMuse/)와 루트 배포 모두에서 동작하도록 상대 경로 사용
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
});
