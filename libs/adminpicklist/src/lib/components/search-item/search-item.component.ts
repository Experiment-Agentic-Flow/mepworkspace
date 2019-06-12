import { Component, OnInit, Input, Output, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService, SearchResultsViewModel, ManufacturerViewModel, SystemViewModel, PickListViewModel, ItemService, System } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { AddPartModel } from '../../model/addPart.model';
import { DomSanitizer } from '@angular/platform-browser';
import { FittingDataFilter } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit, OnDestroy {

  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  @Input() selectedPicklist: PickListViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() BDPartUniqueEmit: EventEmitter<{ fittingEntryIdVal: string, selectedPicklistId: string }> = new EventEmitter();
  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild(DxFormComponent) searchForm: DxFormComponent;
  select = 'Select';
  searchItem = { unitsOriginID: true, searchTerm: null, manufacturerID: null };
  showSearchResults = false;
  createItemText: string;

  searchResults: SearchResultsViewModel[];//todo make this observable and add busy indicator when loading, the grid portion of the html may have to be it's own component to leverage busy indicator
  currentKey = -1;
  fittingEntryId: string;
  base64Image: string;
  textMatchScore: number;
  searchTerm$: Observable<string>;
  partUniqueModel = { fittingEntryIdVal: '', selectedPicklistId: '' };
  resultPartUnique = true;
  alive = true;
  @ViewChild(DxFormComponent) searchBDForm: DxFormComponent;

  constructor(private ticksheetService: TicksheetService, private picklistService: ItemService,
    private logsFacade: LogsFacade, public sanitizer: DomSanitizer) { }

  ngOnInit() {
    this.initSystemUpdate();
  }

  //need to know the selectedpicklistid even when it's new and we don't have the id yet back from mongo
  initSystemUpdate() {
    this.picklistService.onPicklistToUpdate.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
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

    this.fittingEntryId = event.data.fittingEntryID;
    this.base64Image = event.data.base64Image;
    this.textMatchScore = event.data.textMatchScore;
    this.btnSelectItem.disabled = false;

    //here is where we can warn that it's a duplicate
    this.partUniqueModel = { fittingEntryIdVal: this.fittingEntryId, selectedPicklistId: this.selectedPicklist.id };
    this.BDPartUniqueEmit.emit(this.partUniqueModel);

    this.picklistService.onPartUnique.pipe(takeWhile(() => this.alive)).subscribe(part => {
      this.resultPartUnique = part;
    });
    if (!this.resultPartUnique) {
        //have to set to true when complete in case next one is false, we need it to emit as such
        //this.resultPartUnique = true;
        //this.picklistService.partCheckUnique(this.resultPartUnique);
        this.logsFacade.saveLog('Item already exists in catalog.', 'warning');
        return;
    }

  }

  onSearch() {
    //devnote: unitsOriginId 1 --Imperial / 2 --Metric
    const catalogBody: FittingDataFilter = {
      searchWords: this.searchItem.searchTerm,
      startRecordIndex: 0,
      recordCount: 1000,
      unitsOriginID:  this.searchItem.unitsOriginID ? 1: null,
      manufacturerID: this.searchItem.manufacturerID,
      productDisciplineID: 2
    }

    this.ticksheetService.searchBuildingData(catalogBody).pipe(takeWhile(() => this.alive)).subscribe(results => {
      results.forEach(x => {
        x.base64Image = 'data:image/png;base64,' + x.base64Image;
      });
        this.searchResults = results;
    });
    this.showSearchResults = true;
  }

  resetForm(){
    this.searchBDForm.instance.resetValues();
    this.searchItem.unitsOriginID = true;
    this.searchBDForm.instance.option('formData', Object.assign({}, this.searchItem)) 
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
