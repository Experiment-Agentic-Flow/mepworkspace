import { Component, OnInit } from '@angular/core';
import { SearchResultsViewModel } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  fittingEntryId: string;
  searchResults: SearchResultsViewModel[];

  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
  }

  rowClicked(event) {

    this.fittingEntryId = event.data.fittingEntryID
    // this.btnSelectItem.disabled = false;

    //consider a confirm dialog and consider checking for dups first in grid
  }
}
