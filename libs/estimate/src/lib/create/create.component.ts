import { Component, OnInit } from '@angular/core';
import { EstimateCreateModel } from './create.model';

@Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimateCreate: EstimateCreateModel;
  popupVisible = false;

  buttonOptions: any = {
    text: 'Create your first estimate',
    useSubmitBehavior: false,
    width: '100%'
  };
  constructor() { }

  ngOnInit() {
  }

  onFormSubmit() {
    this.popupVisible = false;
  }

  onCreateEstimateClick(){
    this.popupVisible = true;
  }
}
