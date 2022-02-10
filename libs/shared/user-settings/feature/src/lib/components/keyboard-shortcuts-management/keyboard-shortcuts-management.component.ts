import { Component, EventEmitter, Output } from '@angular/core';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { KeyboardShortcuts } from '@hcworkspace/shared/user-settings/model';
import { TranslocoService } from '@ngneat/transloco';
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-keyboard-shortcuts-management',
  templateUrl: './keyboard-shortcuts-management.component.html',
  styleUrls: ['./keyboard-shortcuts-management.component.scss']
})

export class KeyboardShortcutsManagementComponent {
  alive = true;
  invalidKeys = new Map();
  keybindings = [];
  keyboardShortcuts: KeyboardShortcuts;
  previousShortcuts: KeyboardShortcuts;
  defaultKeyboardShortcuts: KeyboardShortcuts;
  
  @Output() saveKeyboardShortcuts: EventEmitter<any> = new EventEmitter<KeyboardShortcuts>();

  constructor(private sharedUserSettingsFacade: SharedUserSettingsFacade, private translocoService: TranslocoService, private stateService: StateService) {
    this.sharedUserSettingsFacade.keyboardShortcuts$.pipe(takeWhile(() => this.alive)).subscribe(shortcuts => {
      this.keyboardShortcuts = shortcuts;
      this.previousShortcuts = shortcuts; // for cancel need previousShortcuts from state
    }); 
   }

  ngOnInit(): void {
    this.stateService.defaultKeyboardShortcuts$.pipe(take(1)).subscribe(shortcuts => {
      this.defaultKeyboardShortcuts = shortcuts;
    });
    this.readKeyboardShortcuts(this.keyboardShortcuts);
  }

  readKeyboardShortcuts(obj) {
    Object.keys(obj).forEach(initialKb => {
      const keybinding = {
        id: initialKb,
        label: initialKb,
        value: obj[initialKb]
      }
      this.setValueKeysFromValue(keybinding);
      this.keybindings.push(keybinding);
    });
  }

  valueKeysFromValue(value) {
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

  onFormControlKeydown(keyboardEvent, keybindingId) {
    keyboardEvent.preventDefault();
    const inputKeys = new Set();
    if (keyboardEvent.ctrlKey) inputKeys.add('ctrl')
    if (keyboardEvent.shiftKey) inputKeys.add('Shift')
    if (keyboardEvent.altKey) inputKeys.add('alt')
    if (keyboardEvent.escKey) inputKeys.add('Escape')
    if (!['Control', 'Alt', 'Shift', ''].includes(keyboardEvent.key))
      inputKeys.add(keyboardEvent.key);
    const keybinding = this.keybindings.findIndex(kb => kb.id === keybindingId);
    this.keybindings[keybinding].valueKeys = [...inputKeys];
  }

  save() {
    if (this.invalidKeys.size > 0) {
      return;
    }
    const keyBindings = {};
    this.keybindings.forEach(x => {
      keyBindings[x.id] = x.valueKeys.join('+').toLowerCase();
    });
    this.saveKeyboardShortcuts.emit({ keyboardShortcuts: keyBindings });
  }

  isKeyValid(keybindingId) {
    this.invalidKeys.delete(keybindingId);
    if (this.isReservedKey(keybindingId)) {
      this.invalidKeys.set(keybindingId, this.translocoService.translate('settings.keyboardShortcutsSettings.reservedKeyValidationMessage'));
    } else if (this.isDuplicateKey(keybindingId)) {
      this.invalidKeys.set(keybindingId, this.translocoService.translate('settings.keyboardShortcutsSettings.duplicateKeyValidationMessage'));
    }
    return !this.invalidKeys.has(keybindingId);
  }

  getControlValue(name) {
    return name.replace('ctrl', 'Control')
      .replace('shift', 'Shift')
      .replace('alt', 'Alt')
      .replace('esc', 'Escape')
      .replace(' ', 'Space');
  }

  cancel() {
    this.keybindings = [];
    this.readKeyboardShortcuts(this.previousShortcuts);
  }

  isDuplicateKey(keybindingId) {
    const valueKeys = this.keybindings.find(x => x.id === keybindingId).valueKeys;
    return this.keybindings
      .filter(x => x.id !== keybindingId)
      .some(other => JSON.stringify(other.valueKeys).toLowerCase() === JSON.stringify(valueKeys).toLowerCase())
  }

  isReservedKey(keybindingId) {
    const valueKeys = this.keybindings.find(x => x.id === keybindingId).valueKeys;
    return ['Enter', 'Delete', 'Space', ' '].indexOf(valueKeys[valueKeys.length - 1]) !== -1;
  }

  isKeysEdited(keybindingId) {
    const keybinding = this.keybindings.find(x => x.id === keybindingId);
    return (JSON.stringify(keybinding.valueKeys) !== JSON.stringify(keybinding.previousValueKeys));
  }

  restoreToDefaults() {
    this.keybindings = [];
    this.readKeyboardShortcuts(this.defaultKeyboardShortcuts);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
