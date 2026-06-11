import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { PickList, PickListName } from '@hcworkspace/fabui/shared/picklist/models';
import * as PickListActions from './picklist.actions';
import { picklistQuery } from './picklist.selectors';

@Injectable({ providedIn: 'root' })
export class PickListFacade {
  public readonly picklist$: Observable<PickList[]>;
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<any>;

  private readonly store = inject(Store);

  constructor() {
    this.picklist$ = this.store.pipe(select(picklistQuery.getPickList));
    this.loading$ = this.store.pipe(select(picklistQuery.getLoading));
    this.error$ = this.store.pipe(select(picklistQuery.getError));
  }

  public getPickList(list: PickListName[]): void {
    this.store.dispatch(PickListActions.getPickList({ list }));
  }

}
