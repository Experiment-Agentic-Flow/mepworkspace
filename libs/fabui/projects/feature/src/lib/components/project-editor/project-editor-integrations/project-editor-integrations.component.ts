import { CommonModule } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { ProjectWizardIntegrationsComponent } from '../../project-wizard/project-wizard-integrations/project-wizard-integrations.component';
import { Project } from '@hcworkspace/fabui/projects/models';

@Component({
  selector: 'fabui-project-editor-integrations',
  standalone: true,
  imports: [CommonModule, ProjectWizardIntegrationsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './project-editor-integrations.component.html',
})
export class ProjectEditorIntegrationsComponent {
  readonly project = input.required<Partial<Project>>();
  readonly initialProject = input<Partial<Project> | null>(null);
  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();
}
