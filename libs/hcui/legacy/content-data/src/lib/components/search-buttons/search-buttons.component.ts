import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-search-buttons',
  templateUrl: './search-buttons.component.html',
  styleUrls: ['./search-buttons.component.scss'],
})
export class SearchButtonsComponent implements OnInit, OnDestroy {
  @ViewChild('btnSelectItem', { static: true }) btnSelectItem: DxButtonComponent;
  isSearchItemVisible: boolean;
  isJobItemVisible: boolean;
  isItemDetailsVisible: boolean;
  selectedId: string;
  alive = true;

  constructor(private facade: ContentDataFacade, private contentDataService: ContentDataService) {}

  ngOnInit() {
    this.facade.selectedContentId$.pipe(takeWhile(() => this.alive)).subscribe((selectedId) => {
      if (!(selectedId == null)) {
        this.btnSelectItem.disabled = false;
        this.selectedId = selectedId.toString();
      } else {
        this.btnSelectItem.disabled = true;
      }
    });

    this.contentDataService.searchItemStatus$
      .pipe(takeWhile(() => this.alive))
      .subscribe((data) => (this.isSearchItemVisible = data));
    this.contentDataService.jobItemStatus$
      .pipe(takeWhile(() => this.alive))
      .subscribe((data) => (this.isJobItemVisible = data));
  }

  onCancel() {
    this.facade.cancelLoadPaging();
    this.resetData();
    this.facade.clearSelectedId();
  }

  onSelectItem() {
    this.resetData();
    this.contentDataService.setItemEntryId(this.selectedId);
  }

  onCreateJobItem() {
    this.resetData();
    this.facade.clearSelectedId();
    this.contentDataService.setJobItemStatus(true);
  }

  resetData() {
    this.facade.clearContentData();
    this.facade.cancelLoadItemDetails();
    this.facade.cancelLoadPaging();
    this.contentDataService.setSearchItemStatus(false);
    this.contentDataService.setIsSearchingStatus(false);
    this.contentDataService.showGridSpinner(false);
    this.contentDataService.showItemDetails(false);
    this.contentDataService.showDetailsSpinner(false);
    this.contentDataService.showNoItemDetails(false);
    //page should be reset on closing the dialog and when an item is selected from search screen because dataSource is not recreated
    this.contentDataService.resetPageOnSearch(true);

    this.btnSelectItem.disabled = true;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
