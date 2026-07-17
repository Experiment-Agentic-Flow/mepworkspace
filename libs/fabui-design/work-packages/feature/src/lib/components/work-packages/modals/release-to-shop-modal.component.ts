import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import {
  ShopStructureService,
  WorkPackage,
  WorkPackagesService,
} from '@hcworkspace/fabui-design/work-packages/data-access';

/** Per–work package preview of routing before confirming release */
export interface ReleaseAssignmentPreviewRow {
  id: string;
  name: string;
  packageId: string;
  slugs: string[];
  areas: Array<{ workAreaName: string; workshopName: string; waColor?: string }>;
  isUnassigned: boolean;
}

@Component({
  selector: 'fabui-release-to-shop-modal',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent, ModalComponent],
  templateUrl: './release-to-shop-modal.component.html',
  styleUrls: ['./release-to-shop-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReleaseToShopModalComponent {
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly shopStructure = inject(ShopStructureService);

  visible = input(false);
  workPackages = input<WorkPackage[]>([]);

  confirm = output<string[]>();
  cancel = output<void>();

  eligiblePackages = computed(() => this.workPackages().filter((p) => !p.isReleasedToShop && !!p.dueDate));

  skippedPackages = computed(() => this.workPackages().filter((p) => p.isReleasedToShop || !p.dueDate));

  eligibleCount = computed(() => this.eligiblePackages().length);

  skippedCount = computed(() => this.skippedPackages().length);

  assignmentPreview = computed((): ReleaseAssignmentPreviewRow[] => {
    return this.eligiblePackages().map((wp) => {
      const slugs = this.workPackagesService.calculateAutoWorkAreaAssignments(wp);
      const isUnassigned = slugs.length === 0;
      const areas = slugs.map((slug) => {
        const wa = this.shopStructure.getWorkAreaBySlug(slug);
        const ws = this.shopStructure.getWorkshopForWorkArea(slug);
        return {
          workAreaName: wa?.name ?? this.shopStructure.getWorkAreaName(slug),
          workshopName: ws?.name ?? '',
          waColor: wa?.color,
        };
      });
      return {
        id: wp.id,
        name: wp.name,
        packageId: wp.packageId,
        slugs,
        areas,
        isUnassigned,
      };
    });
  });

  assignedPreviewRows = computed(() => this.assignmentPreview().filter((r) => !r.isUnassigned));

  unassignedPreviewRows = computed(() => this.assignmentPreview().filter((r) => r.isUnassigned));

  autoAssignPreviewCount = computed(() => this.assignedPreviewRows().length);

  unassignedPreviewCount = computed(() => this.unassignedPreviewRows().length);

  onConfirm(): void {
    const ids = this.eligiblePackages().map((p) => p.id);
    this.confirm.emit(ids);
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
