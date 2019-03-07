import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService, SearchResultsViewModel, ManufacturerViewModel, SystemViewModel, PickListViewModel, ItemService, System } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { AddPartModel } from '../../model/addPart.model';
import { ToastService } from '@hcworkspace/toast';
import { DomSanitizer } from '@angular/platform-browser';
import { FittingDataFilter } from '@hcworkspace/persist';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  @Input() selectedPicklist: PickListViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() BDPartUniqueEmit: EventEmitter<{ fittingEntryIdVal: string, selectedPicklistId: string }> = new EventEmitter();
  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild(DxFormComponent) searchForm: DxFormComponent;
  searchItem = { searchTerm: '', manufacturer: '' };
  showSearchResults = false;
  createItemText: string;

  searchResults: SearchResultsViewModel[];//todo make this observable and add busy indicator when loading, the grid portion of the html may have to be it's own component to leverage busy indicator
  currentKey = -1;
  fittingEntryId: string;
  base64Image: string;
  textMatchScore: number;
  searchTerm$: Observable<string>;
  fittingUnitsName: string;
  partUniqueModel = { fittingEntryIdVal: '', selectedPicklistId: '' };
  resultPartUnique: boolean;
  @ViewChild(DxFormComponent) searchBDForm: DxFormComponent;

  constructor(private ticksheetService: TicksheetService, private picklistService: ItemService,
    private toastService: ToastService, public sanitizer: DomSanitizer) { }

  ngOnInit() {
    this.resultPartUnique = true;//assume innocent til proven guilty

    if (this.system.uom) {
      this.fittingUnitsName = this.system.uom.indexOf("Imperial") === 0 ? "Imperial" : "Metric";
    }
    //for debugging
    //const manufacturersList = this.manufacturers;

    const allManufacturers: ManufacturerViewModel = {
      manufacturerID: -1,
      manufacturerName: 'All Manufacturers'
    }
    this.manufacturers.unshift(allManufacturers);
    this.initSystemUpdate();
  }

  //need to know the selectedpicklistid even when it's new and we don't have the id yet back from mongo
  initSystemUpdate() {
    this.picklistService.onPicklistToUpdate.subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = picklist;
      }
    });
  }

  onCancel() {
    this.searchBDForm.instance.resetValues(); //clear form for next time around
    this.cancelNewItem.emit();
  }

  onSelectItem() {
    //ensure that the item hasn't already been added to disallow duplicate items in a picklist

    const picklistSelected = this.allpicklists.find(x => x.name === this.selectedPicklist.name);//by name because when adding a new picklist, the id isn't here yet
    const addPartModel: AddPartModel = {
      systemid: this.system.id, picklistid: picklistSelected.id, fittingentryid: this.fittingEntryId,
      base64Image: this.base64Image, textMatchScore: this.textMatchScore
    }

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

    this.fittingEntryId = event.data.fittingEntryID;
    this.base64Image = event.data.base64Image;
    this.textMatchScore = event.data.textMatchScore;
    this.btnSelectItem.disabled = false;

    //here is where we can warn that it's a duplicate
    this.partUniqueModel = { fittingEntryIdVal: this.fittingEntryId, selectedPicklistId: this.selectedPicklist.id };
    this.BDPartUniqueEmit.emit(this.partUniqueModel);

    this.picklistService.onPartUnique.subscribe(part => {
      this.resultPartUnique = part;
    });
    if (!this.resultPartUnique) {
      this.toastService.warning("Item already exists in catalog.")
      return;
    }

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


  onSearch() {

    const catalogBody: FittingDataFilter = {
      searchWords: this.searchItem.searchTerm,
      unitsName: this.system.uom.indexOf("Imperial") === 0 ? "Imperial" : "Metric",
      startRecordIndex: 0,
      recordCount: 10
    }

    this.ticksheetService.searchBuildingData(catalogBody).subscribe(results => {
      results.forEach(x => {
        x.base64Image = 'data:image/png;base64,' + x.base64Image;
      });
      if (this.searchItem.manufacturer.length > 0 && this.searchItem.manufacturer !== "All Manufacturers") {
        this.searchResults = results.filter(x => x.manufacturerName === this.searchItem.manufacturer && x.fittingUnitsName.indexOf(this.fittingUnitsName));

        //todo: filter by fittingUnitsName Imperial or Metric
      }
      else {
        this.searchResults = results.filter(x => x.fittingUnitsName.indexOf(this.fittingUnitsName));
      }

    });
    this.showSearchResults = true;

  }
}
