import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { formatDateShortMonth, getProjectAddress } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-project-details-section',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './project-details-section.component.html',
  styleUrls: ['./project-details-section.component.scss'],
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
