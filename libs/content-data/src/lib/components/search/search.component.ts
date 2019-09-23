import { Component, OnInit, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { FittingDataFilter } from '../../models/fitting-data-filter.model';
import { Subscription } from 'rxjs';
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
  createItemText: string;
  manufacturers: [];
  isUkLicenseFlag$ = this.licenseFacade.isUkLicenseFlag$;
  private alive = true;
  searchItemStatus: boolean;
  constructor(private contentDataService: ContentDataService, private facade: ContentDataFacade, private licenseFacade: LicenseFacade) {
  }

  ngOnInit() {
    this.initSearchTerm();
    this.spySearchPopupVisible()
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
    })
  }
  
  initSearchTerm() {
    this.contentDataService.onItemToSearch$.pipe(takeWhile(() => this.alive)).subscribe(message => {
      this.searchItem.searchTerm = message;
      this.createItemText = this.searchItem.searchTerm;
    });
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
  }

 
  resetForm() {
    this.searchForm.instance.resetValues();
  }

  ngOnDestroy() {
      this.alive = false;
  }

}
