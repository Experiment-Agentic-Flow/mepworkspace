import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { CreateProjectWizardComponent } from './create-project-wizard.component';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Observable } from 'rxjs';
import { UrlTree } from '@angular/router';

/**
 * Create Project Wizard page wrapper component for routing
 */
@Component({
  selector: 'fabui-create-project-wizard-page',
  standalone: true,
  imports: [CreateProjectWizardComponent],
  templateUrl: './create-project-wizard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateProjectWizardPageComponent implements CanComponentDeactivate {
  @ViewChild(CreateProjectWizardComponent) wizardComponent!: CreateProjectWizardComponent;

  canDeactivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    // Delegate to the wizard component's canDeactivate method
    if (this.wizardComponent) {
      return this.wizardComponent.canDeactivate();
    }
    return true;
  }
}
