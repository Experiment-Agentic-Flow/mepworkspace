import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ProjectWizardIntegrationsComponent } from '../../project-wizard/project-wizard-integrations/project-wizard-integrations.component';
import { ProjectWizardDraft } from '../../project-wizard/project-wizard/project-wizard.models';

@Component({
  selector: 'fabui-project-editor-integrations',
  standalone: true,
  imports: [CommonModule, ProjectWizardIntegrationsComponent],
  templateUrl: './project-editor-integrations.component.html',
})
export class ProjectEditorIntegrationsComponent {
  readonly project = input.required<Partial<ProjectWizardDraft>>();
  readonly valueChange = output<Partial<ProjectWizardDraft>>();
  readonly validityChange = output<boolean>();
}
