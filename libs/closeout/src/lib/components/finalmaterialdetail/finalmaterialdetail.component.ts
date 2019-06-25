import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-finalmaterialdetail',
  templateUrl: './finalmaterialdetail.component.html',
  styleUrls: ['./finalmaterialdetail.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialdetailComponent implements OnInit {
materialPricing = this.closeoutFacade.materialPricing$;
showQuotedItems: false; //will be false until business decides to turn up quoted items at
                        //which time flag can be deprecated
  constructor(private closeoutFacade: CloseoutFacade, private router: Router) { }

  ngOnInit() {
 
  }

  onViewQuotedItems(){

  }


  onViewPricedItems(){
    this.router.navigate(['/summary']);
  }
}
