import { FittingView, Part, Fitting, FittingCatalog } from '@hcworkspace/persist';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-picklist-catalog',
  templateUrl: './picklist-catalog.component.html',
  styleUrls: ['./picklist-catalog.component.scss']
})
export class PicklistCatalogComponent implements OnInit {
  @Input() fittings: FittingView[];
  @Output() tabSelected: EventEmitter<number> = new EventEmitter();
  @Output() fittingSelectedCustomer: EventEmitter<FittingCatalog> = new EventEmitter();

  showButtonsId = null;
  constructor() {  }

  ngOnInit() {
  }

  titleClicked(e) {
    this.tabSelected.emit(e.itemIndex);
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  deleteItem(data) {

    const fittingCatalog: FittingCatalog  = { fittingEntryId: data.fittingMetaData.fittingEntryId,
      fittingIDNumber: data.fittingMetaData.fittingIDNumber,
      longDescription:  data.fittingMetaData.longDescription,
      imageBase64: data.fittingMetaData.imageBase64,
      addToCatalog: false,
      removeFromCatalog:  true };

      this.fittingSelectedCustomer.emit(fittingCatalog);
  }

  hideButtons(){
    this.showButtonsId = null;
  }

  itemSelected(data) {

    const fittingCatalog: FittingCatalog  = { 
      fittingEntryId: data.fittingMetaData.fittingEntryId,
      fittingIDNumber: data.fittingMetaData.fittingIDNumber,
      longDescription:  data.fittingMetaData.longDescription,
      imageBase64: data.fittingMetaData.imageBase64,
      addToCatalog: false,
      removeFromCatalog:  false};

      this.fittingSelectedCustomer.emit(fittingCatalog);
    
  }
}
