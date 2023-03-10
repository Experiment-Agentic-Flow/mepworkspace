import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { CountryModel, ManufacturerModel, DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import manufacturersList from './../../assets/json/manufacturersList.json';
import countriesList from './../../assets/json/countriesList.json';
@Component({
  selector: 'mep-add-new-manufacturer',
  templateUrl: './add-new-manufacturer.component.html',
  styleUrls: ['./add-new-manufacturer.component.scss']
})
export class AddNewManufacturerComponent implements OnInit {

  public addNewMfrForm: FormGroup;
  public manufacturersList: ManufacturerModel[];
  public countries: CountryModel[];
  readonly translationBaseSelector = 'jobManagement';

  constructor(private fb: FormBuilder, private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.manufacturersList = manufacturersList;
    this.countries = countriesList;
    this.initForm();
  }

  public initForm(){
    this.addNewMfrForm = this.fb.group({
      mfrName: ['', Validators.required],
      url: ['', Validators.required],
      ucc: [''],
      address: [''],
      postal: [''],
      city: [''],
      state: [''],
      country: [''],
      parentMfr: ['']
    })
  }

  public onAddNewMfrDialogClose(){
    let confirmDialogObj = {
      flag: true,
      parentName: DialogNameEnum.AddNewMfr
    }
    this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);
  }

}
