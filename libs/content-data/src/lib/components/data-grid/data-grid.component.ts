import { Component, OnInit, ViewChild } from '@angular/core';
import { SearchResultsViewModel, TicksheetService } from '@hcworkspace/persist';
import { DxButtonComponent } from 'devextreme-angular';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  // @ViewChild("btnSelectItem", { static: true }) btnSelectItem: DxButtonComponent;
  fittingEntryId: string;
  searchResults: SearchResultsViewModel[];

  constructor(private ticksheetService: TicksheetService, public sanitizer: DomSanitizer) { }

  ngOnInit() {
    // this.btnSelectItem.disabled = true;
  }

  rowClicked(event) {

    this.fittingEntryId = event.data.fittingEntryID
    // this.btnSelectItem.disabled = false;

    //consider a confirm dialog and consider checking for dups first in grid
  }
}
