/**
 * Shared interfaces for UI Components
 */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type ButtonColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';
export type ButtonVariant = 'fill' | 'filled' | 'outlined' | 'borderless' | 'text';
export type ComponentSize = 'xs' | 'sm' | 'md' | 'lg';

export interface BaseComponentProps {
  disabled?: boolean;
  size?: ComponentSize;
}

export interface FormComponentProps extends BaseComponentProps {
  required?: boolean;
  errorText?: string;
}

// Side Panel Types
export type PanelMode = 'floating' | 'docked';
export type PanelPosition = 'top' | 'bottom' | 'left' | 'right';

export interface PanelSize {
  width?: number;
  height?: number;
}

export interface PanelPositionCoords {
  x: number;
  y: number;
}

// Floating Toolbar Types
export interface FloatingToolbarItem {
  id: string;
  icon: string;
  label: string;
  tooltip?: string;
  disabled?: boolean;
  active?: boolean;
  divider?: boolean;
  badge?: number; // Optional badge count indicator
}

export type ToolbarPosition = 'top-left' | 'top-center' | 'top-right' | 
                               'bottom-left' | 'bottom-center' | 'bottom-right' |
                               'left-center' | 'right-center' | 'custom';

export type ToolbarOrientation = 'horizontal' | 'vertical';
