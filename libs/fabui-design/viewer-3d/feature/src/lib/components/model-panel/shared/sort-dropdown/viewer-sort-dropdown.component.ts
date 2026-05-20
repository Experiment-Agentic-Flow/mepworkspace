import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import type { ViewerSortDirection, ViewerSortOption } from '../viewer-panel-sort';

@Component({
  selector: 'fabui-viewer-sort-dropdown',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './viewer-sort-dropdown.component.html',
  styleUrl: './viewer-sort-dropdown.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewerSortDropdownComponent implements OnDestroy {
  private readonly elRef = inject(ElementRef<HTMLElement>);

  /** Sort dimensions shown in the menu (one row each — direction is separate). */
  readonly options = input.required<ViewerSortOption[]>();

  /** Selected dimension key */
  readonly selectedDimension = input.required<string>();

  readonly direction = input.required<ViewerSortDirection>();

  readonly disabled = input(false);

  /** Accessible label for the sort trigger */
  readonly ariaLabel = input('Sort list');

  /** Accessible label for the ascending/descending control group */
  readonly orderAriaLabel = input('Sort order');

  readonly dimensionChange = output<string>();

  readonly directionChange = output<ViewerSortDirection>();

  readonly menuOpen = signal(false);

  constructor() {
    document.addEventListener('pointerdown', this.onPointerDown, true);
    document.addEventListener('keydown', this.onKeyDown);
  }

  ngOnDestroy(): void {
    document.removeEventListener('pointerdown', this.onPointerDown, true);
    document.removeEventListener('keydown', this.onKeyDown);
  }

  private readonly onPointerDown = (ev: Event): void => {
    if (!this.menuOpen()) return;
    if ('isTrusted' in ev && ev.isTrusted === false) return;
    const root = this.elRef.nativeElement;
    for (const node of ev.composedPath()) {
      if (node === root) return;
    }
    this.menuOpen.set(false);
  };

  private readonly onKeyDown = (ev: KeyboardEvent): void => {
    if (ev.key !== 'Escape' || !this.menuOpen()) return;
    this.menuOpen.set(false);
  };

  toggle(event?: Event): void {
    event?.stopPropagation();
    if (this.disabled()) return;
    this.menuOpen.update((v) => !v);
  }

  /** Pick what to sort by — menu stays open so user can choose ascending/descending. */
  selectDimension(value: string, event?: Event): void {
    event?.stopPropagation();
    this.dimensionChange.emit(value);
  }

  selectDirection(dir: ViewerSortDirection, event?: Event): void {
    event?.stopPropagation();
    if (this.direction() !== dir) {
      this.directionChange.emit(dir);
    }
    this.menuOpen.set(false);
  }

  isDimensionSelected(value: string): boolean {
    return this.selectedDimension() === value;
  }
}
