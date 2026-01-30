import { Type } from '@angular/core';

export type MepGridContextMenuBaseAction = 'delete' | 'edit';

export interface MepGridContextMenu<T> {
  id: string;
  text: string;
  action: T;
  items: MepGridContextMenu<T>[];
  disabled?: boolean;
  isSeparator?: boolean;

  /**
   * Optional custom component to render instead of standard menu item text.
   * Enables domain-specific UI components (e.g., dropdown, form) within context menu.
   */
  customComponent?: Type<any>;

  /**
   * Input properties to set on the custom component instance.
   * Keys should match @Input() property names on the component.
   */
  customComponentInputs?: Record<string, any>;

  /**
   * Output event handlers for the custom component.
   * Keys should match @Output() property names on the component.
   * Values are handler functions that receive the emitted event.
   */
  customComponentOutputs?: Record<string, (event: any) => void>;
}
