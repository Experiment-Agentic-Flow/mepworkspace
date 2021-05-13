import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { DirectCost, DirectCostsFacade, Status } from '@hcworkspace/hcui/direct-costs/data-access';

@Component({
  selector: 'mep-direct-costs',
  templateUrl: './direct-costs.component.html',
  styleUrls: ['./direct-costs.component.scss'],
})
export class DirectCostsComponent implements OnInit {
  isPanelOpened$: Observable<boolean>;
  selectedDirectCost: DirectCost;

  constructor(private directCostsFacade: DirectCostsFacade) {}

  ngOnInit(): void {
    this.isPanelOpened$ = this.directCostsFacade.isPanelOpened$;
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
  }

  onSaveDirectCost(directCost: DirectCost) {
    this.directCostsFacade.saveDirectCost(directCost);
  }
}
