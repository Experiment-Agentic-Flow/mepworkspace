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

// Floating Panel Types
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
