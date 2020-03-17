import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { ContentDataService } from '../../services/content-data.service';
import { ContentDataFacade } from '../../+state/content-data.facade';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  featureFlagData$ = this.licenseFacade.featureFlagData$;
  selectedItemDetails: LuckinsFittingViewModel;

  constructor(private licenseFacade: LicenseFacade, private contentDataFacade: ContentDataFacade, private contentDataService: ContentDataService) {}

  ngOnInit() {}

  showItemDetails(itemDetails: any) {
    if((itemDetails && !(itemDetails.tsiItemCode == null))) {
      this.contentDataService.showNoItemDetails(false);
      this.selectedItemDetails = itemDetails;
    } else {
      this.contentDataService.showNoItemDetails(true);
      this.contentDataFacade.clearSelectedId();
    }
  }
}
