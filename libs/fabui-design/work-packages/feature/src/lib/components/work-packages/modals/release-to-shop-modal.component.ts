import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-release-to-shop-modal',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent, ModalComponent],
  templateUrl: './release-to-shop-modal.component.html',
  styleUrls: ['./release-to-shop-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReleaseToShopModalComponent {
  visible = input(false);
  workPackages = input<WorkPackage[]>([]);

  confirm = output<string[]>();
  cancel = output<void>();

  eligiblePackages = computed(() => this.workPackages().filter((p) => !p.isReleasedToShop && !!p.dueDate));

  skippedPackages = computed(() => this.workPackages().filter((p) => p.isReleasedToShop || !p.dueDate));

  eligibleCount = computed(() => this.eligiblePackages().length);

  skippedCount = computed(() => this.skippedPackages().length);

  onConfirm(): void {
    const ids = this.eligiblePackages().map((p) => p.id);
    this.confirm.emit(ids);
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
