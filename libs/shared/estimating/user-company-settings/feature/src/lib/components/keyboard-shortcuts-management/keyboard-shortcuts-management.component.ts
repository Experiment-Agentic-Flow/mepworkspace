import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  defaultKeyboardShortcuts,
  KeyboardShortcuts,
  KeyboardShortcutTriggerOption,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-keyboard-shortcuts-management',
  templateUrl: './keyboard-shortcuts-management.component.html',
  styleUrls: ['./keyboard-shortcuts-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class KeyboardShortcutsManagementComponent {
  invalidKeys = new Map();

  options = [
    {
      label: this.translocoService.translate('settings.keyboardOptions.pressKeys'),
      value: KeyboardShortcutTriggerOption.press,
    },
    {
      label: this.translocoService.translate('settings.keyboardOptions.holdKeys'),
      value: KeyboardShortcutTriggerOption.hold,
    },
  ];

  clientKeyboardShortcutsByCategory = {
    newAnnotations: {
      rectangularWorkspace: { key: '', triggerOption: '' },
      polygonWorkspace: { key: '', triggerOption: '' },
      length: { key: '', triggerOption: '' },
      count: { key: '', triggerOption: '' },
      search: { key: '', triggerOption: '' },
      polygon: { key: '', triggerOption: '' },
      rectangle: { key: '', triggerOption: '' },
      circle: { key: '', triggerOption: '' },
      note: { key: '', triggerOption: '' },
      arrow: { key: '', triggerOption: '' },
      lineHighlighter: { key: '', triggerOption: '' },
      freehandHighlighter: { key: '', triggerOption: '' },
      pen: { key: '', triggerOption: '' },
      dimension: { key: '', triggerOption: '' },
    },
    duringActiveTakeoff: {
      polar: { key: '', triggerOption: '' },
      uncount: { key: '', triggerOption: '' },
      disconnect: { key: '', triggerOption: '' },
      toggleAddersAndElevations: { key: '', triggerOption: '' },
      undo: { key: '', triggerOption: '' },
      cancelRun: { key: '', triggerOption: '' },
    },
    drawings: {
      nextDrawing: { key: '', triggerOption: '' },
      previousDrawing: { key: '', triggerOption: '' },
      previouslySelectedDrawing: { key: '', triggerOption: '' },
      nextSelectedDrawing: { key: '', triggerOption: '' },
      renameDrawing: { key: '', triggerOption: '' },
      actualSize: { key: '', triggerOption: '' },
      fitToWindow: { key: '', triggerOption: '' },
    },
    tools: {
      pan: { key: '', triggerOption: '' },
      select: { key: '', triggerOption: '' },
      copy: { key: '', triggerOption: '' },
      paste: { key: '', triggerOption: '' },
      addToRun: { key: '', triggerOption: '' },
      setActiveLayer: { key: '', triggerOption: '' },
      setActiveStyle: { key: '', triggerOption: '' },
      crosshairs: { key: '', triggerOption: '' },
      textSearch: { key: '', triggerOption: '' },
    },
  };

  private serverKeyboardShortcuts: KeyboardShortcuts;
  private unsubscribe = new Subject<void>();

  private readonly newAutoCountSearchEnabled = this.featureFlagsApi.getFlagStatus('TruEst_LC_AutoCount');
  private readonly enableTextSearchTool = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_TextSearch');

  @Output() saveKeyboardShortcuts = new EventEmitter<{ keyboardShortcuts: KeyboardShortcuts }>();

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade
  ) {
    if (!this.sharedGraphicalTakeoffFeatures.addersElevation()) {
      delete this.clientKeyboardShortcutsByCategory.duringActiveTakeoff.toggleAddersAndElevations;
    }
    if (!this.newAutoCountSearchEnabled()) {
      delete this.clientKeyboardShortcutsByCategory.newAnnotations.search;
    }
    if (!this.enableTextSearchTool()) {
      delete this.clientKeyboardShortcutsByCategory.tools.textSearch;
    }

    this.sharedUserCompanySettingsFacade.userCompanySettings$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((userSettings) => {
        this.serverKeyboardShortcuts = userSettings?.keyboardShortcuts;
        this.setClientKeyboardShortcutsByCategory(userSettings?.keyboardShortcuts);
      });
  }

  private setClientKeyboardShortcutsByCategory(serverKeyboardShortcuts: KeyboardShortcuts) {
    for (const keybinding in serverKeyboardShortcuts) {
      Object.values(this.clientKeyboardShortcutsByCategory).forEach((category) => {
        Object.keys(category).forEach((key) => {
          if (key === keybinding) {
            category[key].key = this.mapServerShortcutToClientShortcut(serverKeyboardShortcuts[keybinding].key);
            category[key].triggerOption = serverKeyboardShortcuts[keybinding].triggerOption;
          }
        });
      });
    }
  }

  onFormControlKeydown(keyboardEvent: KeyboardEvent, category: string, keybindingLabel: string) {
    keyboardEvent.preventDefault();
    const arrayInputKeys = this.keyboardEventToArrayInputKeys(keyboardEvent);

    const capitalizedInputKeys = arrayInputKeys.map((key) => key.charAt(0).toUpperCase() + key.slice(1));

    const serverShortcut = capitalizedInputKeys.join('+');
    this.clientKeyboardShortcutsByCategory[category][keybindingLabel].key =
      this.mapServerShortcutToClientShortcut(serverShortcut);
  }

  private keyboardEventToArrayInputKeys(keyboardEvent: KeyboardEvent) {
    const inputKeys = new Set<string>();
    if (keyboardEvent.ctrlKey) inputKeys.add('ctrl');
    if (keyboardEvent.shiftKey) inputKeys.add('Shift');
    if (keyboardEvent.altKey) inputKeys.add('alt');
    if (keyboardEvent.key === 'Escape') inputKeys.add('esc');
    if (keyboardEvent.key === 'ArrowLeft') inputKeys.add('left');
    if (keyboardEvent.key === 'ArrowUp') inputKeys.add('up');
    if (keyboardEvent.key === 'ArrowDown') inputKeys.add('down');
    if (keyboardEvent.key === 'ArrowRight') inputKeys.add('right');
    if (
      !['Control', 'Alt', 'Shift', '', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
        keyboardEvent.key
      )
    ) {
      inputKeys.add(this.eventKeyToUserKey(keyboardEvent.key));
    }

    return [...inputKeys];
  }

  private eventKeyToUserKey(eventKey: string) {
    switch (eventKey) {
      case '~':
        return '`';
      case '!':
        return '1';
      case '@':
        return '2';
      case '#':
        return '3';
      case '$':
        return '4';
      case '%':
        return '5';
      case '^':
        return '6';
      case '&':
        return '7';
      case '*':
        return '8';
      case '(':
        return '9';
      case ')':
        return '0';
      case '_':
        return '-';
      case '+':
        return '=';

      case '{':
        return '[';
      case '}':
        return ']';

      case ':':
        return ';';
      case '"':
        return "'";
      case '|':
        return '\\';

      case '<':
        return ',';
      case '>':
        return '.';
      case '?':
        return '/';

      case ' ':
        return 'Space';

      default:
        return eventKey.toLowerCase();
    }
  }

  isKeyValid(keybindingValue: string) {
    this.invalidKeys.delete(keybindingValue);

    if (this.isReservedKey(keybindingValue)) {
      this.invalidKeys.set(
        keybindingValue,
        this.translocoService.translate('settings.keyboardShortcutsSettings.reservedKeyValidationMessage')
      );
    } else if (this.isDuplicateKey(keybindingValue)) {
      this.invalidKeys.set(
        keybindingValue,
        this.translocoService.translate('settings.keyboardShortcutsSettings.duplicateKeyValidationMessage')
      );
    }

    return !this.invalidKeys.has(keybindingValue);
  }

  cancel() {
    this.setClientKeyboardShortcutsByCategory(this.serverKeyboardShortcuts);
  }

  private isDuplicateKey(keybindingValue: string) {
    let numberAppearances = 0;

    Object.values(this.clientKeyboardShortcutsByCategory).forEach((category) => {
      Object.values(category).forEach((keybinding) => {
        if (keybinding.key === keybindingValue) {
          numberAppearances++;
        }
      });
    });

    return numberAppearances >= 2;
  }

  private isReservedKey(keybindingValue: string) {
    return ['Enter', 'Delete', ' '].includes(keybindingValue);
  }

  restoreToDefaults() {
    this.setClientKeyboardShortcutsByCategory(defaultKeyboardShortcuts);
  }

  save() {
    if (this.invalidKeys.size > 0) {
      return;
    }

    const serverShortcuts: KeyboardShortcuts = {
      rectangularWorkspace: { key: '' },
      polygonWorkspace: { key: '' },
      length: { key: '' },
      count: { key: '' },
      search: { key: '' },
      polygon: { key: '' },
      polar: { key: '' },
      uncount: { key: '' },
      disconnect: { key: '' },
      toggleAddersAndElevations: { key: '' },
      undo: { key: '' },
      cancelRun: { key: '' },
      nextDrawing: { key: '' },
      previousDrawing: { key: '' },
      previouslySelectedDrawing: { key: '' },
      nextSelectedDrawing: { key: '' },
      renameDrawing: { key: '' },
      actualSize: { key: '' },
      fitToWindow: { key: '' },
      pan: { key: '' },
      select: { key: '' },
      copy: { key: '' },
      paste: { key: '' },
      addToRun: { key: '' },
      setActiveLayer: { key: '' },
      setActiveStyle: { key: '' },
      crosshairs: { key: '' },
      textSearch: { key: '' },
      rectangle: { key: '' },
      circle: { key: '' },
      note: { key: '' },
      arrow: { key: '' },
      lineHighlighter: { key: '' },
      freehandHighlighter: { key: '' },
      pen: { key: '' },
      dimension: { key: '' },
    };

    Object.values(this.clientKeyboardShortcutsByCategory).forEach((category) => {
      Object.keys(category).forEach((key) => {
        serverShortcuts[key].key = this.mapClientShortcutToServerShortcut(category[key].key);
        serverShortcuts[key].triggerOption = this.mapClientShortcutToServerShortcut(category[key].triggerOption);
      });
    });
    this.saveKeyboardShortcuts.emit({ keyboardShortcuts: serverShortcuts });
  }

  private mapClientShortcutToServerShortcut(word: string) {
    return word
      .split(' + ')
      .map((part) => {
        const upperCasePart = part.trim();
        if (upperCasePart === 'Control') {
          return 'ctrl';
        }
        return part.charAt(0).toLowerCase() + part.slice(1);
      })
      .join('+');
  }

  private mapServerShortcutToClientShortcut(keyboardShortcut: string): string {
    return keyboardShortcut
      .split('+')
      .map((part) => {
        const lowerCasePart = part.trim().toLowerCase();
        if (lowerCasePart === 'ctrl') {
          return 'Control';
        }
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(' + ');
  }

  showPlaceholder(event: FocusEvent, category: string, keybindingLabel: string) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.value === this.clientKeyboardShortcutsByCategory[category][keybindingLabel].key) {
      inputElement.value = '';
    }
  }

  hidePlaceholder(event: FocusEvent, category: string, keybindingLabel: string) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.value === '') {
      inputElement.value = this.clientKeyboardShortcutsByCategory[category][keybindingLabel].key;
    }
  }

  isCustomizingShortcutEnabled(event: string): boolean {
    return event === 'uncount' || event === 'disconnect';
  }

  onTriggerOptionChange(event: any, categoryKey: string, keybindingKey: string): void {
    this.clientKeyboardShortcutsByCategory[categoryKey][keybindingKey].triggerOption = event.value;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
