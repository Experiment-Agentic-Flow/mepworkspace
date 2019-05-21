import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finallabordetail',
  templateUrl: './finallabordetail.component.html',
  styleUrls: ['./finallabordetail.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinallabordetailComponent implements OnInit {
  laborPricing = this.closeoutFacade.laborPricing$
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {

  }

  onViewDirectLabor(){
    
  }
  
  onViewBreakdownFactoring(){
  }
  
  onViewIndirectLabor(){
  }
}
