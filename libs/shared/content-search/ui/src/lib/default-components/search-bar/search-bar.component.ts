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
  contentSourceChanged: EventEmitter<string> = new EventEmitter();
  contentProviders = new Array<{id:string, name: string}>() ;
  isValidOrPristine = true;
  selectedContentProviderId = '';

  constructor() {}

  onSearch() {
    if(!this.searchText.trim()) {
      this.isValidOrPristine = false;
      return;
    }
    this.searchTermChange.emit(this.searchText);
  }

  onSearchTextChange(searchText) {
    this.isValidOrPristine = searchText.length > 0;
    this.searchText = searchText;
  }

  onClear() {
    this.isValidOrPristine = true;
    this.searchText = '';
    this.clearSearch.emit();
  }

  onContentSourceChange(contentProviderId) {
    // todo - uncomment when the item manager content provider is properly implemented.
    //this.contentProviderFacade.selectContentProvider(contentProviderId);
    this.contentSourceChanged.emit(contentProviderId);
  }
}
