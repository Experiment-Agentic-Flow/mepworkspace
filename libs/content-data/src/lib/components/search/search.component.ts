import { DataFilter } from '../../models/data-filter.model';
import { Component, OnInit, ViewChild } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { Subscription } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  searchItem = { unitsOriginID: true, searchTerm: null, manufacturerID: null };
  createItemText: string;
  searchTermSubscription: Subscription;
  manufacturers: [];
  isUkLicenseFlag$ = this.licenseFacade.isUkLicenseFlag$;

  constructor(
    private contentDataService: ContentDataService,
    private facade: ContentDataFacade,
    private licenseFacade: LicenseFacade
  ) {}

  ngOnInit() {
    this.initSearchTerm();
  }

  initSearchTerm() {
    this.searchTermSubscription = this.contentDataService.onItemToSearch.subscribe(message => {
      this.searchItem.searchTerm = message;
      this.createItemText = this.searchItem.searchTerm;
    });
  }

  ngOnDestroy() {
    if (this.searchTermSubscription) {
      this.searchTermSubscription.unsubscribe();
    }
  }

  onSearch() {
    this.facade.clearContentData();
    this.contentDataService.setNoDataGridText('');
    this.contentDataService.showGridSpinner(true);
    this.contentDataService.showItemDetails(false);

    const catalogBody: DataFilter = {
      searchWords: this.searchItem.searchTerm,
      unitsOriginID: this.searchItem.unitsOriginID ? 1 : null,
      manufacturerID: this.searchItem.manufacturerID
    };
    this.facade.loadAll(catalogBody);
  }

  resetForm() {
    this.searchForm.instance.resetValues();
  }
}
