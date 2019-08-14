import { Component, OnInit} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  // @ViewChild("btnSelectItem", { static: true }) btnSelectItem: DxButtonComponent;
  fittingEntryId: string;
  searchResults = this.facade.allContentData$;

  constructor(public sanitizer: DomSanitizer, private facade: ContentDataFacade) { }

  ngOnInit() {
    // this.btnSelectItem.disabled = true;
  }

  rowClicked(event) {

    this.fittingEntryId = event.data.fittingEntryID
    // this.btnSelectItem.disabled = false;

    //consider a confirm dialog and consider checking for dups first in grid
  }
}
