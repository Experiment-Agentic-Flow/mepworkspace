import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  @Input() projectDetails: ProcurementProject;
  @Output() editProjectClicked = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onEditClicked() {
    this.editProjectClicked.emit();
  }
}
