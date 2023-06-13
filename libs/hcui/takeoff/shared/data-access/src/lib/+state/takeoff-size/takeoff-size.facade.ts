import { Injectable } from '@angular/core';
import { TakeoffSize } from '@hcworkspace/hcui/takeoff/shared/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffSizeActions from './takeoff-size.actions';
import * as TakeoffSizeQuery from './takeoff-size.selectors';

@Injectable({ providedIn: 'root' })
export class TakeoffSizeFacade {
  readonly takeoffSize$: Observable<TakeoffSize>;

  constructor(private store: Store<TakeoffSize>) {
    this.takeoffSize$ = this.store.select(TakeoffSizeQuery.getTakeoffSize);
  }

  firstSizeUpdated(size: string) {
    this.store.dispatch(TakeoffSizeActions.takeoffFirstSizeUpdated({ size }));
  }

  secondSizeUpdated(size: string) {
    this.store.dispatch(TakeoffSizeActions.takeoffSecondSizeUpdated({ size }));
  }

  thirdSizeUpdated(size: string) {
    this.store.dispatch(TakeoffSizeActions.takeoffThirdSizeUpdated({ size }));
  }
}
