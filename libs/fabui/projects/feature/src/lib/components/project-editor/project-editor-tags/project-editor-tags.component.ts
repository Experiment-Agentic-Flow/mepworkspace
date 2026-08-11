import { CommonModule } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ProjectWizardTagsComponent } from '../../project-wizard/project-wizard-tags/project-wizard-tags.component';
import { Project } from '@hcworkspace/fabui/projects/models';

@Component({
  selector: 'fabui-project-editor-tags',
  standalone: true,
  imports: [CommonModule, ProjectWizardTagsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './project-editor-tags.component.html',
})
export class ProjectEditorTagsComponent {
  readonly project = input.required<Partial<Project>>();
  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();
}
