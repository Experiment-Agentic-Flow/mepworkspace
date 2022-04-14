import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';

@Component({
  selector: 'mep-manage-procurement-project-address',
  templateUrl: './manage-procurement-project-address.component.html',
  styleUrls: ['./manage-procurement-project-address.component.scss'],
})
export class ManageProcurementProjectAddressComponent implements OnInit {
  projectForm: FormGroup;

  constructor(private manageProcurementProjectService: ManageProcurementProjectService) {}

  ngOnInit(): void {
    this.projectForm = this.manageProcurementProjectService.getProjectForm();
  }
}
