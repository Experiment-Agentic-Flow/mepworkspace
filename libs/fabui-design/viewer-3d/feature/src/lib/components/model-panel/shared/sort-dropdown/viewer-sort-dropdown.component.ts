import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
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
export class ViewerSortDropdownComponent {
  private readonly elRef = inject(ElementRef);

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

  @HostListener('document:click', ['$event'])
  onDocumentClick(ev: MouseEvent): void {
    if (!this.menuOpen()) return;
    const root = this.elRef.nativeElement as HTMLElement;
    if (!root.contains(ev.target as Node)) {
      this.menuOpen.set(false);
    }
  }

  isDimensionSelected(value: string): boolean {
    return this.selectedDimension() === value;
  }
}
