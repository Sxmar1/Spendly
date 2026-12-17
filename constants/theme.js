// This is the part where we pick the colours for light mode
export const LIGHT = {
  primary: '#1E7B34',
  primaryDark: '#145A24',
  primarySoft: '#E6F4E8',
  onPrimary: '#FFFFFF',

  background: '#F4F7F5',
  card: '#FFFFFF',
  cardAlt: '#EFF4F0',
  text: '#16211A',
  subText: '#66756B',
  border: '#E3EAE5',

  income: '#1E9E4A',
  expense: '#E04848',
  expenseSoft: '#FDECEC',
  warning: '#D99A00',
  warningSoft: '#FFF6DB',
  savings: '#2F80ED',
  savingsSoft: '#E8F1FD',

  heroBackground: '#1E7B34',
  heroText: '#FFFFFF',
  heroSubText: '#CFE8D4',
  heroTrack: 'rgba(255,255,255,0.22)',
  heroInner: 'rgba(0,0,0,0.14)',

  overlay: 'rgba(10,20,14,0.45)',
  shadow: '#0B2914',
};

// This is the part where we pick the colours for dark mode
export const DARK = {
  primary: '#3CCB72',
  primaryDark: '#2BA65A',
  primarySoft: '#173323',
  onPrimary: '#06210F',

  background: '#0D1310',
  card: '#161E19',
  cardAlt: '#1E2822',
  text: '#ECF2EE',
  subText: '#93A399',
  border: '#26322B',

  income: '#45D483',
  expense: '#FF6B6B',
  expenseSoft: '#3A1E1E',
  warning: '#F5C04A',
  warningSoft: '#3A3118',
  savings: '#5B9DFF',
  savingsSoft: '#1A2A40',

  heroBackground: '#15402A',
  heroText: '#ECF2EE',
  heroSubText: '#9FCBAE',
  heroTrack: 'rgba(255,255,255,0.12)',
  heroInner: 'rgba(0,0,0,0.25)',

  overlay: 'rgba(0,0,0,0.65)',
  shadow: '#000000',
};

// This is the part where we set the spacing, corner and text sizes every screen shares
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const RADIUS = { sm: 10, md: 14, lg: 20, pill: 999 };
export const FONT = { tiny: 11, small: 13, body: 15, h3: 17, h2: 20, h1: 26, hero: 36 };

// This is the part where cards get a soft shadow in light mode and a thin border in dark mode
export function cardStyle(colors, isDark) {
  if (isDark) {
    return {
      backgroundColor: colors.card,
      borderRadius: RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
    };
  }
  return {
    backgroundColor: colors.card,
    borderRadius: RADIUS.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  };
}
