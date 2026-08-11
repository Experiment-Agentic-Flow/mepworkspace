import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finallabordetail',
  templateUrl: './finallabordetail.component.html',
  styleUrls: ['./finallabordetail.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinallabordetailComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;

  laborPricing = this.closeoutFacade.laborPricing$;
  constructor(private closeoutFacade: CloseoutFacade) {}

  ngOnInit() {}

  onViewDirectLabor() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'labor', subSection: 'DirectLabor' });
  }

  onViewBreakdownFactoring() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'labor', subSection: 'BreakdownFactoring' });
  }

  onViewIndirectLabor() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'labor', subSection: 'IndirectLabor' });
  }
}
