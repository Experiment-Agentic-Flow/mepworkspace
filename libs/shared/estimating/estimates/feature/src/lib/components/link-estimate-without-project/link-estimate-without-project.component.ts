import { Component } from '@angular/core';

@Component({
  selector: 'mep-link-estimate-without-project',
  templateUrl: './link-estimate-without-project.component.html',
  styleUrls: ['./link-estimate-without-project.component.scss'],
  standalone: false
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
