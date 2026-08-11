import { CommonModule } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ProjectWizardLocationComponent } from '../../project-wizard/project-wizard-location/project-wizard-location.component';
import { Project } from '@hcworkspace/fabui/projects/models';

@Component({
  selector: 'fabui-project-editor-site-address',
  standalone: true,
  imports: [CommonModule, ProjectWizardLocationComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './project-editor-site-address.component.html',
})
export class ProjectEditorSiteAddressComponent {
  readonly project = input.required<Partial<Project>>();
  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();
}
