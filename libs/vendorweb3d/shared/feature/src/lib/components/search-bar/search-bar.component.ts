import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
  standalone: false
})
export class SearchBarComponent {
  @Input() showBigSearchBar?: boolean = false;
  @Input() searchQuery?: string = '';
  @Input() placeHolder?: string = 'Search';
  @Output() startSearch = new EventEmitter<string>();

  constructor() {}

  runSearch() {
    this.startSearch.emit(this.searchQuery);
  }

  clearSearch() {
    this.searchQuery = '';
    this.startSearch.emit(this.searchQuery);
  }
}

