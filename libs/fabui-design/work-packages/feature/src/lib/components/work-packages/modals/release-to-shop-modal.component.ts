import { ChangeDetectionStrategy, Component, input, output, computed, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcModalComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

const MODAL_ID = 'fabui-release-to-shop-modal';

@Component({
  selector: 'fabui-release-to-shop-modal',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent, ModusWcModalComponent],
  templateUrl: './release-to-shop-modal.component.html',
  styleUrls: ['./release-to-shop-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReleaseToShopModalComponent implements AfterViewInit {
  workPackages = input<WorkPackage[]>([]);

  confirm = output<string[]>();
  cancel = output<void>();

  readonly modalId = MODAL_ID;

  eligiblePackages = computed(() => this.workPackages().filter((p) => p.status === 'Draft'));

  skippedPackages = computed(() => this.workPackages().filter((p) => p.status !== 'Draft'));

  eligibleCount = computed(() => this.eligiblePackages().length);

  skippedCount = computed(() => this.skippedPackages().length);

  ngAfterViewInit(): void {
    // Component is only rendered when parent shows it (@if showReleaseModal)
    // Defer to next tick so modus-wc-modal has rendered its inner dialog
    setTimeout(() => this.getDialogEl()?.showModal(), 0);
  }

  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId) as HTMLDialogElement | null;
  }

  onConfirm(): void {
    const ids = this.eligiblePackages().map((p) => p.id);
    this.getDialogEl()?.close();
    this.confirm.emit(ids);
  }

  onCancel(): void {
    this.getDialogEl()?.close();
    this.cancel.emit();
  }

  onModalClose(): void {
    // User closed via ESC or backdrop click
    this.cancel.emit();
  }
}
