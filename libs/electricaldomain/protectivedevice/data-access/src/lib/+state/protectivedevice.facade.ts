import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { GetCombinationRequest, GetDeviceRequest, GetFilteredRequest } from './protectivedevice.models';
import * as ProtectivedeviceSelectors from './protectivedevice.selectors';

@Injectable()
export class ProtectivedeviceFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(ProtectivedeviceSelectors.loaded));
  getFilteredResponse$ = this.store.pipe(select(ProtectivedeviceSelectors.getFilteredResponse));
  getCombinationResponse$ = this.store.pipe(select(ProtectivedeviceSelectors.getCombinationResponse));
  getDeviceResponse$ = this.store.pipe(select(ProtectivedeviceSelectors.getDeviceResponse));

  getFiltered(getFilteredRequest: GetFilteredRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getFiltered({ getFilteredRequest }));
  }

  getCombination(getCombinationRequest: GetCombinationRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCombination({ getCombinationRequest }));
  }

  getDevice(getDeviceRequest: GetDeviceRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getDevice({ getDeviceRequest }));
  }
}
