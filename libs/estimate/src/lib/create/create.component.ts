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
  // TO DO, retrieve from service
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  buttonOptionsCreate: any = {
    text: 'Create',
    useSubmitBehavior: true,
    width: '100%'
  };

  buttonOptionsCancel: any = {
    text: 'Cancel',
    useSubmitBehavior: false,
    width: '50%'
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
