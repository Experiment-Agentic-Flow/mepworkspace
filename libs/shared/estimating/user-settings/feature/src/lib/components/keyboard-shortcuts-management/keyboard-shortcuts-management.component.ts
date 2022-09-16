import { Component, EventEmitter, Output } from '@angular/core';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/estimating/user-settings/data-access';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/user-settings/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-keyboard-shortcuts-management',
  templateUrl: './keyboard-shortcuts-management.component.html',
  styleUrls: ['./keyboard-shortcuts-management.component.scss'],
})
export class KeyboardShortcutsManagementComponent {
  invalidKeys = new Map();
  keybindings = [];
  keyboardShortcuts: KeyboardShortcuts;
  previousShortcuts: KeyboardShortcuts;
  defaultKeyboardShortcuts: KeyboardShortcuts;
  private unsubscribe = new Subject();

  @Output() saveKeyboardShortcuts: EventEmitter<any> = new EventEmitter<KeyboardShortcuts>();

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.sharedUserSettingsFacade.keyboardShortcuts$.pipe(takeUntil(this.unsubscribe)).subscribe((shortcuts) => {
      this.keyboardShortcuts = shortcuts;
      this.previousShortcuts = shortcuts; // for cancel need previousShortcuts from state
    });
  }

  ngOnInit(): void {
    this.stateService.defaultKeyboardShortcuts$.pipe(take(1)).subscribe((shortcuts) => {
      this.defaultKeyboardShortcuts = shortcuts;
    });
    this.readKeyboardShortcuts(this.keyboardShortcuts);
  }

  readKeyboardShortcuts(obj: KeyboardShortcuts) {
    Object.keys(obj).forEach((initialKb) => {
      const keybinding = {
        id: initialKb,
        label: initialKb,
        value: obj[initialKb],
      };
      this.setValueKeysFromValue(keybinding);
      this.keybindings.push(keybinding);
    });
  }

  valueKeysFromValue(value: string) {
    return value.split('+');
  }

  setValueKeysFromValue(keybinding) {
    if (!keybinding.value) {
      keybinding.valueKeys = [];
    } else {
      keybinding.valueKeys = this.valueKeysFromValue(keybinding.value);
    }
    keybinding.previousValueKeys = [...keybinding.valueKeys];
  }

  onFormControlKeydown(keyboardEvent: KeyboardEvent, keybindingId: string) {
    keyboardEvent.preventDefault();
    const inputKeys = new Set();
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
    const keybinding = this.keybindings.findIndex((kb) => kb.id === keybindingId);
    this.keybindings[keybinding].valueKeys = [...inputKeys];
  }

  save() {
    if (this.invalidKeys.size > 0) {
      return;
    }
    const keyBindings = {};
    this.keybindings.forEach((x) => {
      keyBindings[x.id] = x.valueKeys.join('+').toLowerCase();
    });
    this.saveKeyboardShortcuts.emit({ keyboardShortcuts: keyBindings });
  }

  isKeyValid(keybindingId: string) {
    this.invalidKeys.delete(keybindingId);
    if (this.isReservedKey(keybindingId)) {
      this.invalidKeys.set(
        keybindingId,
        this.translocoService.translate('settings.keyboardShortcutsSettings.reservedKeyValidationMessage')
      );
    } else if (this.isDuplicateKey(keybindingId)) {
      this.invalidKeys.set(
        keybindingId,
        this.translocoService.translate('settings.keyboardShortcutsSettings.duplicateKeyValidationMessage')
      );
    }
    return !this.invalidKeys.has(keybindingId);
  }

  getControlValue(name: string) {
    return name
      .replace('ctrl', 'Control')
      .replace('shift', 'Shift')
      .replace('alt', 'Alt')
      .replace('esc', 'Escape')
      .replace(' ', 'Space');
  }

  cancel() {
    this.keybindings = [];
    this.readKeyboardShortcuts(this.previousShortcuts);
  }

  isDuplicateKey(keybindingId: string) {
    const valueKeys = this.keybindings.find((x) => x.id === keybindingId).valueKeys;
    return this.keybindings
      .filter((x) => x.id !== keybindingId)
      .some((other) => JSON.stringify(other.valueKeys).toLowerCase() === JSON.stringify(valueKeys).toLowerCase());
  }

  isReservedKey(keybindingId: string) {
    const valueKeys = this.keybindings.find((x) => x.id === keybindingId).valueKeys;
    return ['Enter', 'Delete', 'Space', ' '].indexOf(valueKeys[valueKeys.length - 1]) !== -1;
  }

  isKeysEdited(keybindingId: string) {
    const keybinding = this.keybindings.find((x) => x.id === keybindingId);
    return JSON.stringify(keybinding.valueKeys) !== JSON.stringify(keybinding.previousValueKeys);
  }

  restoreToDefaults() {
    this.keybindings = [];
    this.readKeyboardShortcuts(this.defaultKeyboardShortcuts);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  eventKeyToUserKey(eventKey) {
    if (eventKey.length !== 1) {
      return eventKey;
    }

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
}
