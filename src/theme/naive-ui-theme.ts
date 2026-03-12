import type { GlobalThemeOverrides } from 'naive-ui'

export const naiveUIThemeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#027b3e',
    primaryColorHover: '#22c55e',
    primaryColorPressed: '#15803d',
    primaryColorSuppl: '#dcfce7',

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

    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontFamilyMono: 'Fira Code, monospace',
    borderRadius: '8px',
  },
  Button: {
    primaryColor: '#027b3e',
    primaryColorHover: '#22c55e',
    primaryColorPressed: '#15803d',
    borderRadius: '8px',
    fontWeight: '500',
  },
  Input: {
    borderRadius: '8px',
    borderHover: '1px solid #027b3e',
    borderFocus: '1px solid #027b3e',
  },
  Card: {
    borderRadius: '12px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.01)',
  },
  Layout: {
    color: '#ffffff',
    siderColor: '#f9fafb',
    siderBorderColor: '#e5e7eb',
    headerColor: '#ffffff',
    headerBorderColor: '#e5e7eb',
    footerColor: '#f9fafb',
    footerBorderColor: '#e5e7eb',
  },
  Menu: {
    dividerColor: '#e5e7eb',
    borderRadius: '8px',
  },
  Table: {
    borderRadius: '8px',
    tdColorHover: '#f3f4f6',
    tdColorStriped: '#f9fafb',
  },
  Modal: {
    borderRadius: '12px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  },
  Message: {
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  },
  Notification: {
    borderRadius: '12px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  },
  Tooltip: {
    borderRadius: '6px',
  },
  Popover: {
    borderRadius: '12px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  },
  Select: {
    borderRadius: '8px',
    borderHover: '1px solid #027b3e',
    borderFocus: '1px solid #027b3e',
  },
  DatePicker: {
    itemBorderRadius: '8px',
    borderHover: '1px solid #027b3e',
    borderFocus: '1px solid #027b3e',
  },
  Form: {
    labelFontWeight: '500',
  },
  Tag: {
    borderRadius: '6px',
  },
  Alert: {
    borderRadius: '8px',
  },
  Avatar: {
    borderRadius: '8px',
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
    tabBorderRadius: '8px',
  },
  Tree: {
    nodeBorderRadius: '8px',
  },
  Collapse: {
    borderRadius: '8px',
  },
  List: {
    borderRadius: '8px',
  },
  Pagination: {
    itemBorderRadius: '8px',
  },
  Image: {
    toolbarBorderRadius: '8px',
  },
  Timeline: {
    itemHeadBorderRadius: '9999px',
  },
  Result: {
    borderRadius: '12px',
  },
  Empty: {
    borderRadius: '12px',
  },
  Descriptions: {
    borderRadius: '8px',
  },
  Divider: {
    color: '#e5e7eb',
  },
  Scrollbar: {
    borderRadius: '9999px',
  },
  Code: {
    borderRadius: '6px',
  },
  LoadingBar: {
    colorLoading: '#027b3e',
  },
  Log: {
    loaderTextColor: '#1f2937',
  },
}

export default naiveUIThemeOverrides
