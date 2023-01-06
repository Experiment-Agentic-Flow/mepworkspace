import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from 'libs/hcui/takeoff/shared/model/src';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class SharedTakeoffFacade {
  // Published Data Streams
  readonly activeTakeoff$: Observable<ActiveTakeoff>;

  // Shared Events
  takeoffStarted(
    catalog: Catalog,
    description: string,
    itemId: string,
    itemType: string,
    manufacturer: string,
    measureType: ItemMeasureType
  ) {
    this.store.dispatch(
      TakeoffActions.startTakeoff({ catalog, description, itemId, itemType, manufacturer, measureType })
    );
  }

  constructor(private store: Store<any>) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff).pipe(filter((takeoff) => !!takeoff));
  }
}
