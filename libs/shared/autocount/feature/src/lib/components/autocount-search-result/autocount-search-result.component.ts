import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SearchResult } from '@hcworkspace/shared/autocount/model';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent {
  @Output() close = new EventEmitter();
  searchResult: SearchResult;

  constructor() {}

  onClose() {
    this.close.emit();
  }

  init(selectedSearchResult: SearchResult) {
    this.searchResult = selectedSearchResult;
  }
}
