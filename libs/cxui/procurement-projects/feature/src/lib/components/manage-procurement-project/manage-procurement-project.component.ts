import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ManageProcurementProjectService } from '@hcworkspace/cxui/procurement-projects/data-access';

@Component({
  selector: 'mep-manage-procurement-project',
  templateUrl: './manage-procurement-project.component.html',
  styleUrls: ['./manage-procurement-project.component.scss'],
})
export class ManageProcurementProjectComponent implements OnInit {
  projectForm: FormGroup;

  constructor(private manageProcurementProjectService: ManageProcurementProjectService) {}

  ngOnInit(): void {
    this.projectForm = this.manageProcurementProjectService.getProjectForm();
  }
}
