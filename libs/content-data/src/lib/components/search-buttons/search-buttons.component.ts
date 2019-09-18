import { Component, OnInit, ViewChild } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { ContentDataService } from '../../services/content-data.service';
import { take, map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-search-buttons',
  templateUrl: './search-buttons.component.html',
  styleUrls: ['./search-buttons.component.scss']
})
export class SearchButtonsComponent implements OnInit {
  @ViewChild('btnSelectItem', { static: true }) btnSelectItem: DxButtonComponent;
  selectedContentId$: Observable<boolean>;
  isSearchItemVisible: boolean;
  isJobItemVisible: boolean;
  isItemDetailsVisible: boolean;

  constructor(private facade: ContentDataFacade, private contentDataService: ContentDataService) {}

  ngOnInit() {
    this.selectedContentId$ = this.facade.selectedContentId$.pipe(
      map((selectedId: string) => {
        if (selectedId !== null && selectedId !== undefined) {
          return (this.btnSelectItem.disabled = false);
        }
        return (this.btnSelectItem.disabled = true);
      })
    );
  }

  onCancel() {
    this.contentDataService.setSearchItemStatus(false);
    this.contentDataService.searchItemStatus$.pipe(take(1)).subscribe(data => (this.isSearchItemVisible = data));

    this.facade.clearContentData();
    this.contentDataService.showItemDetails(false);
    this.contentDataService.setNoDataDetailsText('Please select an item to show more details');
  }

  onSelectItem() {
    this.facade.selectedContentId$.pipe(take(1)).subscribe((selectedId: string) => {
      this.contentDataService.setFittingEntryId(selectedId);
    });
    this.contentDataService.setSearchItemStatus(false);
    this.btnSelectItem.disabled = true;
  }

  onCreateJobItem() {
    this.contentDataService.setJobItemStatus(true);
    this.contentDataService.setSearchItemStatus(false);

    this.contentDataService.searchItemStatus$.subscribe(data => (this.isSearchItemVisible = data));
    this.contentDataService.jobItemStatus$.subscribe(data => (this.isJobItemVisible = data));
  }
}
