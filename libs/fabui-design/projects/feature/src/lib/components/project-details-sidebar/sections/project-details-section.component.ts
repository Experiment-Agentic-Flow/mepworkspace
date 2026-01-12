import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '@hcworkspace/fabui-design/projects/models';
import { formatDateShortMonth, getProjectAddress } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-project-details-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-details-section.component.html',
  styleUrl: '../project-details-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsSectionComponent {
  // Inputs
  project = input.required<Project>();
  projectManager = input.required<string>();
  foreman = input.required<string>();

  // Methods
  formatDate(date: string | Date): string {
    return formatDateShortMonth(date);
  }

  getProjectAddress(): string {
    return getProjectAddress(this.project());
  }
}
