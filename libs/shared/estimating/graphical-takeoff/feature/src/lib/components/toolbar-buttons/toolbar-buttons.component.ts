import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  Signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ToolbarButtonData, ToolbarButtonDataGroup } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IconButtonTooltipPosition } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { KeyboardShortcutData } from '../keyboard-shortcuts/keyboard-shortcuts.component';

@Component({
  selector: 'mep-toolbar-buttons',
  templateUrl: './toolbar-buttons.component.html',
  styleUrl: './toolbar-buttons.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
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
        const { combo$, description, allowIn } = buttonData.keyboardShortcut;
        const keyboardShortcutData: KeyboardShortcutData = {
          callback: buttonData.onClick,
          combo$,
          description,
          allowIn,
        };

        return keyboardShortcutData;
      })
  );

  readonly tooltipPosition = input<IconButtonTooltipPosition>('bottom');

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
