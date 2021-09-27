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
  searchProviderChanged: EventEmitter<string> = new EventEmitter();
  searchProviders = new Array<{ id: string, name: string }>();
  selectedSearchProviderId = '';

  constructor() { }

  onSearch() {
    this.searchTermChange.emit(this.searchText);
  }

  onSearchTextChange(searchText) {
    this.searchText = searchText;
  }

  onClear() {
    this.searchText = '';
    this.clearSearch.emit();
  }

  onContentSourceChange(searchProviderId) {
    this.searchProviderChanged.emit(searchProviderId);
  }

  onShowing(e) {
    //Do not remove, added so the tooltip text appears first time its hovered over
  }
}
