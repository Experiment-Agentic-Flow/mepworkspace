import { Injectable } from '@angular/core';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import { QuantityTakeoffManagerFacade } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.facade';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffApiService implements QuantityTakeoffApi {
  objects3DIdentifiers$ = this.quantityTakeoffManagerFacade.objects3DIdentifiers$;

  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {}
}
