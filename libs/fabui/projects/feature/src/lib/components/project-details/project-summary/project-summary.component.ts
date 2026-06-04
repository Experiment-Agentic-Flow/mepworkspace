import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcBadge, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { Project } from '@hcworkspace/fabui/projects/model';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { FormatDateTimePipe } from '@hcworkspace/fabui/shared/common/util';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/model';

@Component({
  selector: 'fabui-project-summary',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcBadge, ModusWcIcon, FabuiLayoutComponent, FormatDateTimePipe],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-summary.component.html',
  styleUrls: ['./project-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSummaryComponent {
  readonly project = input<Project | null>(null);
  readonly loading = input<boolean>(false);
  readonly error = input<unknown | null>(null);
  readonly totalWorkPackages = input<number>(0);
  readonly completedWorkPackages = input<number>(0);
  readonly activeWorkPackages = input<number>(0);
  readonly mappedPickLists = input<Record<string, PickListItem[]>>({});

  protected readonly progressPercentage = computed(() => {
    const total = this.totalWorkPackages();
    const completed = this.completedWorkPackages();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  });

  private readonly statusMetaMap = computed(() => {
    const statuses = this.mappedPickLists()['status'] ?? [];
    const map: Record<string, { label: string; color: string }> = {};
    statuses.forEach((entry) => {
      const key = this.normalizeStatusKey(entry?.value);
      if (!key) {
        return;
      }
      const label = entry?.label ?? entry?.value ?? '';
      map[key] = { label, color: this.resolveStatusColor(entry?.value) };
    });
    return map;
  });

  private normalizeStatusKey(status: string | null | undefined): string {
    return (status ?? '').trim().toLowerCase();
  }

  private resolveStatusColor(status: string | null | undefined): string {
    switch (this.normalizeStatusKey(status)) {
      case 'active':
        return 'primary';
      case 'on-hold':
        return 'danger';
      case 'completed':
        return 'success';
      default:
        return '';
    }
  }

  getStatusColor(status: string | null | undefined): string {
    const key = this.normalizeStatusKey(status);
    if (!key) {
      return '';
    }
    return this.statusMetaMap()[key]?.color ?? this.resolveStatusColor(status);
  }

  getStatusLabel(status: string | null | undefined): string {
    const rawValue = status ?? '';
    if (!rawValue) {
      return '';
    }
    const key = this.normalizeStatusKey(rawValue);
    return this.statusMetaMap()[key]?.label ?? rawValue;
  }
}
