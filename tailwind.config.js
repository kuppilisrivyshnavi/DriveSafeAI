import { join } from 'path';

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2D6CDF',
        success: '#16845B',
        warning: '#D98A19',
        danger: '#D64545',
        info: '#3B82F6',
        sidebar: '#142235',
        'sidebar-elevated': '#1C2D43',
        canvas: '#F3F5F7',
        surface: '#FFFFFF',
        'surface-muted': '#F8FAFC',
        text: '#182433',
        'text-secondary': '#667385',
        border: '#E3E8EE',
      },
    },
  },
  plugins: [],
};