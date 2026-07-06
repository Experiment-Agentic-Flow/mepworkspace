import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcNumberInputComponent,
  ModusWcSelectComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { extractModusNumberValue, extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import {
  Project,
  ShopStructureService,
  WorkPackage,
  WorkPackagesService,
  getBoardAssignedWorkAreaSlugs,
  getEstimatedHoursForArea,
} from '@hcworkspace/fabui-design/work-packages/data-access';

const UNASSIGNED_VALUE = '__unassigned__';

interface PortionRow {
  key: string;
  portionId: string | null;
  packageId: string;
  workAreaSlug: string | null;
  estimatedHours: number;
}

@Component({
  selector: 'fabui-manage-portions-modal',
  standalone: true,
  imports: [
    CommonModule,
    ModalComponent,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcNumberInputComponent,
    ModusWcSelectComponent,
  ],
  templateUrl: './manage-portions-modal.component.html',
  styleUrls: ['./manage-portions-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManagePortionsModalComponent {
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly shopStructure = inject(ShopStructureService);

  workPackage = input<WorkPackage | undefined>();
  project = input<Project | undefined>(undefined);
  visible = input(false);

  confirm = output<void>();
  cancel = output<void>();

  readonly rows = signal<PortionRow[]>([]);
  readonly saving = signal(false);

  readonly workAreaOptions = computed(() => {
    const areas = this.shopStructure.selectedWorkAreas().map((wa) => ({
      label: wa.name,
      value: wa.slug,
    }));
    return [{ label: 'Unassigned', value: UNASSIGNED_VALUE }, ...areas];
  });

  readonly canMergeAll = computed(() => this.rows().length > 1);

  readonly subtitle = computed(() => {
    const wp = this.workPackage();
    if (!wp) {
      return '';
    }
    const project = this.project();
    return project ? `${wp.packageId} · ${project.name}` : wp.packageId;
  });

  constructor() {
    effect(() => {
      if (!this.visible()) {
        return;
      }
      const wp = this.workPackage();
      if (!wp) {
        return;
      }
      this.initializeRows(wp);
    });
  }

  onAddPortion(): void {
    const wp = this.workPackage();
    if (!wp) {
      return;
    }
    this.rows.update((rows) => [
      ...rows,
      {
        key: `draft-${Date.now()}-${rows.length}`,
        portionId: null,
        packageId: wp.packageId,
        workAreaSlug: null,
        estimatedHours: 0,
      },
    ]);
  }

  onWorkAreaChange(rowKey: string, event: CustomEvent<string> | Event): void {
    const raw = extractModusValue(event as CustomEvent<string>);
    const slug = !raw || raw === UNASSIGNED_VALUE ? null : raw;
    const packages = this.workPackagesService.workPackages();

    this.rows.update((rows) =>
      rows.map((row) => {
        if (row.key !== rowKey) {
          return row;
        }
        const portion = row.portionId ? packages.find((p) => p.id === row.portionId) : undefined;
        const estimatedHours = portion
          ? getEstimatedHoursForArea(portion, slug ?? undefined)
          : row.estimatedHours;
        return { ...row, workAreaSlug: slug, estimatedHours };
      })
    );
  }

  onEstimatedHoursChange(rowKey: string, event: CustomEvent<number | string> | Event): void {
    const hours = this.normalizeHours(extractModusNumberValue(event));
    this.rows.update((rows) =>
      rows.map((row) => (row.key === rowKey ? { ...row, estimatedHours: hours } : row))
    );
  }

  getSelectValue(row: PortionRow): string {
    return row.workAreaSlug ?? UNASSIGNED_VALUE;
  }

  async onSave(): Promise<void> {
    const wp = this.workPackage();
    if (!wp || this.saving()) {
      return;
    }

    this.saving.set(true);
    try {
      const rows = this.rows();
      let portions = this.resolveCurrentPortions(wp);

      if (portions.length === 1 && rows.length > 1 && !portions[0].isSplit) {
        const split = await firstValueFrom(this.workPackagesService.splitWorkPackage(portions[0].id, rows.length));
        if (split.length < rows.length) {
          return;
        }
        portions = this.sortPortions(split);
      } else {
        while (portions.length < rows.length) {
          const anchor = portions[portions.length - 1];
          const updated = await firstValueFrom(this.workPackagesService.splitWorkPackage(anchor.id));
          if (updated.length <= portions.length) {
            return;
          }
          portions = this.sortPortions(updated);
        }
      }

      const boardSlugs = new Set(this.shopStructure.selectedWorkAreas().map((wa) => wa.slug));

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        let portion = portions[i];
        if (!portion) {
          continue;
        }

        const currentAssigned = getBoardAssignedWorkAreaSlugs(portion, boardSlugs)[0] ?? null;
        const targetSlug = row.workAreaSlug;
        if (currentAssigned !== targetSlug) {
          const targetSlugs = targetSlug ? [targetSlug] : [];
          await firstValueFrom(this.workPackagesService.assignToWorkArea(portion.id, targetSlugs));
          portion =
            this.workPackagesService.workPackages().find((p) => p.id === portion.id) ?? portion;
        }

        await firstValueFrom(
          this.workPackagesService.updateEstimatedHours(
            portion.id,
            targetSlug ?? undefined,
            row.estimatedHours
          )
        );
      }

      this.confirm.emit();
    } finally {
      this.saving.set(false);
    }
  }

  onMergeAll(): void {
    const wp = this.workPackage();
    if (!wp || this.saving()) {
      return;
    }

    const portions = this.resolveCurrentPortions(wp);
    const ids = portions.map((p) => p.id);
    if (ids.length < 2) {
      return;
    }

    this.saving.set(true);
    this.workPackagesService.mergeWorkPackages(ids).subscribe({
      next: (merged) => {
        this.saving.set(false);
        if (merged) {
          this.confirm.emit();
        }
      },
      error: () => this.saving.set(false),
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  private initializeRows(wp: WorkPackage): void {
    const boardSlugs = new Set(this.shopStructure.selectedWorkAreas().map((wa) => wa.slug));
    const portions = this.resolveCurrentPortions(wp);

    this.rows.set(
      portions.map((portion) => {
        const workAreaSlug = getBoardAssignedWorkAreaSlugs(portion, boardSlugs)[0] ?? null;
        return {
          key: portion.id,
          portionId: portion.id,
          packageId: portion.packageId,
          workAreaSlug,
          estimatedHours: getEstimatedHoursForArea(portion, workAreaSlug ?? undefined),
        };
      })
    );
  }

  private resolveCurrentPortions(wp: WorkPackage): WorkPackage[] {
    const packages = this.workPackagesService.workPackages();
    if (wp.isSplit && wp.splitFromId) {
      return this.sortPortions(
        packages.filter((p) => p.isSplit && p.splitFromId === wp.splitFromId)
      );
    }
    const current = packages.find((p) => p.id === wp.id);
    return current ? [current] : [wp];
  }

  private sortPortions(portions: WorkPackage[]): WorkPackage[] {
    return [...portions].sort((a, b) => a.id.localeCompare(b.id));
  }

  private normalizeHours(value: string | number): number {
    const parsed = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(parsed)) {
      return 0;
    }
    return Math.max(0, Math.round(parsed));
  }
}
