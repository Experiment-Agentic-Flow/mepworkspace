import { Component, OnInit, Input, Output, EventEmitter, ViewChildren, QueryList, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService, SearchViewModel, SearchResultsViewModel, TakeoffPartView, ManufacturerViewModel, SystemViewModel, PickListViewModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { AddPartModel } from '../../model/addPart.model';
//import { flatMap } from 'rxjs/operators';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() selectedPicklist: PickListViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  // @Output() createNewItem: EventEmitter<string> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();

  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild(DxFormComponent) searchForm: DxFormComponent;
  searchItem = { searchTerm: '', manufacturer: '' };
  showSearchResults = false;
  createItemText: string;

  searchResults: SearchResultsViewModel[];
  currentKey = -1;
  fittingEntryId: string;
  searchTerm$: Observable<string>;
  fittingUnitsName: string;
  @ViewChild(DxFormComponent) searchBDForm: DxFormComponent;
   
  constructor(private ticksheetService: TicksheetService) { }

  ngOnInit() {
    this.fittingUnitsName = this.system.uom.indexOf("Imperial") === 0 ? "Imperial" : "Metric";
    //for debugging
    //const manufacturersList = this.manufacturers;
    
    const allManufacturers: ManufacturerViewModel = { manufacturerID: -1,
      manufacturerName: 'All Manufacturers'}
    this.manufacturers.unshift(allManufacturers);
    // this.initSearchTerm();
  }

  // initSearchTerm() {
  //   this.ticksheetService.onItemToSearch.subscribe(message => {
  //     this.searchItem.searchTerm = message;
  //     this.createItemText = this.searchItem.searchTerm; 
  //   });
  // }

  onCancel() {
    this.searchBDForm.instance.resetValues(); //clear form for next time around
    this.cancelNewItem.emit();
  }

  onSelectItem() {
    const picklistSelected = this.system.pickLists.find(x=>x.id === this.selectedPicklist.id);
    const addPartModel: AddPartModel = {systemid: this.system.id, picklistid: picklistSelected.id, fittingentryid:  this.fittingEntryId}
    // 
    // picklistSelected.parts.push()
    this.addNewBDItem.emit(addPartModel);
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

  // onCreateNewItem() {
  //   this.createNewItem.emit(this.searchItem.searchTerm);
  // }

  onSearch() {

    const formvals = this.searchItem;
    this.ticksheetService.searchBuildingData(this.searchItem.searchTerm).subscribe(results => {

      if  (this.searchItem.manufacturer.length > 0 && this.searchItem.manufacturer !== "All Manufacturers") {
        this.searchResults = results.data.filter(x => x.manufacturerName === this.searchItem.manufacturer && x.fittingUnitsName.indexOf(this.fittingUnitsName));

       //todo: filter by fittingUnitsName Imperial or Metric
      }
      else {
        this.searchResults = results.data.filter(x =>x.fittingUnitsName.indexOf(this.fittingUnitsName));
      }

    });
    this.showSearchResults = true;

  }
}
