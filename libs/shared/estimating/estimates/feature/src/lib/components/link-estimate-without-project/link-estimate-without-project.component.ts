import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SetProjectComponent } from '../set-project/set-project.component';

@Component({
  selector: 'mep-link-estimate-without-project',
  imports: [TranslocoDirective, SetProjectComponent],
  templateUrl: './link-estimate-without-project.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./link-estimate-without-project.component.scss'],
})
export class LinkEstimateWithoutProjectComponent {
  setProjectMode: 'create' | 'select' = undefined;

  createNewProject() {
    this.setProjectMode = 'create';
  }

  selectExistingProject() {
    this.setProjectMode = 'select';
  }

  onCloseSetProject() {
    this.setProjectMode = undefined;
  }
}
