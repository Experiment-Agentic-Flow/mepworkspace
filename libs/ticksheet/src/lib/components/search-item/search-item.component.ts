import { Component, OnInit, Input, Output, EventEmitter, ViewChildren, QueryList, AfterViewInit } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { TicksheetService, SearchViewModel, SearchResultsViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit, AfterViewInit {

  @Input() newItemName;
  @Output() createNewItem: EventEmitter<string> = new EventEmitter();
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();

  @ViewChildren(DxButtonComponent) buttons: QueryList<DxButtonComponent>

  searchItem = {searchTerm: ''};
  showSearchResults = false;
  // searchResults : Array<any>;
  createItemText: string;
  selectItemDisabled = true;
  searchResults: SearchResultsViewModel[];

  constructor(private ticksheetService: TicksheetService) {  }

  ngOnInit() {
    this.searchItem.searchTerm = this.newItemName;
    this.createItemText = this.searchItem.searchTerm;
  }

  ngAfterViewInit() {
    this.buttons.toArray()[1].instance.option('text', 'Create new item ' + this.searchItem.searchTerm);
  }

  onCancel() {
    this.cancelNewItem.emit();
  }

  onSelectItem() {

  }

  onCreateNewItem() {
    this.createNewItem.emit(this.searchItem.searchTerm);
  }

  onSearch() {
    this.ticksheetService.searchBuildingData(this.searchItem.searchTerm).subscribe( results => {
      this.searchResults = results.data;
    });

    this.showSearchResults = true;
    this.buttons.toArray()[1].instance.option('text', 'Create new item ' + this.searchItem.searchTerm);
  }
}
