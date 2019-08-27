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
  selectedContentId$ = this.facade.selectedContentId$;
  isSearchItemVisible: boolean;
  isJobItemVisible: boolean;

  constructor(private facade: ContentDataFacade, private contentDataService: ContentDataService) {}

  ngOnInit() {
    this.btnSelectItem.disabled = true;
    this.selectedContentId$.subscribe((selectedId: string) => {
      if (selectedId != null && selectedId != undefined) {
        this.btnSelectItem.disabled = false;
      }
    });
  }

  onCancel() {
    this.contentDataService.setSearchItemStatus(false);
    this.contentDataService.searchItemStatus$.subscribe(data => (this.isSearchItemVisible = data));
  }

  onSelectItem() {
    this.selectedContentId$.pipe(take(1)).subscribe((selectedId: string) => {
      this.facade.onAddNewBDItem(selectedId);
    });
  }

  onCreateJobItem() {
    this.contentDataService.setJobItemStatus(true);
    this.contentDataService.setSearchItemStatus(false);

    this.contentDataService.searchItemStatus$.subscribe(data => (this.isSearchItemVisible = data));
    this.contentDataService.jobItemStatus$.subscribe(data => (this.isJobItemVisible = data));
  }
}
