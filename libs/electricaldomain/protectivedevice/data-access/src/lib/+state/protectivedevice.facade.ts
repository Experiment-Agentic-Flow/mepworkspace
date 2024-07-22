import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { CircuitProtectionDeviceType, NavigationServiceAction, Ocpd, ProjectSettingsRegulation, ProtectiveDevice, Regulation } from '../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { GetCombinationRequest, GetDeviceRequest, GetFilteredRequest } from './protectivedevice.models';
import * as ProtectivedeviceSelectors from './protectivedevice.selectors';

@Injectable()
export class ProtectivedeviceFacade {
  private readonly store = inject(Store);
  private readonly navigationService = inject(ProtectivedeviceSelectorNavigationService);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(ProtectivedeviceSelectors.loaded));
  getFilteredResponse$ = this.store.pipe(select(ProtectivedeviceSelectors.getFilteredResponse));
  getCurrentlySelectedDevice$ = this.store.pipe(select(ProtectivedeviceSelectors.getCurrentlySelectedDeviceResponse));
  ocpd$ = this.store.pipe(select(ProtectivedeviceSelectors.ocpd));
  rcd$ = this.store.pipe(select(ProtectivedeviceSelectors.rcd));
  afdd$ = this.store.pipe(select(ProtectivedeviceSelectors.afdd));

  getFiltered(getFilteredRequest: GetFilteredRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getFiltered({ getFilteredRequest }));
  }

  getCombination(getCombinationRequest: GetCombinationRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCombination({ getCombinationRequest }));
  }

  getDevice(getDeviceRequest: GetDeviceRequest, deviceType: CircuitProtectionDeviceType, isAutoRating: boolean, rating: number): void {
    this.store.dispatch(ProtectivedeviceActions.getDevice({ getDeviceRequest, deviceType, isAutoRating, rating }));
  }

  getCurrentlySelectedDevice(getDeviceRequest: GetDeviceRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCurrentlySelectedDevice({ getDeviceRequest }));
  }

  handleNavigationAction(projectId: string, ownerId: string, locationId: string): void {
    switch (this.navigationService.action) {
      case NavigationServiceAction.Cancel:
        return;
      case NavigationServiceAction.Select:
        const getDeviceRequest = {
          regulation: ProjectSettingsRegulation,
          id: this.navigationService.deviceDataId!
        };
        this.getDevice(getDeviceRequest, this.navigationService.deviceType!, this.navigationService.isAutoRating!, this.navigationService.rating!);
        break;
      default:
        const getCombinationRequest = {
          regulation: ProjectSettingsRegulation,
          projectId,
          ownerId,
          locationId,
        };
        this.getCombination(getCombinationRequest);
        this.navigationService.action = NavigationServiceAction.Cancel;
        break;
    }
  }
}