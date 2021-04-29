import { Component } from '@angular/core';
import { Contract } from '@hcworkspace/data-models/estimate-models';
import { ContractsFacade } from '@hcworkspace/hcui/contracts/data-access';
import { isArray } from 'jquery';
@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss'],
})
export class ContractsOverviewComponent {
  isContractPanelOpened = false;

  constructor(private contractsFacade: ContractsFacade) {}

  createContract() {
    this.isContractPanelOpened = true;
  }

  onCreateContract(contract: Contract) {
    if (contract) {
      this.contractsFacade.createContract(contract);
    }
  }
}
