import { FittingView, Part, FittingDetail } from '@hcworkspace/persist';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-picklist-catalog',
  templateUrl: './picklist-catalog.component.html',
  styleUrls: ['./picklist-catalog.component.scss']
})
export class PicklistCatalogComponent implements OnInit {
  @Input() fittings: FittingView[];
  @Output() tabSelected: EventEmitter<number> = new EventEmitter();
  @Output() fittingSelectedCustomer: EventEmitter<FittingDetail> = new EventEmitter();
  @Output() removeItemFromCatalog: EventEmitter<any> = new EventEmitter();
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
    this.fittingSelectedCustomer.emit(data.fittingMetaData);
    this.removeItemFromCatalog.emit();
  }

  hideButtons(){
    this.showButtonsId = null;
  }

  itemSelected(data:Part) {
    this.fittingSelectedCustomer.emit(data.fittingDetail);
  }
}
