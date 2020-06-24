import { Component, OnInit, ViewChild } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-search-buttons',
  templateUrl: './search-buttons.component.html',
  styleUrls: ['./search-buttons.component.scss']
})
export class SearchButtonsComponent implements OnInit {
  @ViewChild('btnSelectItem', { static: true }) btnSelectItem: DxButtonComponent;
  isSearchItemVisible: boolean;
  isJobItemVisible: boolean;
  isItemDetailsVisible: boolean;

  constructor(private facade: ContentDataFacade, private contentDataService: ContentDataService) {}

  ngOnInit() {
    this.facade.selectedContentId$.subscribe(selectedId => {
      if (!(selectedId == null)) {
        this.btnSelectItem.disabled = false;
      } else {
        this.btnSelectItem.disabled = true;
      }
    });
  }

  onCancel() {
    this.facade.cancelLoadPaging();
    this.resetData();
    this.contentDataService.searchItemStatus$.pipe(take(1)).subscribe(data => (this.isSearchItemVisible = data));
    this.facade.clearSelectedId();
  }

  onSelectItem() {
    this.resetData();
    this.facade.selectedContentId$.pipe(take(1)).subscribe((selectedId: string) => {
      this.contentDataService.setItemEntryId(selectedId);
    });
  }

  onCreateJobItem() {
    this.resetData();
    this.facade.clearSelectedId();

    this.contentDataService.setJobItemStatus(true);

    this.contentDataService.searchItemStatus$.pipe(take(1)).subscribe(data => (this.isSearchItemVisible = data));
    this.contentDataService.jobItemStatus$.pipe(take(1)).subscribe(data => (this.isJobItemVisible = data));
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
}
