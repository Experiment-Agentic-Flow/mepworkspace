import { Injectable } from "@angular/core";
import { TakeoffPricing } from "@hcworkspace/hcui/takeoff/shared/model";
import { Actions } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';

// TakeoffPricingFacade is intended to be used by the shared takeoff pricing feature component. It is not intended to be used by
// other takeoff feature components or libraries. 
// For common / shared concerns we have the "SharedTakeoffFacade"
@Injectable({ providedIn: 'any' })
export class TakeoffPricingFacade {
  readonly takeoffPricing$: Observable<TakeoffPricing>;

  constructor(private actions$: Actions, private store: Store<any>) {
    this.takeoffPricing$ = this.store.select(TakeoffPricingQuery.getTakeoffPricing);
  }
}