import { Component } from "@angular/core";


@Component({
  selector: 'mep-summary-nav',
  templateUrl: './summary-navigation.component.html',
})
export class SummaryNavigationComponent {

  menuData = [
    { text: 'Priced Items', link: 'summary/priced-items', dataTest : 'priced-items-link', width: '120px'},
    { text: 'Quoted Items', link: 'summary/quoted-items', dataTest : 'quoted-items-link', width: '120px'}
  ];

  constructor() { }

}