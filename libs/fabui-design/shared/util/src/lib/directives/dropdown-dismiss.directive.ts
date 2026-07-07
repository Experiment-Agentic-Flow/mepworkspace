import { Directive, ElementRef, inject, input, OnDestroy, output } from '@angular/core';

/**
 * Closes dropdown/popover panels on outside pointerdown or Escape.
 * Uses capture-phase pointerdown so open toggles (click) cannot race with dismiss.
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- Attribute API: fabDropdownDismiss
  selector: '[fabDropdownDismiss]',
  standalone: true,
})
export class DropdownDismissDirective implements OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);

  /** Whether the dropdown anchored to this host is currently open. */
  readonly isOpen = input.required<boolean>({ alias: 'fabDropdownDismiss' });

  /** Emitted when an outside interaction should close the dropdown. */
  readonly dismissed = output<void>();

  constructor() {
    document.addEventListener('pointerdown', this.onPointerDown, true);
    document.addEventListener('keydown', this.onKeyDown);
  }

  ngOnDestroy(): void {
    document.removeEventListener('pointerdown', this.onPointerDown, true);
    document.removeEventListener('keydown', this.onKeyDown);
  }

  private readonly onPointerDown = (ev: Event): void => {
    if (!this.isOpen()) {
      return;
    }
    if ('isTrusted' in ev && ev.isTrusted === false) {
      return;
    }

    const root = this.host.nativeElement;
    for (const node of ev.composedPath()) {
      if (node === root) {
        return;
      }
    }

    this.dismissed.emit();
  };

  private readonly onKeyDown = (ev: KeyboardEvent): void => {
    if (ev.key !== 'Escape' || !this.isOpen()) {
      return;
    }
    this.dismissed.emit();
  };
}
