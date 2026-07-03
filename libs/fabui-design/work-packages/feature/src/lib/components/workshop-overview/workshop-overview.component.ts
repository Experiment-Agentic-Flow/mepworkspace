import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcIconComponent,
  ModusWcSelectComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { LaneViewMode, WorkshopOverviewKanbanComponent } from './workshop-overview-kanban.component';
import { extractModusValue, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-workshop-overview',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcIconComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    WorkshopOverviewKanbanComponent,
  ],
  templateUrl: './workshop-overview.component.html',
  styleUrl: './workshop-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopOverviewComponent {
  private readonly shopStructure = inject(ShopStructureService);
  private readonly featureVisibility = inject(FeatureVisibilityService);

  readonly showFilters = this.featureVisibility.isVisible('workshopOverviewFilters');
  readonly showBottlenecks = this.featureVisibility.isVisible('workshopOverviewBottlenecks');
  readonly showKanban = this.featureVisibility.isVisible('workshopOverviewKanban');

  workshopSlug = signal('all');
  laneViewMode = signal<LaneViewMode>('in-progress');
  searchTerm = signal('');
  selectedWorkAreaSlug = signal<string | null>(null);
  workPackageCount = signal(0);

  readonly workshopOptions = computed(() => [
    { value: 'all', label: 'All workshops' },
    ...this.shopStructure.workshops().map((ws) => ({ value: ws.slug, label: ws.name })),
  ]);

  onWorkshopChange(event: CustomEvent<string> | Event): void {
    this.workshopSlug.set(extractModusValue(event) || 'all');
    this.selectedWorkAreaSlug.set(null);
  }

  onSearchChange(event: CustomEvent<string> | Event): void {
    this.searchTerm.set(extractModusValue(event));
  }

  onKanbanWorkAreaSelected(workAreaSlug: string | null): void {
    this.selectedWorkAreaSlug.set(workAreaSlug);
  }

  onWorkPackageCountChange(count: number): void {
    this.workPackageCount.set(count);
  }

  onLaneViewModeClick(mode: LaneViewMode): void {
    this.laneViewMode.set(mode);
  }
}
