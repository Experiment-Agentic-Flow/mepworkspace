import { Component, OnInit } from '@angular/core';
import { EstimateCreateModel } from './create.model';

@Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimateCreate: EstimateCreateModel;

  buttonOptions: any = {
    text: 'Create your first estimate',
    useSubmitBehavior: true,
    width: '100%'
  };
  constructor() { }

  ngOnInit() {
  }

}
