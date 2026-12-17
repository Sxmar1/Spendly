import { useColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { LIGHT, DARK } from '../constants/theme';

// This is the part where we decide if the app should be dark, using the Profile choice or the phone's setting
export default function useTheme() {
  const phoneScheme = useColorScheme();
  let choice = useSelector((state) => state.settings.theme);
  if (!choice) {
    choice = 'system';
  }

  let isDark = false;
  if (choice === 'dark') {
    isDark = true;
  } else if (choice === 'system' && phoneScheme === 'dark') {
    isDark = true;
  }

  if (isDark) {
    return { colors: DARK, isDark: true };
  }
  return { colors: LIGHT, isDark: false };
}

// This is the part where we build a screen's styles with the current colours
export function useThemedStyles(makeStyles) {
  const theme = useTheme();
  const styles = makeStyles(theme.colors, theme.isDark);
  return { colors: theme.colors, isDark: theme.isDark, styles: styles };
}
