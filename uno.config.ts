import presetRemToPx from '@unocss/preset-rem-to-px'
import presetTagify from '@unocss/preset-tagify'
import presetWind4 from '@unocss/preset-wind4'
import { defineConfig, presetAttributify, presetIcons, presetTypography, presetWebFonts } from 'unocss'

export default defineConfig({
  presets: [
    presetWind4(),
    presetAttributify(),
    presetIcons({
      // scale: 1.2,
      // warn: true,
    }),
    presetTypography(),
    presetTagify(),
    presetRemToPx(),
    presetWebFonts({
      provider: 'google',
      fonts: {
        sans: 'Inter:400,500,600,700',
        mono: 'Fira Code:400,500,600',
      },
    }),
  ],
  theme: {
    colors: {
      primary: {
        50: '#f0fdf4',
        100: '#dcfce7',
        200: '#bbf7d0',
        300: '#86efac',
        400: '#4ade80',
        500: '#22c55e',
        600: '#027b3e',
        700: '#15803d',
        800: '#166534',
        900: '#14532d',
      },
    },
  },
  shortcuts: {
    'flex-center': 'flex justify-center items-center',
    'flex-col-center': 'flex flex-col justify-center items-center',
    'btn-primary': 'px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors',
  },
  rules: [
    ['h-screen-dvh', { height: '100dvh' }],
    ['no-drag', { '-webkit-user-drag': 'none', 'user-drag': 'none' }],
  ],
})
