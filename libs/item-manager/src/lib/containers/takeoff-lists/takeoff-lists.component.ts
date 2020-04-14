import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';

@Component({
  selector: 'hcworkspace-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements OnInit, AfterViewInit {

  itemSelected: EventEmitter<any> = new EventEmitter();

  constructor(private itemManagerFacade: ItemManagerFacade) { }

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.TakeoffLists);
  }

  ngOnInit() {
  }
}
