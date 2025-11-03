import { Component, computed, inject, input, linkedSignal, signal, Signal } from '@angular/core';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { Observable } from 'rxjs';
import { KeyboardShortcutData } from '../keyboard-shortcuts/keyboard-shortcuts.component';

export interface ToolbarButtonDataGroup {
  key: string;
  buttons: ToolbarButtonData[];
}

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
  };
}

@Component({
  selector: 'mep-toolbar-buttons',
  templateUrl: './toolbar-buttons.component.html',
  styleUrl: './toolbar-buttons.component.scss',
  standalone: false,
})
export class ToolbarButtonsComponent {
  readonly userSettingsApi = inject(UserSettingsApi);

  readonly dataSource = input<(ToolbarButtonData | ToolbarButtonDataGroup)[]>([]);
  readonly isButtonPickerVisible = signal<boolean>(false);

  readonly selectedButtonIdByKey = linkedSignal(() => {
    const dataSource = this.dataSource();
    const result: Record<string, string> = {}; // key is key of group, value is id of selected button

    dataSource.forEach((btnOrGroup) => {
      if ('key' in btnOrGroup) {
        const buttonId =
          this.userSettingsApi.userSettings()?.[getToolbarButtonOptionUserSettingKey(btnOrGroup.key)] ||
          btnOrGroup.buttons[0].id;

        result[btnOrGroup.key] = buttonId;
      }
    });
    return result;
  });

  readonly buttons = computed(() => {
    return this.dataSource().map(
      (btnOrGroup): { key: string; value: ToolbarButtonData; options: ToolbarButtonData[] } => {
        if ('key' in btnOrGroup) {
          const selectedButtonId = this.selectedButtonIdByKey()[btnOrGroup.key];
          const selectedButton = btnOrGroup.buttons.find((b) => b.id === selectedButtonId) || btnOrGroup.buttons[0];

          return {
            key: btnOrGroup.key,
            value: selectedButton,
            options: btnOrGroup.buttons,
          };
        }

        return {
          key: '',
          value: btnOrGroup,
          options: [],
        };
      }
    );
  });

  readonly keyboardShortcutDataSource: Signal<KeyboardShortcutData[]> = computed(() =>
    this.dataSource()
      .filter((buttonData): buttonData is ToolbarButtonData => !('key' in buttonData) && !!buttonData.keyboardShortcut)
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

  readonly tooltipPosition = input<'right' | 'left' | 'bottom'>('bottom');

  onOptionClick(key: string, option: ToolbarButtonData) {
    option.onClick();

    if (this.selectedButtonIdByKey()[key] !== option.id) {
      this.selectedButtonIdByKey.update((value) => {
        const nextValue = { ...value };
        nextValue[key] = option.id;
        return nextValue;
      });

      this.userSettingsApi.updateUserSettings(getToolbarButtonOptionUserSettingKey(key), option.id);
    }

    this.isButtonPickerVisible.set(false);
  }

  dropdownOnClick() {
    this.isButtonPickerVisible.set(true);
  }

  onDropdownHiding() {
    this.isButtonPickerVisible.set(false);
  }
}

function getToolbarButtonOptionUserSettingKey(toolbarButtonGroupKey: string): string {
  return `toolbar-button-option_${toolbarButtonGroupKey}`;
}
