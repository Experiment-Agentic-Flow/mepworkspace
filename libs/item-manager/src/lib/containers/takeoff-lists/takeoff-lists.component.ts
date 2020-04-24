import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';
import { Observable } from 'rxjs';
import {ItemManagerChildComponent} from '../../models/item-manager-child-component';
import { TakeoffList } from '../../models/takeoff-list.model';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements OnInit, ItemManagerChildComponent, AfterViewInit {
  takeoffLists$: Observable<TakeoffList[]>;
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedTakeOffListId$: Observable<string>;

  constructor(private itemManagerFacade: ItemManagerFacade) {
    this.takeoffLists$ = this.itemManagerFacade.takeoffLists$;
    this.selectedTakeOffListId$ = this.itemManagerFacade.selectedItemId$;
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea({id:'', isItemList: false, type: AreaType.TakeoffLists } );
  }

  ngOnInit() {
    this.itemManagerFacade.loadTakeoffLists();
  }

  selectTakeOffList(takeOffList: TakeoffList){
    this.itemManagerFacade.setSelectedItem(takeOffList ? takeOffList.id : undefined);
  }

  public addItem(itemType): void {
    //Todo
  }

  public editItem(): void {
    //Todo
  }

  public deleteItem(): void {
    //Todo
  }

  public resetItem(): void {
    //Todo
  }
}
