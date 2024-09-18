import { Component, computed, DestroyRef, effect, input, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ExtendedKeyboardEvent, Hotkey, HotkeysService } from 'angular2-hotkeys';
import { Observable } from 'rxjs';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';

export interface KeyboardShortcutData {
  callback: () => void;

  /**
   * @example 'ctrl+c'
   */
  combo$: Observable<string | string[]>;

  /**
   * Translated description of the keyboard shortcut that can be shown in the help overlay (Shift + ?).
   */
  description: string;
}

@Component({
  selector: 'mep-gt-keyboard-shortcuts',
  template: '',
})
export class KeyboardShortcutsComponent {
  dataSource = input<KeyboardShortcutData[]>([]);
  private readonly previousDataSource: Signal<KeyboardShortcutData[]> = computed(() => this.dataSource());

  constructor(
    private readonly destroyRef: DestroyRef,
    private readonly hotkeysService: HotkeysService,
    private readonly toolHotkeyService: ToolHotkeyService
  ) {
    effect(() => {
      const previousData: KeyboardShortcutData[] = this.previousDataSource();
      if (previousData) {
        previousData.forEach((data: KeyboardShortcutData) => {
          this.removeExistingHotkeyByDescription(data.description);
        });
      }
      const currentDataSource: KeyboardShortcutData[] = this.dataSource();
      if (currentDataSource) {
        currentDataSource.forEach((data) => {
          data.combo$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (combo) => {
              this.addOrReplaceHotkey({ combo, description: data.description, callback: data.callback });
            },
            complete: () => {
              this.removeExistingHotkeyByDescription(data.description);
            },
          });
        });
      }
    });
  }

  private addOrReplaceHotkey({
    combo,
    description,
    callback,
  }: {
    combo: string | string[];
    description: string;
    callback: (detachedMode?: boolean) => void;
  }) {
    this.removeExistingHotkeyByDescription(description);

    const hotkey = new Hotkey(
      combo,
      (event: KeyboardEvent, _combo: string): ExtendedKeyboardEvent => {
        const e: ExtendedKeyboardEvent = event;
        this.preventBubbling(e);

        callback();

        return e;
      },
      undefined,
      description
    );
    this.toolHotkeyService.addOrReplaceHotkey(hotkey);
  }

  private removeExistingHotkeyByDescription(description: string) {
    const existingHotKey = this.hotkeysService.hotkeys.find((x) => x.description === description);
    if (existingHotKey) {
      this.hotkeysService.remove(existingHotKey);
    }
  }

  private preventBubbling(event: ExtendedKeyboardEvent) {
    // We don't usually want to allow bubbling here - for example if a user sets F11 as a keyboard shortcut, we want to
    // prevent bubbling so that the default browser action of setting full screen is not executed. We want to allow
    // Ctrl+V so that we can handle the 'paste' event in a way that does not require additional browser permissions.

    if (event.code === 'KeyV' && event.ctrlKey) {
      return;
    }

    // prevent bubbling
    event.returnValue = false;
  }
}
