import type { GlobalThemeOverrides } from 'naive-ui'

export const naiveUIThemeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#1f8f5f',
    primaryColorHover: '#25a26b',
    primaryColorPressed: '#176d49',
    primaryColorSuppl: '#e7f8ef',

    infoColor: '#0ea5e9',
    infoColorHover: '#38bdf8',
    infoColorPressed: '#0284c7',
    infoColorSuppl: '#e0f2fe',

    successColor: '#22c55e',
    successColorHover: '#4ade80',
    successColorPressed: '#16a34a',
    successColorSuppl: '#dcfce7',

    warningColor: '#f59e0b',
    warningColorHover: '#fbbf24',
    warningColorPressed: '#d97706',
    warningColorSuppl: '#fef3c7',

    errorColor: '#ef4444',
    errorColorHover: '#f87171',
    errorColorPressed: '#dc2626',
    errorColorSuppl: '#fee2e2',

    fontFamily: '"Avenir Next", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    fontFamilyMono: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',
    borderRadius: '16px',
  },
  Button: {
    primaryColor: '#1f8f5f',
    primaryColorHover: '#25a26b',
    primaryColorPressed: '#176d49',
    borderRadius: '14px',
    fontWeight: '600',
  },
  Input: {
    borderRadius: '14px',
    borderHover: '1px solid #1f8f5f',
    borderFocus: '1px solid #1f8f5f',
  },
  Card: {
    borderRadius: '24px',
    boxShadow: '0 28px 80px -42px rgba(15, 23, 42, 0.2)',
  },
  Layout: {
    color: '#fcfdfb',
    siderColor: '#f5f8f3',
    siderBorderColor: '#e5ebe6',
    headerColor: '#ffffff',
    headerBorderColor: '#e7ece8',
    footerColor: '#fcfdfb',
    footerBorderColor: '#e7ece8',
  },
  Menu: {
    dividerColor: '#e7ece8',
    borderRadius: '16px',
  },
  Table: {
    borderRadius: '16px',
    tdColorHover: '#f4f8f5',
    tdColorStriped: '#fafcf9',
  },
  Modal: {
    borderRadius: '24px',
    boxShadow: '0 30px 100px -40px rgba(15, 23, 42, 0.3)',
  },
  Message: {
    color: 'rgba(255, 255, 255, 0.96)',
    colorSuccess: 'rgba(240, 253, 244, 0.98)',
    colorWarning: 'rgba(255, 251, 235, 0.98)',
    colorError: 'rgba(254, 242, 242, 0.98)',
    colorInfo: 'rgba(239, 246, 255, 0.98)',
    textColor: '#1f2937',
    textColorSuccess: '#166534',
    textColorWarning: '#92400e',
    textColorError: '#991b1b',
    textColorInfo: '#0f3a67',
    iconColorSuccess: '#16a34a',
    iconColorWarning: '#d97706',
    iconColorError: '#dc2626',
    iconColorInfo: '#0284c7',
    border: '1px solid rgba(15, 23, 42, 0.08)',
    borderRadius: '16px',
    boxShadow: '0 20px 52px -28px rgba(15, 23, 42, 0.34)',
    boxShadowSuccess: '0 20px 52px -28px rgba(22, 163, 74, 0.25)',
    boxShadowWarning: '0 20px 52px -28px rgba(217, 119, 6, 0.22)',
    boxShadowError: '0 20px 52px -28px rgba(220, 38, 38, 0.24)',
    boxShadowInfo: '0 20px 52px -28px rgba(2, 132, 199, 0.22)',
  },
  Notification: {
    borderRadius: '20px',
    boxShadow: '0 22px 64px -34px rgba(15, 23, 42, 0.28)',
  },
  Tooltip: {
    borderRadius: '10px',
  },
  Popover: {
    borderRadius: '18px',
    boxShadow: '0 22px 64px -34px rgba(15, 23, 42, 0.22)',
  },
  Select: {
    borderRadius: '14px',
    borderHover: '1px solid #1f8f5f',
    borderFocus: '1px solid #1f8f5f',
  },
  DatePicker: {
    itemBorderRadius: '12px',
    borderHover: '1px solid #1f8f5f',
    borderFocus: '1px solid #1f8f5f',
  },
  Form: {
    labelFontWeight: '500',
  },
  Tag: {
    borderRadius: '10px',
  },
  Alert: {
    borderRadius: '16px',
  },
  Avatar: {
    borderRadius: '14px',
  },
  Badge: {
    borderRadius: '9999px',
  },
  Checkbox: {
    borderRadius: '6px',
  },
  Radio: {
    buttonBorderRadius: '9999px',
  },
  Switch: {
    railBorderRadius: '9999px',
  },
  Slider: {
    dotBorderRadius: '9999px',
  },
  Progress: {
    railBorderRadius: '9999px',
  },
  Steps: {
    indicatorBorderRadius: '9999px',
  },
  Tabs: {
    tabBorderRadius: '14px',
  },
  Tree: {
    nodeBorderRadius: '12px',
  },
  Collapse: {
    borderRadius: '16px',
  },
  List: {
    borderRadius: '16px',
  },
  Pagination: {
    itemBorderRadius: '12px',
  },
  Image: {
    toolbarBorderRadius: '8px',
  },
  Timeline: {
    itemHeadBorderRadius: '9999px',
  },
  Result: {
    borderRadius: '20px',
  },
  Empty: {
    borderRadius: '20px',
  },
  Descriptions: {
    borderRadius: '12px',
  },
  Divider: {
    color: '#e7ece8',
  },
  Scrollbar: {
    borderRadius: '9999px',
  },
  Code: {
    borderRadius: '6px',
  },
  LoadingBar: {
    colorLoading: '#1f8f5f',
  },
  Log: {
    loaderTextColor: '#1f2937',
  },
}

export default naiveUIThemeOverrides
