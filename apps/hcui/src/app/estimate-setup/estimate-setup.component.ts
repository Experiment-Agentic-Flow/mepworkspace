import { Component } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent {
    //this will be overwritten when navigation is completed for estimate setup
    menuEstimateSetupData$ = of([
      {text:"Drawings", link: 'estimate-setup/drawings'},
      {text:"Schedule items", link: 'estimate-setup/scheduleitems'}, { text: "Systems", link: 'estimate-setup/systems', dataTest: 'systems-link' }])
  constructor() {
  }
}