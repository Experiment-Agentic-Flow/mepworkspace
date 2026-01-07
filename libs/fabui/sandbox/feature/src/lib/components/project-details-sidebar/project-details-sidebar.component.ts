import { CommonModule } from '@angular/common';
<<<<<<<< HEAD:libs/fabui/sandbox/feature/src/lib/components/project-details-sidebar/project-details-sidebar.component.ts
import { Project } from '@hcworkspace/fabui/shared/data-access';
import { ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { LabelBadgeComponent, ProjectTagBadgeComponent } from '../tag-badge';
========
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Project } from '@hcworkspace/fabui/projects/models';
import { LabelBadgeComponent, ProjectTagBadgeComponent } from '@hcworkspace/fabui/shared/feature';
import { formatDateShortMonth, getProjectAddress } from '@hcworkspace/fabui/shared/util';
>>>>>>>> origin/develop:libs/fabui/projects/feature/src/lib/components/project-details-sidebar/project-details-sidebar.component.ts

@Component({
  selector: 'fabui-project-details-sidebar',
  standalone: true,
  imports: [CommonModule, ModusWcBadge, LabelBadgeComponent, ProjectTagBadgeComponent],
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
