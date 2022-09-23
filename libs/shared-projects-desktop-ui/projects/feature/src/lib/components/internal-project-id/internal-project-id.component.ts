import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';

@Component({
  selector: 'mep-internal-project-id',
  templateUrl: './internal-project-id.component.html',
  styleUrls: ['./internal-project-id.component.scss'],
})
export class InternalProjectIdComponent implements OnInit {
  projectForm: FormGroup;

  constructor(private manageProcurementProjectService: ManageProcurementProjectService) {}

  ngOnInit(): void {
    this.projectForm = this.manageProcurementProjectService.getProjectForm();
  }
}


