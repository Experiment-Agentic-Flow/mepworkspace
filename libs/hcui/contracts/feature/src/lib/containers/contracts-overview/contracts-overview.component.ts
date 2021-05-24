import { Component, OnInit } from '@angular/core';
import { Contract, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { isArray } from 'jquery';
import { combineLatest, Observable } from 'rxjs';
import { Currency } from '@hcworkspace/utils-common';
import { StateService } from '../../application-services/state.service';
import { map, take } from 'rxjs/operators';
@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss'],

})
export class ContractsOverviewComponent implements OnInit {
  isSpinnerVisible$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;

  constructor(private contractsFacade: ContractsFacade, private stateService: StateService) { }

  ngOnInit() {
    this.isSpinnerVisible$ = this.contractsFacade.isBusy$;
    this.isPanelOpen$ = this.contractsFacade.isPanelOpen$;
  }

  createContract() {
    this.contractsFacade.openPanel();
  }

  onCreateContract(newContract: Contract) {
    combineLatest([this.stateService.industry$, this.stateService.region$]).pipe(
      take(1),
      map(([industry, region]) => {
        newContract.industry = industry;
        switch (region) {
          case 'UK':
            newContract.currency = Currency.GBP;
            break;
          case 'CH':
            newContract.currency = Currency.CHF;
            break;
          default:
            newContract.currency = Currency.USD
            break;
        }
        return newContract;
      })
    ).subscribe(contract => {
      this.contractsFacade.createContract(contract);
    })
  }

  onPanelClosed() {
    this.contractsFacade.closePanel();
  }
}
