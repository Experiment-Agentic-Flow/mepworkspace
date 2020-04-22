import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemManagerListComponent implements OnInit, AfterViewInit, ItemManagerChildComponent {

  itemSelected: EventEmitter<any> = new EventEmitter();

  constructor(
    private itemManagerFacade: ItemManagerFacade) { 
      itemManagerFacade.setSelectedArea(ActiveArea.ItemLists);
    }

  editItem() {
    throw new Error("Method not implemented.");
  }
  addItem(itemType: any) {
    throw new Error("Method not implemented.");
  }
  deleteItem() {
    throw new Error("Method not implemented.");
  }
 
  ngAfterViewInit() {    
  }

  ngOnInit() {
  }
}
