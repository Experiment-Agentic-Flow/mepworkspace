import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  featureFlagData$ = this.licenseFacade.featureFlagData$;
  selectedItemDetails: LuckinsFittingViewModel;
  showGridSpinner$: Observable<boolean> = of(false);
  showDetailsSpinner$: Observable<boolean> = of(false);
  setNoDataGridText$: Observable<string>;
  setNoDataDetailsText$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade) {}

  ngOnInit() {}

  showItemDetails(itemDetails: any) {
    this.selectedItemDetails = itemDetails;
  }

  getDataText(text) {
    this.setNoDataGridText$ = of(text);
  }

  getDataTextDetails(text) {
    this.setNoDataDetailsText$ = of(text);
  }

  getSpinnerState(state) {
    this.showGridSpinner$ = of(state);
  }

  getDetailsSpinnerState(state) {
    this.showDetailsSpinner$ = of(state);
  }
}
