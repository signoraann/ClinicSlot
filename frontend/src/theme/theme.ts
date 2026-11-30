import type { ThemeConfig } from 'antd';

/** Палитра «Чернила и бумага». Синхронизировать с tokens.css */
export const colors = {
  ink900: '#141A26',
  ink800: '#1B2433',
  ink700: '#26364F',
  ink500: '#5C6B84',
  ink300: '#A9B3C4',
  accent: '#B83A18',
  accentHover: '#9A2F12',
  accentActive: '#7F250D',
  accentSoft: '#F3DDD3',

  /** Устаревшие имена: оставлены, чтобы не ломать старые страницы */
  mint50: '#EBE6DB',
  mint100: '#D9D4C9',
  mint200: '#A9B3C4',
  mint400: '#26364F',
  mint600: '#B83A18',
  mint700: '#9A2F12',
  mint800: '#7F250D',

  bg: '#F4F1EA',
  surface: '#FCFBF8',
  text: '#161B26',
  textSecondary: '#565C69',
  placeholder: '#858A95',
  border: '#D6D0C3',
  hover: '#ECE8DE',
  chartMuted: '#CFC9BB',
  success: '#2E7556',
  successBg: '#E3F0E8',
  warning: '#9A6410',
  warningBg: '#F6EBD3',
  error: '#B3261E',
  errorBg: '#F7E0DD',
} as const;

export const chartColors = {
  primary: colors.ink700,
  secondary: '#7F8DA6',
  tertiary: '#C5CCD8',
  accent: colors.accent,
  muted: colors.chartMuted,
  grid: colors.border,
  axis: colors.textSecondary,
  loss: colors.error,
} as const;

export const FONT_FAMILY =
    '"Onest Variable", Onest, system-ui, "Segoe UI", sans-serif';

export const MONO_FAMILY =
    '"IBM Plex Mono", ui-monospace, Consolas, monospace';

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: colors.accent,
    colorInfo: colors.ink700,
    colorLink: colors.accent,
    colorSuccess: colors.success,
    colorWarning: colors.warning,
    colorError: colors.error,
    colorText: colors.text,
    colorTextSecondary: colors.textSecondary,
    colorTextTertiary: colors.placeholder,
    colorTextPlaceholder: colors.placeholder,
    colorBgLayout: colors.bg,
    colorBgContainer: colors.surface,
    colorBgElevated: colors.surface,
    colorBorder: colors.border,
    colorBorderSecondary: colors.border,
    colorFillSecondary: colors.hover,
    colorFillTertiary: colors.hover,
    colorPrimaryHover: colors.accentHover,
    colorPrimaryActive: colors.accentActive,
    colorLinkHover: colors.accentHover,
    borderRadius: 4,
    borderRadiusLG: 6,
    borderRadiusSM: 3,
    controlHeight: 40,
    controlHeightLG: 44,
    controlHeightSM: 32,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontSizeHeading3: 26,
    fontSizeHeading4: 18,
    fontSizeHeading5: 16,
    lineHeight: 1.5,
    motionDurationMid: '0.15s',
    motionDurationSlow: '0.18s',
  },
  components: {
    Layout: {
      siderBg: colors.ink900,
      headerBg: colors.surface,
      bodyBg: colors.bg,
      headerHeight: 56,
      triggerBg: colors.ink800,
    },
    Menu: {
      itemBorderRadius: 3,
      itemHeight: 40,
      itemMarginInline: 10,
      itemMarginBlock: 2,
      iconSize: 16,
      activeBarBorderWidth: 0,
      darkItemBg: 'transparent',
      darkSubMenuItemBg: 'transparent',
      darkPopupBg: colors.ink800,
      darkItemColor: '#B6BECD',
      darkItemHoverBg: 'rgba(255, 255, 255, 0.06)',
      darkItemHoverColor: '#FFFFFF',
      darkItemSelectedBg: 'rgba(255, 255, 255, 0.12)',
      darkItemSelectedColor: '#FFFFFF',
      darkGroupTitleColor: '#7D889D',
      groupTitleFontSize: 11,
    },
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
      borderRadius: 4,
      controlHeight: 40,
      fontWeight: 500,
      paddingInline: 18,
    },
    Input: {
      controlHeight: 40,
      borderRadius: 4,
      activeShadow: '0 0 0 3px rgba(184, 58, 24, 0.22)',
      hoverBorderColor: colors.ink500,
      activeBorderColor: colors.accent,
    },
    Select: {
      controlHeight: 40,
      borderRadius: 4,
      optionSelectedBg: colors.accentSoft,
      optionActiveBg: colors.hover,
    },
    DatePicker: {
      controlHeight: 40,
      borderRadius: 4,
      cellActiveWithRangeBg: colors.accentSoft,
      cellHoverBg: colors.hover,
    },
    Card: {
      borderRadiusLG: 6,
      paddingLG: 24,
      headerFontSize: 16,
      colorBorderSecondary: colors.border,
    },
    Table: {
      headerBg: 'transparent',
      headerColor: colors.textSecondary,
      headerSplitColor: 'transparent',
      borderColor: colors.border,
      rowHoverBg: colors.hover,
      rowSelectedBg: colors.accentSoft,
      rowSelectedHoverBg: colors.accentSoft,
      cellPaddingBlock: 13,
      cellPaddingInline: 16,
      headerBorderRadius: 0,
      fontSize: 14,
    },
    Tabs: {
      itemSelectedColor: colors.ink900,
      itemHoverColor: colors.accent,
      inkBarColor: colors.accent,
      itemColor: colors.textSecondary,
      titleFontSize: 14,
      horizontalItemGutter: 28,
    },
    Tag: {
      borderRadiusSM: 3,
      defaultBg: colors.hover,
      defaultColor: colors.textSecondary,
    },
    Modal: {
      borderRadiusLG: 6,
      contentBg: colors.surface,
      headerBg: colors.surface,
    },
    Drawer: {
      colorBgElevated: colors.surface,
    },
    Notification: {
      borderRadiusLG: 6,
    },
    Message: {
      contentBg: colors.surface,
      borderRadiusLG: 4,
    },
    Form: {
      labelFontSize: 13,
      labelColor: colors.text,
      itemMarginBottom: 16,
      verticalLabelPadding: '0 0 6px',
    },
    Typography: {
      titleMarginBottom: '0.35em',
      titleMarginTop: 0,
    },
    Pagination: {
      itemActiveBg: colors.accent,
      borderRadius: 4,
    },
    Segmented: {
      itemSelectedBg: colors.surface,
      trackBg: colors.hover,
      borderRadius: 4,
    },
    Alert: {
      borderRadiusLG: 4,
    },
  },
};

/** @deprecated использовать colors.accent */
export const ACCENT = colors.accent;
