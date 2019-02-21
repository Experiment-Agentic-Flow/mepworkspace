import { Component } from "@angular/core";


@Component({
  selector: 'mep-summary-nav',
  templateUrl: './summary-navigation.component.html',
})
export class SummaryNavigationComponent {

  menuData = [
    { text: 'Piping Items', link: 'summary/piping-items', dataTest : 'piping-items-link', width: '120px'},
    { text: 'Job Items, Equip., Misc.', link: 'summary/job-items', dataTest : 'job-items-link', width: '190px'}
  ];

  constructor() { }

}