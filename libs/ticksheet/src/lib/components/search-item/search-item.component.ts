import { Component, OnInit, Input, Output, EventEmitter, ViewChildren, QueryList, AfterViewInit, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService, SearchViewModel, SearchResultsViewModel, TakeoffPartView } from '@hcworkspace/persist';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit, AfterViewInit {

  @Input() newItemName;
  @Output() createNewItem: EventEmitter<string> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<string> = new EventEmitter();
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();

  @ViewChildren(DxButtonComponent) buttons: QueryList<DxButtonComponent>
  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild(DxFormComponent) searchForm: DxFormComponent;
  searchItem = { searchTerm: '' };
  showSearchResults = false;
  createItemText: string;

  searchResults: SearchResultsViewModel[];
  currentKey = -1;
  fittingEntryId: string;
  constructor(private ticksheetService: TicksheetService) { }

  ngOnInit() {
    this.searchItem.searchTerm = this.newItemName;
    this.createItemText = this.searchItem.searchTerm;
    this.btnSelectItem.disabled = true;
  }

  ngAfterViewInit() {
    this.buttons.toArray()[1].instance.option('text', 'Create new item ' + this.searchItem.searchTerm);
  }

  onCancel() {
    this.cancelNewItem.emit();
  }

  onSelectItem() {
    this.addNewBDItem.emit(this.fittingEntryId);
  }
  rowClicked(event) {

    if (event.rowType !== "data")
      return;
    if (this.currentKey > -1 && this.currentKey !== event.key) {
      const prevIndex = event.component.getRowIndexByKey(this.currentKey);
      event.component.getRowElement(prevIndex).forEach(el => el.classList.remove("customColor"));

    }
    this.currentKey = event.key;
    setTimeout(() => {
      const index = event.component.getRowIndexByKey(this.currentKey);
      event.component.getRowElement(index).forEach(el => el.classList.add("customColor"));
    }, 0);

    this.fittingEntryId = event.data.fittingEntryID,
    this.btnSelectItem.disabled = false;

    //consider a confirm dialog and consider checking for dups first in grid
  }

  rowPreparedHandler(event) {
    if (event.rowType !== "data")
      return;

    setTimeout(() => {
      const isEditing = event.rowElement.querySelector(".dx-focused") != null;
      if (isEditing && !event.rowElement.classList.contains("customColor")) { // a new row is editing 
        const prevIndex = event.component.getRowIndexByKey(this.currentKey);
        event.component.getRowElement(prevIndex).forEach(el => el.classList.remove("customColor"));
        event.rowElement.classList.add("customColor");
        this.currentKey = event.key;
      }
    }, 50);
  }

  onCreateNewItem() {
    this.createNewItem.emit(this.searchItem.searchTerm);
  }

  onSearch() {
    this.ticksheetService.searchBuildingData(this.searchItem.searchTerm).subscribe(results => {
      this.searchResults = results.data;
    });

    this.showSearchResults = true;
    this.buttons.toArray()[1].instance.option('text', 'Create new item ' + this.searchItem.searchTerm);
    this.searchForm.instance.resetValues();
  }
}
