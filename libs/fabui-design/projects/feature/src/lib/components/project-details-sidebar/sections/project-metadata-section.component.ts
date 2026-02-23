import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-project-metadata-section',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './project-metadata-section.component.html',
  styleUrls: ['./project-metadata-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectMetadataSectionComponent {
  // Inputs
  createdDate = input.required<string>();
  lastModifiedDate = input.required<string>();
}
