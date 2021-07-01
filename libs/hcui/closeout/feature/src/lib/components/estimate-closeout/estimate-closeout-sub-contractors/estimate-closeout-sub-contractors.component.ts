import { getCurrencySymbol } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';

@Component({
  selector: 'mep-estimate-closeout-sub-contractors',
  templateUrl: './estimate-closeout-sub-contractors.component.html',
  styleUrls: ['./estimate-closeout-sub-contractors.component.scss'],
})
export class EstimateCloseoutSubContractorsComponent implements OnInit {
  currency$ = this.stateService.currency$;
  currencySymbol$: Observable<string>;
  subGroups$ = this.closeoutFacade.subGroups$;

  constructor(private stateService: CloseoutStateService, private closeoutFacade: CloseoutFacade) {}

  ngOnInit(): void {
    this.closeoutFacade.loadSubcontractors();

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
  }
}
