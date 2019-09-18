import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { FittingDataFilter } from '../../models/fitting-data-filter.model';
import { Subscription, Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  @Output() displayGridSpinner$: EventEmitter<boolean> = new EventEmitter(false);
  @Output() noDataGridText$: EventEmitter<string> = new EventEmitter();
  searchItem = { unitsOriginID: true, searchTerm: null, manufacturerID: null };
  createItemText: string;
  searchTermSubscription: Subscription;
  manufacturers:[];
  isUkLicenseFlag$ = this.licenseFacade.isUkLicenseFlag$;

  constructor(private contentDataService: ContentDataService, private facade: ContentDataFacade, private licenseFacade: LicenseFacade) {}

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
    const catalogBody: FittingDataFilter = {
      searchWords: this.searchItem.searchTerm,
      startRecordIndex: 0,
      recordCount: 1000,
      unitsOriginID: this.searchItem.unitsOriginID ? 1 : null,
      manufacturerID: this.searchItem.manufacturerID,
      productDisciplineID: 2
    };
    this.facade.loadAll(catalogBody);

    this.displayGridSpinner$.emit(true);
    this.noDataGridText$.emit("");
  }

  resetForm() {
    this.searchForm.instance.resetValues();
  }
}
