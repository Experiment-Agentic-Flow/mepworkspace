import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-work-package-list-item',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcModalComponent,
  ],
  templateUrl: './work-package-list-item.component.html',
  styleUrl: './work-package-list-item.component.scss',
})
export class WorkPackageListItemComponent {
  // Inputs
  readonly workPackage = input.required<IFabItem>();
  readonly isActive = input<boolean>(false);
  readonly isFocused = input<boolean>(false);
  readonly isHighlighted = input<boolean>(false);
  readonly assemblyCount = input<number>(0);

  // Outputs
  readonly itemClicked = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();

  // Computed
  readonly loosePartCount = computed(() => {
    const wp = this.workPackage();
    if (!wp.children) return 0;
    const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
    return looseContainer?.children?.length || 0;
  });

  private get modalId(): string {
    return 'delete-wp-' + this.workPackage().id;
  }

  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId) as HTMLDialogElement | null;
  }

  formatDateRange(): string {
    const wp = this.workPackage();
    const start = this.formatDate(wp.startDate);
    const end = this.formatDate(wp.deliveryDate);
    if (start && end) return `${start} - ${end}`;
    if (start) return `From ${start}`;
    if (end) return `Due ${end}`;
    return 'No dates set';
  }

  private formatDate(date: Date | undefined | null): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  onItemClick(): void {
    this.itemClicked.emit(this.workPackage());
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.editRequested.emit(this.workPackage());
  }

  onDeleteClick(event: Event): void {
    event.stopPropagation();
    this.getDialogEl()?.showModal();
  }

  onDeleteConfirm(): void {
    this.getDialogEl()?.close();
    this.deleteRequested.emit(this.workPackage());
  }

  onDeleteCancel(): void {
    this.getDialogEl()?.close();
  }

  onDeleteModalClose(): void {
    // Modal closed via ESC or backdrop click — no action needed
  }
}
