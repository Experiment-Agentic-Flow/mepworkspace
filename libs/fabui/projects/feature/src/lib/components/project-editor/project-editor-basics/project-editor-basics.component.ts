import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ProjectWizardBasicsComponent } from '../../project-wizard/project-wizard-basics/project-wizard-basics.component';
import { ProjectWizardDraft } from '../../project-wizard/project-wizard/project-wizard.models';

@Component({
  selector: 'fabui-project-editor-basics',
  standalone: true,
  imports: [CommonModule, ProjectWizardBasicsComponent],
  templateUrl: './project-editor-basics.component.html',
})
export class ProjectEditorBasicsComponent {
  readonly project = input.required<Partial<ProjectWizardDraft>>();
  readonly valueChange = output<Partial<ProjectWizardDraft>>();
  readonly validityChange = output<boolean>();
}
