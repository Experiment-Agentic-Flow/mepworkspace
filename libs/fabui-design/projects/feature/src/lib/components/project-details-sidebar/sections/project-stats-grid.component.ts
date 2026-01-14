import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcProgressComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-project-stats-grid',
  standalone: true,
  imports: [CommonModule, ModusWcProgressComponent],
  templateUrl: './project-stats-grid.component.html',
  styleUrl: '../project-details-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectStatsGridComponent {
  // Inputs
  totalModels = input.required<number>();
  totalWorkPackages = input.required<number>();
  completedWorkPackages = input.required<number>();
  activeWorkPackages = input.required<number>();
  progressPercentage = input.required<number>();
  teamMembers = input.required<number>();
}
