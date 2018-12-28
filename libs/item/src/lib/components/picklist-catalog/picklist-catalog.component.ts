import { FittingView, Part, Fitting, FittingCatalog, BinPart } from '@hcworkspace/persist';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-picklist-catalog',
  templateUrl: './picklist-catalog.component.html',
  styleUrls: ['./picklist-catalog.component.scss']
})
export class PicklistCatalogComponent implements OnInit {
  @Input() fittings: FittingView[];
  @Output() tabSelected: EventEmitter<number> = new EventEmitter();
  @Output() fittingSelectedCustomer: EventEmitter<BinPart> = new EventEmitter();
  @Output() deleteSelectedFitting: EventEmitter<BinPart> = new EventEmitter();

  showButtonsId = null;
  constructor() { }

  ngOnInit() {
  }

  titleClicked(e) {
    this.tabSelected.emit(e.itemIndex);
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  deleteItem(data: BinPart) {
    this.deleteSelectedFitting.emit(data);
  }

  hideButtons() {
    this.showButtonsId = null;
  }

  itemSelected(data: BinPart) {
    this.fittingSelectedCustomer.emit(data);

  }
}
