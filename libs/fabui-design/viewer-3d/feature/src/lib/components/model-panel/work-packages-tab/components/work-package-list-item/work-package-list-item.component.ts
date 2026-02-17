import { Component, computed, input, output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-work-package-list-item',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcModalComponent,
  ],
  template: `
    <div
      class="wp-item"
      [class.active]="isActive()"
      (click)="onItemClick()">

      <!-- Color indicator -->
      <div
        class="color-indicator"
        [style.background-color]="workPackage().workPackageColor || '#6a6e79'">
      </div>

      <!-- WP info -->
      <div class="wp-info">
        <div class="wp-name">{{ workPackage().name }}</div>
        <div class="wp-meta">
          <span class="date-range">
            <modus-wc-icon name="calendar" decorative size="sm"></modus-wc-icon>
            {{ formatDateRange() }}
          </span>
          <span class="counts">
            {{ assemblyCount() }} assemblies
            @if (loosePartCount() > 0) {
              · {{ loosePartCount() }} loose
            }
          </span>
        </div>
      </div>

      <!-- Actions (show on hover) -->
      <div class="wp-actions">
        <modus-wc-button
          variant="borderless"
          color="tertiary"
          size="xs"
          icon-only
          aria-label="Edit work package"
          title="Edit work package"
          (buttonClick)="onEdit($event)">
          <modus-wc-icon name="pencil" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
        <modus-wc-button
          variant="borderless"
          color="danger"
          size="xs"
          icon-only
          aria-label="Delete work package"
          title="Delete work package"
          (buttonClick)="onDeleteClick($event)">
          <modus-wc-icon name="delete" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
      </div>
    </div>

    <!-- Delete confirmation modal -->
    <modus-wc-modal
      [attr.modal-id]="'delete-wp-' + workPackage().id"
      (close)="onDeleteModalClose()">
      <span slot="header">Delete Work Package</span>
      <div slot="content">
        <p>Are you sure you want to delete <strong>{{ workPackage().name }}</strong>?</p>
        <p class="delete-warning">
          All {{ assemblyCount() }} assemblies will become unassigned.
          @if (loosePartCount() > 0) {
            {{ loosePartCount() }} loose parts will also be removed.
          }
        </p>
      </div>
      <div slot="footer" class="modal-footer">
        <modus-wc-button
          color="secondary"
          variant="outlined"
          size="md"
          (buttonClick)="onDeleteCancel()">
          Cancel
        </modus-wc-button>
        <modus-wc-button
          color="danger"
          variant="filled"
          size="md"
          (buttonClick)="onDeleteConfirm()">
          Delete
        </modus-wc-button>
      </div>
    </modus-wc-modal>
  `,
  styleUrl: './work-package-list-item.component.scss',
})
export class WorkPackageListItemComponent {
  // Inputs
  readonly workPackage = input.required<IFabItem>();
  readonly isActive = input<boolean>(false);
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
