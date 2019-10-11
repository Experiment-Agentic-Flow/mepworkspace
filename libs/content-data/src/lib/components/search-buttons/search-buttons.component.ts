import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { take, map, switchMap } from 'rxjs/operators';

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

  constructor(
    private facade: ContentDataFacade,
    private contentDataService: ContentDataService
  ) {}

  ngOnInit() {

    this.facade.selectedContentId$
      .pipe(
        map((selectedId: string) => selectedId),
        switchMap(selectedId =>
          this.contentDataService.showItemDetails$.pipe(
            take(1),
            map(isItemDetailsDisplayed => {
              if (!(selectedId == null) && isItemDetailsDisplayed) {
                this.btnSelectItem.disabled = false;
              } else {
                this.btnSelectItem.disabled = true;
              }
            })
          )
        )
      ).subscribe();
  }

  onCancel() {
    this.contentDataService.setSearchItemStatus(false);
    this.contentDataService.searchItemStatus$.pipe(take(1)).subscribe(data => (this.isSearchItemVisible = data));
    this.clearData();
    this.facade.clearSelectedId();
    this.facade.setIsSearchingStatus(false);

  }

  onSelectItem() {
    this.clearData();
    this.facade.selectedContentId$.pipe(take(1)).subscribe((selectedId: string) => {
      this.contentDataService.setItemEntryId(selectedId);
    });
    this.contentDataService.setSearchItemStatus(false);
  }

  onCreateJobItem() {
    this.clearData();
    this.facade.clearSelectedId();
    this.facade.setIsSearchingStatus(false);

    this.contentDataService.setJobItemStatus(true);
    this.contentDataService.setSearchItemStatus(false);

    this.contentDataService.searchItemStatus$.pipe(take(1)).subscribe(data => (this.isSearchItemVisible = data));
    this.contentDataService.jobItemStatus$.pipe(take(1)).subscribe(data => (this.isJobItemVisible = data));
  }

  clearData(){
    this.facade.clearContentData();
    this.contentDataService.showItemDetails(false);
    this.contentDataService.showDetailsSpinner(false);
    this.btnSelectItem.disabled = true;
  }

}
