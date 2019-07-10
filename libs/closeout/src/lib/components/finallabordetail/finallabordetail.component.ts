import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-finallabordetail',
  templateUrl: './finallabordetail.component.html',
  styleUrls: ['./finallabordetail.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinallabordetailComponent implements OnInit {
  laborPricing = this.closeoutFacade.laborPricing$
  constructor(private closeoutFacade: CloseoutFacade, private router: Router) { }

  ngOnInit() {

  }

  onViewDirectLabor(){
    this.router.navigate(['/closeout'], { queryParams: { startTab: 'labor', laborSection: 'DirectLabor' } });
  }
  
  onViewBreakdownFactoring(){
    this.router.navigate(['/closeout'], { queryParams: { startTab: 'labor', laborSection: 'BreakdownFactoring' } });
  }
  
  onViewIndirectLabor(){
    this.router.navigate(['/closeout'], { queryParams: { startTab: 'labor', laborSection: 'IndirectLabor' } });
  }
}
