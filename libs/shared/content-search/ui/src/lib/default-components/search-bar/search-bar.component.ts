import { Component, EventEmitter } from '@angular/core';
import { ISearchPanelComponent } from '../../interfaces/search-panel-component';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent implements ISearchPanelComponent {
  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();
  clearSearch: EventEmitter<void> = new EventEmitter();

  constructor() { }

  onSearch() {
    if (this.searchText) {
      this.searchTermChange.emit(this.searchText);
    }
  }

  onClear() {
    this.searchText = '';
    this.clearSearch.emit();
  }
}
