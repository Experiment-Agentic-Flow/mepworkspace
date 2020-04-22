import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements OnInit, AfterViewInit {

  itemSelected: EventEmitter<any> = new EventEmitter();

  constructor(private itemManagerFacade: ItemManagerFacade) { }

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea({id:'', isItemList: false, type: AreaType.TakeoffLists } );
  }

  ngOnInit() {
  }
}
