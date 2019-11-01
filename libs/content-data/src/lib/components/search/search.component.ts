import { DataFilter } from '../../models/data-filter.model';
import { Component, OnInit, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { LicenseFacade } from '@hcworkspace/persist';
import { watch } from 'rxjs-watcher';
import { takeWhile } from 'rxjs/operators';
@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  @ViewChild("searchTermTextBox", { static: true }) searchTermTextBoxInstance: DxSelectBoxComponent;
  searchItem = { unitsOriginID: true, searchTerm: null, manufacturerID: null };
  manufacturers: [];
  isUkLicenseFlag$ = this.licenseFacade.isUkLicenseFlag$;
  private alive = true;
  searchItemStatus: boolean;
  hasSearched: boolean = false;

  constructor(private contentDataService: ContentDataService, private facade: ContentDataFacade, private licenseFacade: LicenseFacade) {
  }

  ngOnInit() {
    this.initSearchTerm();
    this.spySearchPopupVisible();
    this.hasSearched = false;

    this.facade.loaded$.subscribe(x => {
      if(this.hasSearched){
        this.facade.setIsSearchingStatus(!x);
      }
    });
  }

  spySearchPopupVisible() {
    this.contentDataService.searchItemStatus$.pipe(
        watch('Search Item Popup Visible', 500),
        takeWhile(() => this.alive)
      ).subscribe(searchPopupVisible => {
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
    this.facade.clearContentData();
    this.facade.clearSelectedId();
    this.facade.setIsSearchingStatus(true);
    this.hasSearched = true;
    this.contentDataService.setNoDataGridText('');
    this.contentDataService.showGridSpinner(true);
    this.contentDataService.showItemDetails(false);
    this.contentDataService.showDetailsSpinner(false);

    const catalogBody: DataFilter = {
      searchWords: this.searchItem.searchTerm,
      unitsOriginID: this.searchItem.unitsOriginID ? 1 : null,
      manufacturerID: this.searchItem.manufacturerID
    };
    this.facade.loadAll(catalogBody);
  }

  resetForm() {
    this.facade.clearContentData();
    this.contentDataService.showItemDetails(false);
    this.contentDataService.showDetailsSpinner(false);
    this.searchForm.instance.resetValues();
    this.facade.setIsSearchingStatus(false);
    this.facade.clearSelectedId();
  }

  ngOnDestroy() {
    this.alive = false;
    //resets tsiItemCode or fittingEntryId behaviour subjects when search is closed
    this.contentDataService.setItemEntryId(null);
  }

}
