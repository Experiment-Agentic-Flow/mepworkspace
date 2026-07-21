import { Observable } from 'rxjs';

export interface ToolbarButtonData {
  /**
   * The action to be performed when the button is clicked or, optionally, when the keyboard shortcut is pressed.
   */
  onClick: () => void;

  isActive$: Observable<boolean>;

  isDisabled$: Observable<boolean>;

  /**
   * Translated description of the button that can be shown to the user in a tooltip
   */
  tooltipText$: Observable<string>;

  icon$: Observable<{
    svgSrc: string;
  }>;

  /**
   * Functional id (not necessarily intended for HTML, test data or product data, but may have the same value).
   * Known usage: uniquely identify a button in a group of buttons.
   */
  id: string;

  /**
   * Represents the value for a `data-test-id` HTML attribute.
   * This can be used by E2E tests to identify this button in the DOM.
   */
  dataTestId: string;

  /**
   * Represents the value for a `data-product-id` HTML attribute.
   * This can be used by product teams to track usage of this button with tools like Gainsight.
   */
  dataProductId: string;

  keyboardShortcut?: {
    /**
     * @example 'ctrl+c'
     */
    combo$: Observable<string>;
    description: string;
    /**
     * HTML element tag names where this hotkey should still fire (e.g. ['INPUT']).
     * By default hotkeys are suppressed when focus is in an input, textarea, or select.
     */
    allowIn?: string[];
  };
}
