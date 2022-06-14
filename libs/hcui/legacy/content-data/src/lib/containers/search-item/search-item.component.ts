import { Component, OnInit } from '@angular/core';
import { ContentDataService } from '../../services/content-data.service';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { StateService } from '../../application-services/state.service';
import { LuckinsFittingViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss'],
})
export class SearchItemComponent implements OnInit {
  isEUContent$ = this.contentDataStateService.isEUContent$;
  selectedItemDetails: LuckinsFittingViewModel;

  constructor(
    private contentDataStateService: StateService,
    private contentDataFacade: ContentDataFacade,
    private contentDataService: ContentDataService
  ) {}

  ngOnInit() {}

  showItemDetails(itemDetails: any) {
    if (itemDetails && !(itemDetails.tsiItemCode == null)) {
      this.contentDataService.showNoItemDetails(false);
    } else {
      this.contentDataService.showNoItemDetails(true);
      this.contentDataFacade.clearSelectedId();
    }

    this.selectedItemDetails = itemDetails;
  }
}
