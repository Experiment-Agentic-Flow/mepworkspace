import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ItemManagerFacade } from '../../../+state/item-manager/item-manager.facade';
import { TakeoffList } from '../../../models/takeoff-list.model';
import { tap, map } from 'rxjs/operators';

@Component({
  selector: 'mep-takeoff-list-content',
  templateUrl: './takeoff-lists-content.component.html',
  styleUrls: ['./takeoff-lists-content.component.scss']
})
export class TakeoffContentComponent implements OnInit {
  takeoffLists$: Observable<TakeoffList[]>;
  
  constructor(private itemManagerFacade: ItemManagerFacade) { 
    this.takeoffLists$ = this.itemManagerFacade.takeoffLists$;
  }

  ngOnInit() {
    this.itemManagerFacade.loadTakeoffLists();
  }
}
