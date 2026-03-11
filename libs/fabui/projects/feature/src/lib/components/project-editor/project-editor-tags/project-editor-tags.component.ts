import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ProjectWizardTagsComponent } from '../../project-wizard/project-wizard-tags/project-wizard-tags.component';
import { ProjectWizardDraft } from '../../project-wizard/project-wizard/project-wizard.models';

@Component({
  selector: 'fabui-project-editor-tags',
  standalone: true,
  imports: [CommonModule, ProjectWizardTagsComponent],
  templateUrl: './project-editor-tags.component.html',
})
export class ProjectEditorTagsComponent {
  readonly project = input.required<Partial<ProjectWizardDraft>>();
  readonly valueChange = output<Partial<ProjectWizardDraft>>();
  readonly validityChange = output<boolean>();
}
