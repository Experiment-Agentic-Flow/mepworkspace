import { Component, DestroyRef, effect, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ExtendedKeyboardEvent, Hotkey, HotkeysService } from 'angular2-hotkeys';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';

export interface KeyboardShortcutData {
  callback: () => void;

  /**
   * @example 'ctrl+c'
   */
  combo$: Observable<string>;

  /**
   * Translated description of the keyboard shortcut that can be shown in the help overlay (Shift + ?).
   */
  description: string;
}

@Component({
  selector: 'mep-gt-keyboard-shortcuts',
  template: '',
  standalone: false,
})
export class KeyboardShortcutsComponent {
  readonly dataSource = input<KeyboardShortcutData[]>([]);

  private readonly dataSourceChanged = new Subject<void>();

  constructor(
    private readonly destroyRef: DestroyRef,
    private readonly hotkeysService: HotkeysService,
    private readonly toolHotkeyService: ToolHotkeyService
  ) {
    effect(() => {
      const dataSource = this.dataSource();
      this.dataSourceChanged.next();

      if (dataSource) {
        dataSource.forEach((data) => {
          data.combo$.pipe(takeUntil(this.dataSourceChanged), takeUntilDestroyed(this.destroyRef)).subscribe({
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

    if (!combo) {
      return;
    }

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
