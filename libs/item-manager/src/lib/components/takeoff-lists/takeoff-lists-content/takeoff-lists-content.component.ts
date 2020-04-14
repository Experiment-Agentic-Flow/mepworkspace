import { Component, OnInit } from '@angular/core';
import { ItemManagerFacade } from '../../../+state/item-manager/item-manager.facade';
import { TakeoffList } from '../../../models/takeoff-list.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-takeoff-list-content',
  templateUrl: './takeoff-lists-content.component.html',
  styleUrls: ['./takeoff-lists-content.component.scss']
})
export class TakeoffListsContentComponent implements OnInit {
  takeoffLists$: Observable<TakeoffList[]>;
  
  constructor(private itemManagerFacade: ItemManagerFacade) { 
    this.takeoffLists$ = this.itemManagerFacade.takeoffLists$;
  }

  ngOnInit() {
    this.itemManagerFacade.loadTakeoffLists();
  }
}
