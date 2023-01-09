import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-app-create-bom',
  templateUrl: './create-bom.component.html',
  styleUrls: ['./create-bom.component.scss']
})
export class CreateBomComponent {

  createBomForm: FormGroup;
  projectDropdownList = [
    "test1",
    "test1"
  ]

  constructor(private formBuilder: FormBuilder) { }



}
