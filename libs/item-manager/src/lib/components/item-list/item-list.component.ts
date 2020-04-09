import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';

@Component({
  selector: 'mep-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnInit, AfterViewInit {

  constructor( private itemManagerFacade: ItemManagerFacade) {
   
   }
  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.ItemLists);
  }

  ngOnInit() {
   
  }


}
