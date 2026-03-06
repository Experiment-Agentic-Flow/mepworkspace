import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyListItemComponent } from '../../../assemblies-tab/components/assembly-list/assembly-list-item.component';

@Component({
  selector: 'fabui-work-package-list-item',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcModalComponent,
    AssemblyListItemComponent,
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
  readonly disabled = input<boolean>(false);
  readonly assemblyCount = input<number>(0);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly assemblySubFocusId = input<string | null>(null);
  readonly showActions = input<boolean>(true);

  // Outputs
  readonly itemClicked = output<IFabItem>();
  readonly focusRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();
  readonly exitFocusRequested = output<void>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();
  readonly assemblyClicked = output<IFabItem>();
  readonly assemblySelected = output<IFabItem>();
  readonly assemblyExitFocusRequested = output<void>();
  readonly assemblyEditRequested = output<IFabItem>();
  readonly assemblyDeleteRequested = output<IFabItem>();
  readonly assemblyOpenInFocusRequested = output<IFabItem>();
  readonly createAssemblyRequested = output<string>();

  // Computed
  readonly containedAssemblies = computed(() =>
    this.allAssemblies().filter(a => a.workPackageId === this.workPackage().id)
  );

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
    if (!this.disabled()) {
      this.itemClicked.emit(this.workPackage());
    }
  }

  onFocus(event: Event): void {
    event.stopPropagation();
    this.focusRequested.emit(this.workPackage());
  }

  onOpenInFocus(event: Event): void {
    event.stopPropagation();
    this.openInFocusRequested.emit(this.workPackage());
  }

  onExitFocus(event: Event): void {
    event.stopPropagation();
    this.exitFocusRequested.emit();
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

  onAssemblyClicked(assembly: IFabItem): void {
    this.assemblyClicked.emit(assembly);
  }

  onAssemblySelected(assembly: IFabItem): void {
    this.assemblySelected.emit(assembly);
  }

  onAssemblyExitFocus(): void {
    this.assemblyExitFocusRequested.emit();
  }

  onAssemblyEdit(assembly: IFabItem): void {
    this.assemblyEditRequested.emit(assembly);
  }

  onAssemblyDelete(assembly: IFabItem): void {
    this.assemblyDeleteRequested.emit(assembly);
  }

  onAssemblyOpenInFocus(assembly: IFabItem): void {
    this.assemblyOpenInFocusRequested.emit(assembly);
  }

  onCreateAssemblyInWp(): void {
    this.createAssemblyRequested.emit(this.workPackage().id);
  }
}
