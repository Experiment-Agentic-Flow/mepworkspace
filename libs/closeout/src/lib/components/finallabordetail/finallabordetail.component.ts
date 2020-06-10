import { Component, OnInit, Input } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finallabordetail',
  templateUrl: './finallabordetail.component.html',
  styleUrls: ['./finallabordetail.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinallabordetailComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;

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
