import { PickListViewModel } from './../../models/picklist.model';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Fitting, BinPart } from '@hcworkspace/persist';

@Component({
  selector: 'mep-manage-parts',
  templateUrl: './manage-parts.component.html',
  styleUrls: ['./manage-parts.component.scss']
})
export class ManagePartsComponent implements OnInit {
  @Input() selectedPicklist: PickListViewModel;
  @Output() fittingSelectedCustomer: EventEmitter<Fitting> = new EventEmitter();
  @Output() deleteSelectedFitting: EventEmitter<Fitting> = new EventEmitter();
  @Output() addSelectedFitting: EventEmitter<Fitting> = new EventEmitter();

  fittings: Fitting[];
  showButtonsId = null;
  searchVisible: boolean;

  constructor() { }

  ngOnInit() {
    //for debugging
    //const myselectedPicklist = this.selectedPicklist;
    this.fittings = new Array<Fitting>();

    if (this.selectedPicklist) {
      if (this.selectedPicklist.parts) {
        this.selectedPicklist.parts.forEach(element => {
          this.fittings.push(element.fittingMetaData);
        });
      }
    }
    const addItem: Fitting = {
      fittingEntryId: '-1',
      fittingIDNumber: '', longDescription: 'Add new item',
      imageBase64: '../assets/images/AddItemPlus.png'
    }
    this.fittings.unshift(addItem);
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons() {
    this.showButtonsId = null;
  }

  deleteItem(data: Fitting) {
    this.deleteSelectedFitting.emit(data);
  }

  addItem(e) {
    this.searchVisible = true;
  }

  
}
