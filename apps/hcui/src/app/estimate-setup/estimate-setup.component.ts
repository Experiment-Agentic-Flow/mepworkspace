import { Component } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent {
    //this will be overwritten when navigation is completed for estimate setup
    menuEstimateSetupData$ = of([{text:"Drawings"},{text:"Schedule items"}, { text: "Systems", link: '/picklist', dataTest: 'systems-link' }])
  constructor() {
  }
}