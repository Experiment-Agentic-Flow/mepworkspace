import { Component, OnInit } from '@angular/core';
import { Contract } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { isArray } from 'jquery';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss'],
})
export class ContractsOverviewComponent implements OnInit {
  isSpinnerVisible$: Observable<boolean>;
  isPanelOpen$: Observable<boolean>;

  constructor(private contractsFacade: ContractsFacade) {}

  ngOnInit() {
    this.isSpinnerVisible$ = this.contractsFacade.isBusy$;
    this.isPanelOpen$ = this.contractsFacade.isPanelOpen$;
  }

  createContract() {
    this.contractsFacade.openPanel();
  }

  onCreateContract(contract: Contract) {
    this.contractsFacade.createContract(contract);
  }

  onPanelClosed() {
    this.contractsFacade.closePanel();
  }
}
