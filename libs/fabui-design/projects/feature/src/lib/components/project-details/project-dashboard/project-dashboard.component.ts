import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcProgressComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { Project, ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackage, STATUS_CONFIG, WorkPackageStatus } from '@hcworkspace/fabui-design/work-packages/data-access';

interface MetricTile {
  label: string;
  icon: string;
  colorClass: string;
}

export interface DashboardModel {
  id: string;
  name: string;
  fileType: string;
  size: number;
  thumbnailUrl?: string;
}

@Component({
  selector: 'fabui-project-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcProgressComponent,
  ],
  templateUrl: './project-dashboard.component.html',
  styleUrls: ['./project-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDashboardComponent {
  project = input.required<Project>();
  progressPercentage = input.required<number>();
  totalWorkPackages = input.required<number>();
  completedWorkPackages = input.required<number>();
  activeWorkPackages = input.required<number>();
  teamMembers = input.required<number>();
  totalModels = input.required<number>();
  recentWorkPackages = input<WorkPackage[]>([]);
  models = input<DashboardModel[]>([]);
  loadingModels = input(false);

  openViewer = output<void>();
  openModel = output<DashboardModel>();
  viewAllWorkPackages = output<void>();

  readonly statusConfig = STATUS_CONFIG;

  readonly metricTiles: MetricTile[] = [
    { label: 'Progress', icon: 'bar_graph_line', colorClass: 'progress' },
    { label: 'Work Packages', icon: 'clipboard_actions', colorClass: 'info' },
    { label: 'Completed', icon: 'check_circle', colorClass: 'success' },
    { label: 'Team Members', icon: 'people_group', colorClass: 'team' },
  ];

  projectStatusClass = computed(() => {
    const status = this.project()?.status;
    if (status === ProjectStatus.OnHold) return 'status-on-hold';
    if (status === ProjectStatus.Completed) return 'status-completed';
    return 'status-active';
  });

  projectStatusLabel = computed(() => {
    const status = this.project()?.status;
    switch (status) {
      case ProjectStatus.Active:
        return 'In Progress';
      case ProjectStatus.OnHold:
        return 'On Hold';
      case ProjectStatus.Completed:
        return 'Completed';
      case ProjectStatus.Planning:
        return 'Planning';
      default:
        return 'Active';
    }
  });

  formatFileSize(bytes: number): string {
    if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(1)} GB`;
    if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
    if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
    return `${bytes} B`;
  }

  getFileExtension(name: string): string {
    const dot = name.lastIndexOf('.');
    return dot >= 0 ? name.substring(dot + 1).toUpperCase() : '';
  }

  getMetricValue(index: number): string {
    switch (index) {
      case 0:
        return `${this.progressPercentage()}%`;
      case 1:
        return `${this.totalWorkPackages()}`;
      case 2:
        return `${this.completedWorkPackages()}`;
      case 3:
        return `${this.teamMembers()}`;
      default:
        return '0';
    }
  }

  projectColor = computed(() => this.project()?.color ?? '#0063a3');

  isOverdue(wp: WorkPackage): boolean {
    if (!wp.needByDate || wp.status === 'Complete') return false;
    return new Date(wp.needByDate) < new Date();
  }

  onOpenViewer(): void {
    this.openViewer.emit();
  }

  onOpenModel(model: DashboardModel): void {
    this.openModel.emit(model);
  }

  onViewAllWorkPackages(): void {
    this.viewAllWorkPackages.emit();
  }
}
