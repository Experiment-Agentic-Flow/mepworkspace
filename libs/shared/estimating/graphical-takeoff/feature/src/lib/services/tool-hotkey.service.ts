import { Injectable } from '@angular/core';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Hotkey, HotkeysService } from 'angular2-hotkeys';

@Injectable({
  providedIn: 'root',
})
export class ToolHotkeyService {
  constructor(private hotkeysService: HotkeysService) {}

  addOrReplaceHotkey(hotkey: Hotkey) {
    const existingCombo = this.hotkeysService.hotkeys.find(
      (h) => JSON.stringify(h.combo) === JSON.stringify(hotkey.combo)
    );
    if (existingCombo) {
      this.hotkeysService.remove(existingCombo);
    }

    this.hotkeysService.add(hotkey);
  }

  getHotkeyBindingFromTool(
    tool: Pick<CanvasCommand, 'hotkey' | 'hotkeysCombo'>,
    allKeybindings: KeyboardShortcuts
  ): string {
    if (tool.hotkey) {
      return allKeybindings[tool.hotkey];
    }

    if (tool.hotkeysCombo) {
      const bindings = tool.hotkeysCombo.map((hotkey) => allKeybindings[hotkey]);
      return this.buildHotkeyBindingFromMultipleBindings(bindings);
    }

    return undefined;
  }

  private buildHotkeyBindingFromMultipleBindings(bindings: string[]) {
    let includeCtrl = false;
    let includeShift = false;
    let includeAlt = false;
    let keyToInclude: string = null;

    // a valid combo may include ctrl, shift, alt and a maximum of 1 other key
    const comboIsValid = bindings.every((binding) => {
      const keys = binding.split('+');
      return keys.every((key) => {
        switch (key) {
          case 'ctrl': {
            includeCtrl = true;
            return true;
          }
          case 'shift': {
            includeShift = true;
            return true;
          }
          case 'alt': {
            includeAlt = true;
            return true;
          }
          default: {
            if (keyToInclude === null) {
              keyToInclude = key;
              return true;
            } else if (keyToInclude === key) {
              return true;
            } else {
              // a different key is already included
              return false;
            }
          }
        }
      });
    });

    if (!comboIsValid) {
      return undefined;
    }

    const finalCombo: string[] = [];
    if (includeCtrl) {
      finalCombo.push('ctrl');
    }
    if (includeShift) {
      finalCombo.push('shift');
    }
    if (includeAlt) {
      finalCombo.push('alt');
    }
    if (keyToInclude) {
      finalCombo.push(keyToInclude);
    }

    return finalCombo.join('+');
  }
}
