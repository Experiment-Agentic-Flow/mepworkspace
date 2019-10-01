import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  featureFlagData$ = this.licenseFacade.featureFlagData$;
  selectedItemDetails: LuckinsFittingViewModel;

  constructor(private licenseFacade: LicenseFacade) {}

  ngOnInit() {}

  showItemDetails(itemDetails: any) {
    this.selectedItemDetails = itemDetails;
  }
}
