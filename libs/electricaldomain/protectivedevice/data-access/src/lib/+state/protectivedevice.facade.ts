import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { GetCombinationRequest, GetDeviceRequest, GetFilteredRequest } from './protectivedevice.models';
import * as ProtectivedeviceSelectors from './protectivedevice.selectors';
import { CircuitProtectionDeviceType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Injectable()
export class ProtectivedeviceFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(ProtectivedeviceSelectors.loaded));
  getFilteredResponse$ = this.store.pipe(select(ProtectivedeviceSelectors.getFilteredResponse));
  getCurrentlySelectedDevice$ = this.store.pipe(select(ProtectivedeviceSelectors.getCurrentlySelectedDeviceResponse));
  ocpd$ = this.store.pipe(select(ProtectivedeviceSelectors.ocpd));
  rcd$ = this.store.pipe(select(ProtectivedeviceSelectors.rcd));

  getFiltered(getFilteredRequest: GetFilteredRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getFiltered({ getFilteredRequest }));
  }

  getCombination(getCombinationRequest: GetCombinationRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCombination({ getCombinationRequest }));
  }

  getDevice(getDeviceRequest: GetDeviceRequest, deviceType: CircuitProtectionDeviceType, isAutoRating: boolean, rating: number): void {
    this.store.dispatch(ProtectivedeviceActions.getDevice({ getDeviceRequest, deviceType, isAutoRating, rating}));
  }

  getCurrentlySelectedDevice(getDeviceRequest: GetDeviceRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCurrentlySelectedDevice({ getDeviceRequest }));
  }
}
