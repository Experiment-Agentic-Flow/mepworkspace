import { DataFilter } from '../../models/data-filter.model';
import { Component, OnInit, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { takeWhile, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TopazFiqlService, FiqlComparison } from '../../services/topaz-fiql.service';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  @ViewChild('searchTermTextBox', { static: true }) searchTermTextBoxInstance: DxSelectBoxComponent;
  searchItem = { unitsOriginID: true, searchTerm: null, manufacturerID: null };
  manufacturers: [];
  isEUContent$ = this.contentDataStateService.isEUContent$;
  private alive = true;
  searchItemStatus: boolean;

  constructor(
    private contentDataService: ContentDataService,
    private facade: ContentDataFacade,
    private contentDataStateService: StateService,
    private topazDataService: TopazFiqlService
  ) {}

  ngOnInit() {
    this.initSearchTerm();
    this.spySearchPopupVisible();
  }

  spySearchPopupVisible() {
    this.contentDataService.searchItemStatus$
      .pipe(
        takeWhile(() => this.alive)
      )
      .subscribe(searchPopupVisible => {
        if (searchPopupVisible) {
          setTimeout(() => {
            this.searchTermTextBoxInstance.instance.focus();
          }, 1000);
        }
      });
  }

  initSearchTerm() {
    this.contentDataService.onItemToSearch$.pipe(takeWhile(() => this.alive)).subscribe(message => {
      this.searchItem.searchTerm = message;
    });
  }

  onSearch() {
    this.cancelRequests();
    this.contentDataService.setIsSearchingStatus(true);
    this.contentDataService.setNoDataGridText('');
    this.contentDataService.showGridSpinner(true);
    this.contentDataService.showItemDetails(false);
    this.contentDataService.showDetailsSpinner(false);
    this.contentDataService.showNoItemDetails(false);

    const catalogBody: DataFilter = {
      searchWords: this.searchItem.searchTerm,
      unitsOriginID: this.searchItem.unitsOriginID ? 1 : null,
      manufacturerID: this.searchItem.manufacturerID
    };

    this.contentDataStateService.selectedEstimates$.pipe(
      take(1)).subscribe((estimate) => {
      catalogBody.industry = estimate.industry;
      
      if (estimate.industry === 'Electrical'){
        const searchString = this.topazDataService.getTopazSearchString("",FiqlComparison.textSearchAnd, catalogBody.searchWords);
        catalogBody.searchWords = searchString;
      }
      this.facade.loadAll(catalogBody);
    });

   
  }

  triggerClickOnSearchBtn() {
    //we need to trigger the click on the search btn because a direct call to onSearch() is not supported
    let searchBtn = document.getElementById('btnSearchItemDB');
    if (searchBtn) {
      searchBtn.click();
    }
  }

  resetForm() {
    this.cancelRequests();
    this.contentDataService.showItemDetails(false);
    this.contentDataService.showDetailsSpinner(false);
    this.searchForm.instance.resetValues();
    this.contentDataService.setIsSearchingStatus(false);
    this.contentDataService.showGridSpinner(false);
    this.contentDataService.showNoItemDetails(false);
  }

  cancelRequests() {
    this.facade.cancelLoadPaging();
    this.facade.cancelLoadItemDetails();
    this.facade.clearContentData();
    this.facade.clearSelectedId();
    //page should be reset on clear or/and on search because dataSource is not reinitialized
    this.contentDataService.resetPageOnSearch(true);
  }

  ngOnDestroy() {
    this.alive = false;
    //resets tsiItemCode or fittingEntryId behaviour subjects when search is closed
    this.contentDataService.setItemEntryId(null);
  }
}
