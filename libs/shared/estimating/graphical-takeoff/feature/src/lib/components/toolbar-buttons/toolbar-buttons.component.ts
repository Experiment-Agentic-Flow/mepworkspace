import { Component, computed, input, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { KeyboardShortcutData } from '../keyboard-shortcuts/keyboard-shortcuts.component';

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
   * This can be used by E2E tests to identify this button in the DOM.
   */
  dataTestId: string;

  keyboardShortcut?: {
    /**
     * @example 'ctrl+c'
     */
    combo$: Observable<string>;
    description: string;
  };
}

@Component({
  selector: 'mep-toolbar-buttons',
  templateUrl: './toolbar-buttons.component.html',
  styleUrl: './toolbar-buttons.component.scss',
  standalone: false
})
export class ToolbarButtonsComponent {
  readonly dataSource = input<ToolbarButtonData[]>([]);

  readonly keyboardShortcutDataSource: Signal<KeyboardShortcutData[]> = computed(() =>
    this.dataSource()
      .filter((buttonData) => buttonData.keyboardShortcut)
      .map((buttonData) => {
        const { combo$, description } = buttonData.keyboardShortcut;
        const keyboardShortcutData: KeyboardShortcutData = {
          callback: buttonData.onClick,
          combo$,
          description,
        };

        return keyboardShortcutData;
      })
  );
}
