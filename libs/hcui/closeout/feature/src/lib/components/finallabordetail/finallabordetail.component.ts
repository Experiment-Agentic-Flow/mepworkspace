import { Component, OnInit, Input } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

@Component({
  selector: 'mep-finallabordetail',
  templateUrl: './finallabordetail.component.html',
  styleUrls: ['./finallabordetail.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinallabordetailComponent implements OnInit {
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;

  laborPricing = this.closeoutFacade.laborPricing$
  isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
  constructor(private closeoutFacade: CloseoutFacade, private stateService: CloseoutStateService) { }

  ngOnInit() {

  }

  onViewDirectLabor(){
    this.closeoutFacade.setCloseoutNavModel( { startTab: 'labor', subSection: 'DirectLabor' } );
  }

  onViewBreakdownFactoring(){
    this.closeoutFacade.setCloseoutNavModel( { startTab: 'labor', subSection: 'BreakdownFactoring' } );
  }

  onViewIndirectLabor(){
    this.closeoutFacade.setCloseoutNavModel( { startTab: 'labor', subSection: 'IndirectLabor' } );
  }
}
