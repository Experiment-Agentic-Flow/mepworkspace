import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { DirectCost, TotalCost, DirectCostsFacade, Status } from '@hcworkspace/hcui/direct-costs/data-access';
@Component({
  selector: 'mep-direct-costs',
  templateUrl: './direct-costs.component.html',
  styleUrls: ['./direct-costs.component.scss'],
})
export class DirectCostsComponent implements OnInit {
  isPanelOpened$: Observable<boolean>;
  selectedDirectCost: DirectCost;
  totalCost$: Observable<TotalCost>;

  constructor(private directCostsFacade: DirectCostsFacade) {}

  ngOnInit(): void {
    this.isPanelOpened$ = this.directCostsFacade.isPanelOpened$;
    this.totalCost$ = this.directCostsFacade.totalCost$;
  }

  onToggleDirectCostsPanel(isPanelOpened: boolean) {
    this.directCostsFacade.togglePanel(isPanelOpened);

    if (isPanelOpened) {
      this.selectedDirectCost = {
        id: '',
        category: null,
        description: '',
        status: Status.NonApproved,
        total: null,
        quantity: null,
        cost: null,
        contractId: '',
      };
    }
    else {
      this.directCostsFacade.resetTotalCost();
    }
  }

  onSaveDirectCost(directCost: DirectCost) {
    this.directCostsFacade.saveDirectCost(directCost);
  }

  onCalculateTotalCost(totalCost: { quantity: number; cost: number }) {
    this.directCostsFacade.calculateTotalCost(totalCost.quantity, totalCost.cost);
  }
}
