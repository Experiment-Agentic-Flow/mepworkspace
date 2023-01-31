import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import manufacturersList from './../../assets/json/manufacturersList.json';
import { ManufacturerModel } from '@hcworkspace/construction-content-portal/job-management/model';

@Component({
  selector: 'mep-add-new-manufacturer',
  templateUrl: './add-new-manufacturer.component.html',
  styleUrls: ['./add-new-manufacturer.component.scss']
})
export class AddNewManufacturerComponent implements OnInit {

  public addNewMfrForm: FormGroup;
  public manufacturersList: ManufacturerModel[];
  public states = ["USA", "INDIA"]

  constructor(private fb: FormBuilder) { }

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

  closeModal(){
    this.initForm();
  }

}
