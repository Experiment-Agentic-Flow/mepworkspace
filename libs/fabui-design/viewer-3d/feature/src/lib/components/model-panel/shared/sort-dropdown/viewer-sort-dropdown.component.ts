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

  /** Sort dimensions shown in the menu (direction: row body keeps current or inline arrows pick asc/desc). */
  readonly options = input.required<ViewerSortOption[]>();

  /** Selected dimension key */
  readonly selectedDimension = input.required<string>();

  readonly direction = input.required<ViewerSortDirection>();

  readonly disabled = input(false);

  /** Accessible label for the sort trigger */
  readonly ariaLabel = input('Sort list');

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

  /**
   * Choose sort from a row:
   * - Body click keeps the current direction
   * - Explicit asc/desc from inline arrows overrides direction
   */
  selectSort(value: string, explicitDirection: ViewerSortDirection | undefined, event?: Event): void {
    event?.stopPropagation();
    if (value !== this.selectedDimension()) {
      this.dimensionChange.emit(value);
    }
    if (explicitDirection !== undefined && explicitDirection !== this.direction()) {
      this.directionChange.emit(explicitDirection);
    }
    this.menuOpen.set(false);
  }

  isDimensionSelected(value: string): boolean {
    return this.selectedDimension() === value;
  }
}
