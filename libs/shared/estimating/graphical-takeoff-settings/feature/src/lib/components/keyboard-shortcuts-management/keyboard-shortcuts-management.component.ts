import { Component, EventEmitter, Output } from '@angular/core';
import { defaultKeyboardShortcuts, KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
@Component({
  selector: 'mep-keyboard-shortcuts-management',
  templateUrl: './keyboard-shortcuts-management.component.html',
  styleUrls: ['./keyboard-shortcuts-management.component.scss'],
  standalone: false,
})
export class KeyboardShortcutsManagementComponent {
  invalidKeys = new Map();

  clientKeyboardShortcutsByCategory = {
    newAnnotations: {
      length: '',
      count: '',
      search: '',
      polygon: '',
    },
    duringActiveTakeoff: {
      polar: '',
      uncount: '',
      disconnect: '',
      toggleAddersAndElevations: '',
      undo: '',
      cancelRun: '',
    },
    drawings: {
      nextDrawing: '',
      previousDrawing: '',
      previouslySelectedDrawing: '',
      nextSelectedDrawing: '',
      renameDrawing: '',
      fitToWindow: '',
    },
    tools: {
      pan: '',
      select: '',
      copy: '',
      paste: '',
      addToRun: '',
      setActiveLayer: '',
      setActiveStyle: '',
      crosshairs: '',
    },
  };

  private serverKeyboardShortcuts: KeyboardShortcuts;
  private unsubscribe = new Subject<void>();

  private readonly newAutoCountSearchEnabled = this.featureFlagsApi.getFlagStatus('TruEst_LC_AutoCount');

  @Output() saveKeyboardShortcuts: EventEmitter<any> = new EventEmitter<KeyboardShortcuts>();

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stateService.enableAddersElevationFeature$.pipe(take(1)).subscribe((enableAddersElevationFeature) => {
      if (!enableAddersElevationFeature) {
        delete this.clientKeyboardShortcutsByCategory.duringActiveTakeoff.toggleAddersAndElevations;
      }
    });
    if (!this.newAutoCountSearchEnabled()) {
      delete this.clientKeyboardShortcutsByCategory.newAnnotations.search;
    }

    this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((userSettings) => {
      this.serverKeyboardShortcuts = userSettings?.keyboardShortcuts;
      this.setClientKeyboardShortcutsByCategory(userSettings?.keyboardShortcuts);
    });
  }

  private setClientKeyboardShortcutsByCategory(serverKeyboardShortcuts: KeyboardShortcuts) {
    for (const keybinding in serverKeyboardShortcuts) {
      Object.values(this.clientKeyboardShortcutsByCategory).forEach((category) => {
        Object.keys(category).forEach((key) => {
          if (key === keybinding) {
            category[key] = this.mapServerShortcutToClientShortcut(serverKeyboardShortcuts[keybinding]);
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

    this.clientKeyboardShortcutsByCategory[category][keybindingLabel] =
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
        if (keybinding === keybindingValue) {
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

    const serverShortcuts: KeyboardShortcuts = {};
    Object.values(this.clientKeyboardShortcutsByCategory).forEach((category) => {
      Object.keys(category).forEach((key) => {
        serverShortcuts[key] = this.mapClientShortcutToServerShortcut(category[key]);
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
        } else if (upperCasePart === 'Pageup') {
          return 'pageup';
        } else if (upperCasePart === 'Pagedown') {
          return 'pagedown';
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
        } else if (lowerCasePart === 'pageup') {
          return 'Pageup';
        } else if (lowerCasePart === 'pagedown') {
          return 'Pagedown';
        } else if (lowerCasePart === 'alt') {
          return 'Alt';
        }
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(' + ');
  }

  showPlaceholder(event: FocusEvent, category: string, keybindingLabel: string) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.value === this.clientKeyboardShortcutsByCategory[category][keybindingLabel]) {
      inputElement.value = '';
    }
  }

  hidePlaceholder(event: FocusEvent, category: string, keybindingLabel: string) {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.value === '') {
      inputElement.value = this.clientKeyboardShortcutsByCategory[category][keybindingLabel];
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
