import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ProjectWizardLocationComponent } from '../../project-wizard/project-wizard-location/project-wizard-location.component';
import { ProjectWizardDraft } from '../../project-wizard/project-wizard/project-wizard.models';

@Component({
  selector: 'fabui-project-editor-site-address',
  standalone: true,
  imports: [CommonModule, ProjectWizardLocationComponent],
  templateUrl: './project-editor-site-address.component.html',
})
export class ProjectEditorSiteAddressComponent {
  readonly project = input.required<Partial<ProjectWizardDraft>>();
  readonly valueChange = output<Partial<ProjectWizardDraft>>();
  readonly validityChange = output<boolean>();
}
