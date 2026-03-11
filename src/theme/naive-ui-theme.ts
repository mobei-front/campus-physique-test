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

export const naiveUIDarkThemeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#22c55e',
    primaryColorHover: '#4ade80',
    primaryColorPressed: '#16a34a',
    primaryColorSuppl: '#14532d',

    infoColor: '#38bdf8',
    infoColorHover: '#7dd3fc',
    infoColorPressed: '#0ea5e9',
    infoColorSuppl: '#0c4a6e',

    successColor: '#4ade80',
    successColorHover: '#86efac',
    successColorPressed: '#22c55e',
    successColorSuppl: '#14532d',

    warningColor: '#fbbf24',
    warningColorHover: '#fcd34d',
    warningColorPressed: '#f59e0b',
    warningColorSuppl: '#78350f',

    errorColor: '#f87171',
    errorColorHover: '#fca5a5',
    errorColorPressed: '#ef4444',
    errorColorSuppl: '#7f1d1d',

    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontFamilyMono: 'Fira Code, monospace',
    borderRadius: '8px',

    bodyColor: '#18181b',
    cardColor: '#27272a',
    tagColor: '#27272a',
    modalColor: '#27272a',
    popoverColor: '#27272a',
    // textColorBase: '#e4e4e7',
    // textColor1: '#e4e4e7',
    // textColor2: '#a1a1aa',
    // textColor3: '#71717a',
    // textColorDisabled: '#71717a',
    placeholderColor: '#71717a',
    borderColor: '#3f3f46',
    dividerColor: '#3f3f46',
    inputColor: '#27272a',
  },
  Button: {
    primaryColor: '#22c55e',
    primaryColorHover: '#4ade80',
    primaryColorPressed: '#16a34a',
    borderRadius: '8px',
    fontWeight: '500',
    textColor: '#e4e4e7',
    textColorHover: '#e4e4e7',
    textColorFocus: '#e4e4e7',
    textColorDisabled: '#71717a',
    primaryTextColor: '#18181b',
    primaryTextColorHover: '#18181b',
    primaryTextColorFocus: '#18181b',
    primaryTextColorDisabled: 'rgba(24, 24, 27, 0.5)',
  },
  Input: {
    borderRadius: '8px',
    border: '1px solid #3f3f46',
    borderHover: '1px solid #22c55e',
    borderFocus: '1px solid #22c55e',
    borderDisabled: '1px solid #3f3f46',
    color: '#27272a',
    colorDisabled: '#18181b',
    placeholderColor: '#71717a',
    textColor: '#e4e4e7',
    textColorDisabled: '#71717a',
  },
  Card: {
    borderRadius: '12px',
    color: '#27272a',
    borderColor: '#3f3f46',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
  },
  Layout: {
    color: '#18181b',
    siderColor: '#27272a',
    siderBorderColor: '#3f3f46',
    headerColor: '#27272a',
    headerBorderColor: '#3f3f46',
    footerColor: '#27272a',
    footerBorderColor: '#3f3f46',
  },
  Menu: {
    color: '#27272a',
    dividerColor: '#3f3f46',
    borderRadius: '8px',
  },
  Table: {
    borderRadius: '8px',
    borderColor: '#3f3f46',
    headerColor: '#27272a',
    color: '#27272a',
    tdColorHover: '#3f3f46',
    tdColorStriped: '#18181b',
  },
  Modal: {
    borderRadius: '12px',
    color: '#27272a',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
  },
  Drawer: {
    color: '#27272a',
  },
  Message: {
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
  },
  Notification: {
    borderRadius: '12px',
    color: '#27272a',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -4px rgba(0, 0, 0, 0.3)',
  },
  Tooltip: {
    borderRadius: '6px',
    color: '#3f3f46',
    textColor: '#e4e4e7',
  },
  Popover: {
    borderRadius: '12px',
    color: '#27272a',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -4px rgba(0, 0, 0, 0.3)',
  },
  Select: {
    borderRadius: '8px',
    border: '1px solid #3f3f46',
    borderHover: '1px solid #22c55e',
    borderFocus: '1px solid #22c55e',
    color: '#27272a',
    textColor: '#e4e4e7',
    placeholderColor: '#71717a',
  },
  DatePicker: {
    itemBorderRadius: '8px',
    border: '1px solid #3f3f46',
    borderHover: '1px solid #22c55e',
    borderFocus: '1px solid #22c55e',
    color: '#27272a',
    textColor: '#e4e4e7',
  },
  Form: {
    labelFontWeight: '500',
  },
  Tag: {
    borderRadius: '6px',
    color: '#27272a',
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
    color: '#3f3f46',
  },
  Scrollbar: {
    borderRadius: '9999px',
  },
  Code: {
    borderRadius: '6px',
    color: '#18181b',
    textColor: '#e4e4e7',
  },
  LoadingBar: {
    colorLoading: '#22c55e',
  },
  Log: {
    color: '#18181b',
    loaderTextColor: '#e4e4e7',
  },
}

export default naiveUIThemeOverrides
