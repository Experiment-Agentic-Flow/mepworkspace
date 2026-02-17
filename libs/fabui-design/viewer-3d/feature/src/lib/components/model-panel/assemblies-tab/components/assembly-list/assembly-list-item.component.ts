import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcModalComponent } from '@hcworkspace/fabui-design/ui-components';
import { IFabItem, AssemblyStatusType } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-assembly-list-item',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcModalComponent],
  template: `
    <div 
      class="assembly-item"
      [class.active]="isActive()"
      [class.model-sourced]="isModelSourced()"
      [class.colorized]="assembly().isColorized === true"
      [class.disabled]="disabled()"
      (click)="onItemClick()">
      
      <!-- Color indicator -->
      <div 
        class="color-indicator"
        [style.background-color]="assembly().assemblyColor || '#6a6e79'">
      </div>

      <!-- Assembly info -->
      <div class="assembly-info">
        <div class="assembly-name">{{ assembly().name }}</div>
        <div class="assembly-meta">
          <span class="part-count">
            <modus-wc-icon name="layer" decorative size="sm"></modus-wc-icon>
            {{ assembly().itemIds?.length || 0 }} parts
          </span>
          @if (isModelSourced()) {
            <modus-wc-badge variant="text" color="tertiary" size="sm">Revit</modus-wc-badge>
          }
          <modus-wc-badge 
            [color]="getStatusBadgeColor()" 
            size="sm">
            {{ getStatusLabel() }}
          </modus-wc-badge>
        </div>
      </div>

      <!-- Quick actions (hidden when disabled or model-sourced) -->
      @if (!disabled() && !isModelSourced()) {
        <div class="assembly-actions">
          <modus-wc-button
            variant="borderless"
            color="tertiary"
            size="xs"
            icon-only
            aria-label="Edit assembly"
            title="Edit assembly"
            (buttonClick)="onEdit($event)">
            <modus-wc-icon name="pencil" decorative size="sm"></modus-wc-icon>
          </modus-wc-button>
          <modus-wc-button
            variant="borderless"
            color="danger"
            size="xs"
            icon-only
            aria-label="Delete assembly"
            title="Delete assembly"
            (buttonClick)="onDeleteClick($event)">
            <modus-wc-icon name="delete" decorative size="sm"></modus-wc-icon>
          </modus-wc-button>
        </div>
      }
    </div>

    <!-- Delete confirmation modal (only for non-model-sourced assemblies) -->
    @if (!isModelSourced()) {
      <modus-wc-modal
        [attr.modal-id]="'delete-assembly-' + assembly().id"
        (close)="onDeleteModalClose()">
        <span slot="header">Delete Assembly</span>
        <div slot="content">
          <p>Are you sure you want to delete <strong>{{ assembly().name }}</strong>?</p>
          <p class="delete-warning">This action cannot be undone. All {{ assembly().itemIds?.length || 0 }} parts will be unassigned.</p>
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
    }
  `,
  styleUrl: './assembly-list-item.component.scss'
})
export class AssemblyListItemComponent {
  // Inputs
  readonly assembly = input.required<IFabItem>();
  readonly isActive = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  /** True when the assembly was detected from model data (e.g. SysQue / Revit spool tags). */
  readonly isModelSourced = computed(() => this.assembly().id.startsWith('drawing-spool:'));

  // Outputs
  readonly itemClicked = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();

  /** Get the modal-id used on the inner <dialog> */
  private get modalId(): string {
    return 'delete-assembly-' + this.assembly().id;
  }

  /** Get the native <dialog> element by its modal-id */
  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId) as HTMLDialogElement | null;
  }

  onItemClick(): void {
    if (!this.disabled()) {
      this.itemClicked.emit(this.assembly());
    }
  }

  getStatusBadgeColor(): string {
    const status = this.assembly().fabDataAssembly?.assemblyStatus;
    if (!status) return 'tertiary';
    
    switch (status) {
      case AssemblyStatusType.None:
        return 'tertiary';
      case AssemblyStatusType.ReadyForFabrication:
        return 'warning';
      case AssemblyStatusType.InFabrication:
        return 'primary';
      case AssemblyStatusType.Fabricated:
      case AssemblyStatusType.Shipped:
      case AssemblyStatusType.Installed:
        return 'success';
      case AssemblyStatusType.Mixed:
        return 'secondary';
      default:
        return 'tertiary';
    }
  }

  getStatusLabel(): string {
    return this.assembly().fabDataAssembly?.assemblyStatus || 'None';
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.editRequested.emit(this.assembly());
  }

  onDeleteClick(event: Event): void {
    event.stopPropagation();
    // modal-id targets the inner <dialog> — get it by ID and call showModal()
    this.getDialogEl()?.showModal();
  }

  onDeleteConfirm(): void {
    this.getDialogEl()?.close();
    this.deleteRequested.emit(this.assembly());
  }

  onDeleteCancel(): void {
    this.getDialogEl()?.close();
  }

  onDeleteModalClose(): void {
    // Modal closed via ESC or backdrop click — no action needed
  }
}
