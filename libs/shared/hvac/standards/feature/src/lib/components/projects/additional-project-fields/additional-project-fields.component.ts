import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AdditionalProjectFieldsService } from '../../../services/additional-project-fields.service';

@Component({
  selector: 'mep-additional-project-fields',
  templateUrl: './additional-project-fields.component.html',
  styleUrls: ['./additional-project-fields.component.scss'],
})
export class AdditionalProjectFieldsComponent implements OnInit {
  projectForm: FormGroup;

  constructor(private additionalProjectFieldsService: AdditionalProjectFieldsService) {}

  ngOnInit(): void {
    this.projectForm = this.additionalProjectFieldsService.getProjectForm();
  }
}
