import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectTagBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';

@Component({
  selector: 'fabui-project-tags-section',
  standalone: true,
  imports: [CommonModule, ProjectTagBadgeComponent],
  templateUrl: './project-tags-section.component.html',
  styleUrl: '../project-details-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectTagsSectionComponent {
  // Inputs
  projectTags = input.required<string[]>();
}
