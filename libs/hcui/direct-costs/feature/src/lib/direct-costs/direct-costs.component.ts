import { Component, OnInit } from '@angular/core';
import { DirectCostsFacade } from '@hcworkspace/hcui/direct-costs/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'hcworkspace-direct-costs',
  templateUrl: './direct-costs.component.html',
  styleUrls: ['./direct-costs.component.scss'],
})
export class DirectCostsComponent implements OnInit {
  isPanelOpen$: Observable<boolean>;
  constructor(private directCostsFacade: DirectCostsFacade) {}

  ngOnInit(): void {
    this.isPanelOpen$ = this.directCostsFacade.isPanelOpen$;
  }

  openDirectCostsSlider() {
    this.directCostsFacade.toggleSlider(true);
  }

  closeDirectCostsSlider() {
    this.directCostsFacade.toggleSlider(false);
  }
}
