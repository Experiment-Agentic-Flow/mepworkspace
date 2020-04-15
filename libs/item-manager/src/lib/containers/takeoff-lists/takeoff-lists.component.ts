import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { Observable } from 'rxjs';
import { TakeoffList } from '../../models/takeoff-list.model';

@Component({
  selector: 'hcworkspace-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements OnInit, AfterViewInit {
  takeoffLists$: Observable<TakeoffList[]>;
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedTakeOffListId$: Observable<string>;

  constructor(private itemManagerFacade: ItemManagerFacade) {
    this.takeoffLists$ = this.itemManagerFacade.takeoffLists$;
    this.selectedTakeOffListId$ = this.itemManagerFacade.selectedTakeOffListId$;
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.TakeoffLists);
  }

  ngOnInit() {
    this.itemManagerFacade.loadTakeoffLists();
  }

  selectTakeOffList(takeOffListId: string){
    this.itemManagerFacade.setSelectedItem(takeOffListId);
  }

}
