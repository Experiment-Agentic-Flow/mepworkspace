import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem, AssemblyStatusType } from '@hcworkspace/fabui-design/shared/data-access';
import { MATERIAL_COLORS } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-assembly-list-item',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcModalComponent],
  templateUrl: './assembly-list-item.component.html',
  styleUrl: './assembly-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyListItemComponent {
  // Inputs
  readonly assembly = input.required<IFabItem>();
  readonly isActive = input<boolean>(false);
  readonly isFocused = input<boolean>(false);
  readonly isHighlighted = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly showFocusAction = input<boolean>(false);
  readonly showOpenInFocusAction = input<boolean>(true);
  readonly showDeleteAction = input<boolean>(true);
  readonly allowModelSourcedActions = input<boolean>(false);

  /** True when the assembly was detected from model data (e.g. SysQue / Revit spool tags). */
  readonly isModelSourced = computed(() => this.assembly().id.includes('drawing-spool:'));

  // Outputs
  readonly itemClicked = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();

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
    if (!status) return 'high-contrast';

    switch (status) {
      case AssemblyStatusType.None:
        return 'high-contrast';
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
        return 'high-contrast';
    }
  }

  getStatusLabel(): string {
    return this.assembly().fabDataAssembly?.assemblyStatus || 'None';
  }

  getMaterialColor(material: string): string {
    return (MATERIAL_COLORS as Record<string, string>)[material] || '#6a6e79';
  }

  onOpenInFocus(event: Event): void {
    event.stopPropagation();
    this.openInFocusRequested.emit(this.assembly());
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
