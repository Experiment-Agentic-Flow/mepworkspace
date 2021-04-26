import { Component } from '@angular/core';
@Component({
  selector: 'mep-contracts-overview',
  templateUrl: './contracts-overview.component.html',
  styleUrls: ['./contracts-overview.component.scss']
})
export class ContractsOverviewComponent {
  isContractPanelOpened = false;
  
  createContract() {
    this.isContractPanelOpened = true;
  }
}
