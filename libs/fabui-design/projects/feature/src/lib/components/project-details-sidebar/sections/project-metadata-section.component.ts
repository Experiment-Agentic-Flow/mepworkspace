import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-project-metadata-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-metadata-section.component.html',
  styleUrl: '../project-details-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectMetadataSectionComponent {
  // Inputs
  createdDate = input.required<string>();
  lastModifiedDate = input.required<string>();
}
