/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', './shared/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Mitr', 'system-ui', 'sans-serif'],
        // หน้าลูกค้า: ตัวอักษรมีหัว (serif) สไตล์ป้ายร้านคราฟต์
        craft: ['Pridi', '"Noto Serif Thai"', 'Georgia', 'serif'],
        body: ['"IBM Plex Sans Thai"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // โทนร้านกาแฟ: กระดาษอุ่น + หมึกเข้มคั่วกลาง + สีอิฐ/คาราเมลเป็นจุดเด่น
        paper: '#FAF6EF',
        ink: '#2B1B12',
        muted: '#8A7560',
        line: '#E4D8C7',
        brick: { DEFAULT: '#8C3B2E', dark: '#6E2E24', light: '#FBEEE9' },
        caramel: { DEFAULT: '#BD8B2E', light: '#FBF0DA' },
        forest: { DEFAULT: '#3F6B4A', light: '#E4F0E6' },
        rust: { DEFAULT: '#AE4B3A', light: '#FBEAE6' },
        // โทนหลังร้าน: จอ KDS มืด อ่านง่ายในที่แสงจ้า
        roast: {
          bg: '#1C140F',
          surface: '#271C15',
          raised: '#32251B',
          border: '#423122',
          ink: '#F4ECE1',
          muted: '#AD9680',
        },
        // โทนหน้าลูกค้า (คราฟต์คาเฟ่): ครีม + เอสเปรสโซ + ดินเผา + เสจ
        cream: { DEFAULT: '#F6EEDF', deep: '#EDE0C8', card: '#FFFBF4' },
        espresso: { DEFAULT: '#2A1A10', soft: '#6E5A47' },
        terra: { DEFAULT: '#A8452B', dark: '#8A3520', tint: '#F7E4D9' },
        sage: { DEFAULT: '#4A6B4F', tint: '#E3ECDF' },
        honey: { DEFAULT: '#C98A1B', tint: '#F8E9C8', ink: '#7A5200' },
        crumb: '#DCCDB4',
        brickLite: '#C76E5A',
        caramelLite: '#E0A63F',
      },
      borderRadius: { xl2: '1.25rem' },
      boxShadow: {
        card: '0 1px 2px rgba(43,27,18,0.06)',
        lift: '0 1px 0 rgba(42,26,16,0.05), 0 8px 20px -10px rgba(42,26,16,0.28)',
      },
    },
  },
  plugins: [],
};
