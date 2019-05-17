import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finalmaterialdetail',
  templateUrl: './finalmaterialdetail.component.html',
  styleUrls: ['./finalmaterialdetail.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialdetailComponent implements OnInit {
materialPricing = this.closeoutFacade.materialPricing$
  constructor(private closeoutFacade: CloseoutFacade ) { }

  ngOnInit() {
//      this.materialPricing.subscribe(x=>
//       {
// const materialPricingSpy =  x;
//       });
  }

  onViewQuotedItems(){

  }


  onViewPricedItems(){

  }
}
