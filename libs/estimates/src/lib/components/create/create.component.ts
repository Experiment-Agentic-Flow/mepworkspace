import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Estimate } from  '@hcworkspace/persist'

@Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimtateCreateFormValues: Estimate = {
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: null, isDeleted: false, projectId: null,
    createdDate: null
  };
  popupVisible: boolean;

  constructor(private router: Router,
  ) { }

  ngOnInit() {
  }

  onEstimateCreated() {
    this.popupVisible = false;
  }

  onEstimateSaveCanceled(){
    this.popupVisible = false;
  }
  
}
