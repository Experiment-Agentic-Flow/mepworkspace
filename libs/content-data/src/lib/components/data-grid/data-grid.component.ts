import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  fittingEntryId: string;
  searchResults$ = this.contentDataFacade.allContentData$;
  gridColumns$ = this.contentDataFacade.gridColumns$;

  constructor(public sanitizer: DomSanitizer, private contentDataFacade: ContentDataFacade) {}

  ngOnInit() {
    this.contentDataFacade.loadGridColumns();
  }

  rowClicked(event) {
    this.fittingEntryId = event.data.fittingEntryID;
    this.contentDataFacade.selectRowItem(this.fittingEntryId);

    //consider a confirm dialog and consider checking for dups first in grid
  }
}
