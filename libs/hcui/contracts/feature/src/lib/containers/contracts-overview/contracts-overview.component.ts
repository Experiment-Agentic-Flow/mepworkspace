import { Component, OnInit } from '@angular/core';
import { Contract, DiscriminatorIndustry, Region,CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { isArray } from 'jquery';
import { Observable } from 'rxjs';
import { Currency } from '@hcworkspace/utils-common';
@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss'],

})
export class ContractsOverviewComponent implements OnInit {
  isSpinnerVisible$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;
  contract: Contract;
  isUkLicense: boolean;
  isCHLicense: boolean;
  region: Region;
  industry: DiscriminatorIndustry;

  constructor(private contractsFacade: ContractsFacade) { }

  ngOnInit() {
    this.isSpinnerVisible$ = this.contractsFacade.isBusy$;
    this.isPanelOpen$ = this.contractsFacade.isPanelOpen$;
  }

  createContract() {
    this.contractsFacade.openPanel();
  }

  onCreateContract(contract: Contract) {
    this.contractsFacade.createContract(contract);
    this.setCurrencyBasedOnRegion();
  }
  setCurrencyBasedOnRegion() {
    if (this.isUkLicense) {
      this.contract.currency = Currency.GBP;
      this.contract.industry = DiscriminatorIndustry.Mechanical;
    }
    else if (this.isCHLicense) {
      this.contract.currency = Currency.CHF;
      this.contract.industry = DiscriminatorIndustry.Mechanical;
    }
    else {
      this.contract.currency = Currency.USD
    }
    this.contract.industry= this.industry;
  }

  onPanelClosed() {
    this.contractsFacade.closePanel();
  }
}
