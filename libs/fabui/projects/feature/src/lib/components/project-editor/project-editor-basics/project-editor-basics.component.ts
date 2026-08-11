import { CommonModule } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ProjectWizardBasicsComponent } from '../../project-wizard/project-wizard-basics/project-wizard-basics.component';
import { Project } from '@hcworkspace/fabui/projects/models';

@Component({
  selector: 'fabui-project-editor-basics',
  standalone: true,
  imports: [CommonModule, ProjectWizardBasicsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './project-editor-basics.component.html',
})
export class ProjectEditorBasicsComponent {
  readonly project = input.required<Partial<Project>>();
  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();
}
