import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ManufacturerModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import manufacturersList from './../../assets/json/manufacturersList.json';
@Component({
  selector: 'mep-add-new-manufacturer',
  templateUrl: './add-new-manufacturer.component.html',
  styleUrls: ['./add-new-manufacturer.component.scss']
})
export class AddNewManufacturerComponent implements OnInit {

  public addNewMfrForm: FormGroup;
  public manufacturersList: ManufacturerModel[];
  public states = ["USA", "INDIA"];
  readonly translationBaseSelector = 'jobManagement.addNewManufacturer';

  constructor(private fb: FormBuilder, private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.manufacturersList = manufacturersList;
    this.initForm();
  }

  public initForm(){
    this.addNewMfrForm = this.fb.group({
      mfrName: ['', Validators.required],
      url: ['', Validators.required],
      address: [''],
      zip: [''],
      city: [''],
      state: [''],
      parentMfr: ['', Validators.required]
    })
  }

  public onAddNewMfrDialogClose(){
    this.jobManagamentFacade.handleAddNewMfrDialog(false);
  }

}
