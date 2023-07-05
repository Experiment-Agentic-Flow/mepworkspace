import { Injectable } from "@angular/core";
import { TakeoffPricing } from "@hcworkspace/hcui/takeoff/shared/model";
import { Actions } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import * as TakeoffPricingQuery from './takeoff-pricing.selectors';
import * as TakeoffPricingActions from './takeoff-pricing.actions';

/**
 * Ngrx facade for the TakeoffPricingComponent 
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class TakeoffPricingFacade {
  readonly takeoffPricing$: Observable<TakeoffPricing>;

  constructor(private actions$: Actions, private store: Store<any>) {
    this.takeoffPricing$ = this.store.select(TakeoffPricingQuery.getTakeoffPricing);
  }

  updatePrice(price: number) {
    if(price){
      this.store.dispatch(TakeoffPricingActions.takeoffPriceUpdated({ price }));
    }else{
      this.store.dispatch(TakeoffPricingActions.takeoffPriceCleared());
    }
  }

  updatePriceQuantity(priceQuantity: number) {
    if(priceQuantity){
      this.store.dispatch(TakeoffPricingActions.takeoffPriceQuantityUpdated({ priceQuantity }));
    }else{
      this.store.dispatch(TakeoffPricingActions.takeoffPriceQuantityCleared());
    }
  }
}