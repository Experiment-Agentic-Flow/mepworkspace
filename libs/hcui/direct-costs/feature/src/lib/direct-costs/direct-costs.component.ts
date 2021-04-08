import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { DirectCostsFacade } from '@hcworkspace/hcui/direct-costs/data-access';

@Component({
  selector: 'mep-direct-costs',
  templateUrl: './direct-costs.component.html',
  styleUrls: ['./direct-costs.component.scss'],
})
export class DirectCostsComponent implements OnInit {
  isPanelOpened$: Observable<boolean>;

  constructor(private directCostsFacade: DirectCostsFacade) {}

  ngOnInit(): void {
    this.isPanelOpened$ = this.directCostsFacade.isPanelOpened$;
  }

  onOpenDirectCostsPanel() {
    this.directCostsFacade.togglePanel(true);
  }

  onCloseDirectCostsPanel() {
    this.directCostsFacade.togglePanel(false);
  }
}
