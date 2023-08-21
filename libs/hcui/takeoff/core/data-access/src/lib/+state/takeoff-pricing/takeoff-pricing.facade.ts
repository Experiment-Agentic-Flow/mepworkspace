import { Injectable } from '@angular/core';
import { TakeoffPricing } from '@hcworkspace/hcui/takeoff/core/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';
import * as TakeoffPricingActions from './takeoff-pricing.actions';

/**
 * Ngrx facade for the TakeoffPricingComponent
 * @remarks For use by the component only
 */
@Injectable()
export class TakeoffPricingFacade {
  readonly takeoffPricing$: Observable<TakeoffPricing>;

  constructor(private store: Store<any>) {
    this.takeoffPricing$ = this.store.select(TakeoffPricingQuery.getTakeoffPricing);
  }

  priceUpdated(price: number) {
    this.store.dispatch(TakeoffPricingActions.priceUpdated({ price }));
  }

  priceCleared() {
    this.store.dispatch(TakeoffPricingActions.priceCleared());
  }

  priceQuantityUpdated(priceQuantity: number) {
    this.store.dispatch(TakeoffPricingActions.priceQuantityUpdated({ priceQuantity }));
  }

  priceQuantityCleared() {
    this.store.dispatch(TakeoffPricingActions.priceQuantityCleared());
  }
}
