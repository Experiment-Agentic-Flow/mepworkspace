import { Component, DestroyRef, effect, input, ChangeDetectionStrategy } from '@angular/core';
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

  /**
   * HTML element tag names where this hotkey should still fire (e.g. ['INPUT']).
   * By default hotkeys are suppressed when focus is in an input, textarea, or select.
   */
  allowIn?: string[];
}

@Component({
  selector: 'mep-gt-keyboard-shortcuts',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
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
              this.addOrReplaceHotkey({
                combo,
                description: data.description,
                callback: data.callback,
                allowIn: data.allowIn,
              });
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
    allowIn,
  }: {
    combo: string | string[];
    description: string;
    callback: (detachedMode?: boolean) => void;
    allowIn?: string[];
  }) {
    this.removeExistingHotkeyByDescription(description);

    if (!combo) {
      return;
    }

    const hotkey = new Hotkey(
      combo,
      (event: KeyboardEvent, _combo: string): ExtendedKeyboardEvent => {
        const e: ExtendedKeyboardEvent = event;
        this.preventBubbling(e, allowIn);

        callback();

        return e;
      },
      allowIn,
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

  private preventBubbling(event: ExtendedKeyboardEvent, allowIn?: string[]) {
    // We don't usually want to allow bubbling here - for example if a user sets F11 as a keyboard shortcut, we want to
    // prevent bubbling so that the default browser action of setting full screen is not executed. We want to allow
    // Ctrl+V so that we can handle the 'paste' event in a way that does not require additional browser permissions.

    if (event.code === 'KeyV' && event.ctrlKey) {
      return;
    }

    const target = event.target as HTMLElement;
    if (allowIn?.length && target?.tagName) {
      const tagName = target.tagName.toUpperCase();
      if (allowIn.includes(tagName)) {
        // If we are in an 'INPUT' (or other allowed tag), let the browser type the letter
        return;
      }
    }

    // prevent bubbling
    event.returnValue = false;
  }
}
