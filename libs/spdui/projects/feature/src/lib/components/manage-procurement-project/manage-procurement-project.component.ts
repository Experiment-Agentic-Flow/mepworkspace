import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';

@Component({
  selector: 'mep-manage-procurement-project',
  templateUrl: './manage-procurement-project.component.html',
  styleUrls: ['./manage-procurement-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageProcurementProjectComponent implements OnInit {
  projectForm: FormGroup;

  constructor(private manageProcurementProjectService: ManageProcurementProjectService) {}

  ngOnInit(): void {
    this.projectForm = this.manageProcurementProjectService.getProjectForm();
  }
}
