import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';

@Component({
  selector: 'mep-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnInit, AfterViewInit, ItemManagerChildComponent {

  itemSelected: EventEmitter<any>;

  constructor(
    private itemManagerFacade: ItemManagerFacade) { }

  editItem(): void {
    throw new Error("Method not implemented.");
  }
  addItem(itemType: any): void {
    throw new Error("Method not implemented.");
  }
  deleteItem(): void {
    throw new Error("Method not implemented.");
  }
 
  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.ItemLists);
  }

  ngOnInit() {
  }
}
