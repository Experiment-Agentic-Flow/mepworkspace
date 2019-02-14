import { Component } from "@angular/core";


@Component({
  selector: 'mep-summary-nav',
  templateUrl: './summary-navigation.component.html',
})
export class SummaryNavigationComponent {

  menuData = [
    { text: 'Piping Items', link: '/pipingitems', dataTest : 'pipingitems-link', width: '110px'},
    { text: 'Job Items, Equip., Misc.', link: '/jobitems', dataTest : 'jobitems-link', width: '180px'}
  ];
  
}