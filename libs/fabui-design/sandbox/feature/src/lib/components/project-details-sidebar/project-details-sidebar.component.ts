import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';
import { LabelBadgeComponent, ProjectTagBadgeComponent } from '../tag-badge';
import { formatDateShortMonth, getProjectAddress } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-project-details-sidebar',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent, LabelBadgeComponent, ProjectTagBadgeComponent],
  templateUrl: './project-details-sidebar.component.html',
  styleUrls: ['./project-details-sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsSidebarComponent {
  // Inputs
  project = input.required<Project>();
  totalModels = input.required<number>();
  totalWorkPackages = input.required<number>();
  completedWorkPackages = input.required<number>();
  activeWorkPackages = input.required<number>();
  progressPercentage = input.required<number>();
  teamMembers = input.required<number>();
  projectManager = input.required<string>();
  foreman = input.required<string>();
  priority = input.required<string>();
  projectTags = input.required<string[]>();
  createdDate = input.required<string>();
  lastModifiedDate = input.required<string>();

  // Computed
  showPriorityBadge = computed(() => this.priority() !== 'medium');

  // Methods
  getPriorityColor(): 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary' {
    const prio = this.priority();
    if (prio === 'critical' || prio === 'high') {
      return 'danger';
    } else if (prio === 'low') {
      return 'tertiary';
    } else {
      return 'warning';
    }
  }

  formatDate(date: string | Date): string {
    return formatDateShortMonth(date);
  }

  getProjectAddress(): string {
    return getProjectAddress(this.project());
  }
}
