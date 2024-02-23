import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'add-new-bom',
  templateUrl: './add-new-bom.component.html',
  styleUrls: ['./add-new-bom.component.scss'],
})
export class AddNewBomComponent implements OnInit {
  readonly translationBaseSelector = 'procurementProjects';
  showSpinner = false;
  addBomForm: FormGroup;

  get bomNameControl() {
    return this.addBomForm?.get('bomName');
  }

  get assignToProjectControl() {
    return this.addBomForm?.get('assignToProject');
  }

  get bomDescriptionControl() {
    return this.addBomForm?.get('bomDescription');
  }

  constructor(
    public projectsFacade: SxuiProjectsFacade,
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setupBomForm();
  }

  setupBomForm(){
    this.addBomForm = this.formBuilder.group({
      bomName: [null, Validators.required],
      assignToProject: [null, Validators.required],
      bomDescription:  [null]
    });
  }
}
