import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';
import {
  CircuitProtectionDeviceType,
  DeviceDataId,
  NavigationServiceAction,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { GetDeviceRequest, GetFilteredRequest } from './protectivedevice.models';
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
  deviceCombinationEntity$ = this.store.pipe(select(ProtectivedeviceSelectors.deviceCombinationEntity));
  deviceCombination$ = this.store.pipe(select(ProtectivedeviceSelectors.deviceCombination));
  getBulkCombinationOptionsResponse$ = this.store.pipe(
    select(ProtectivedeviceSelectors.getBulkCombinationOptionsResponse)
  );

  inputEnabledSignal = this.store.selectSignal(ProtectivedeviceSelectors.selectIsInputEnabled);
  isApplyingSignal = this.store.selectSignal(ProtectivedeviceSelectors.selectIsApplying);
  isApplyEnabledSignal = this.store.selectSignal(ProtectivedeviceSelectors.selectIsApplyEnabled);

  getFiltered(getFilteredRequest: GetFilteredRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getFiltered({ getFilteredRequest }));
  }

  getCombinationOptions(projectId: string, ownerId: string, locationId: string): void {
    this.store.dispatch(ProtectivedeviceActions.getCombinationOptions({ projectId, ownerId, locationId }));
    this.navigationService.action = NavigationServiceAction.Cancel;
  }

  applyCombinationChanges(projectId: string, ownerId: string, locationId: string, triggeredFrom?: string): void {
    this.store.dispatch(
      ProtectivedeviceActions.applyCombinationChanges({ projectId, ownerId, locationId, triggeredFrom })
    );
  }

  changeDevice(
    projectId: string,
    ownerId: string,
    locationId: string,
    deviceDataId: DeviceDataId,
    deviceType: CircuitProtectionDeviceType,
    isAutoRating: boolean,
    rating: number
  ): void {
    this.store.dispatch(
      ProtectivedeviceActions.changeDevice({
        projectId,
        ownerId,
        locationId,
        deviceDataId,
        deviceType,
        isAutoRating,
        rating,
      })
    );
    this.navigationService.action = NavigationServiceAction.Cancel;
  }

  addDevice(projectId: string, ownerId: string, locationId: string, deviceType: CircuitProtectionDeviceType): void {
    this.navigationService.action = NavigationServiceAction.Add;
    this.store.dispatch(ProtectivedeviceActions.addDevice({ projectId, ownerId, locationId, deviceType }));
  }

  removeDevice(projectId: string, ownerId: string, locationId: string, deviceType: CircuitProtectionDeviceType): void {
    this.navigationService.action = NavigationServiceAction.Remove;
    this.store.dispatch(ProtectivedeviceActions.removeDevice({ projectId, ownerId, locationId, deviceType }));
  }

  getCurrentlySelectedDevice(getDeviceRequest: GetDeviceRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCurrentlySelectedDevice({ getDeviceRequest }));
  }

  getCombinationOptionsForConductor(projectId: string, cableId: string): void {
    this.store.dispatch(ProtectivedeviceActions.getCombinationOptionsForConductor({ projectId, conductorId: cableId }));
    this.navigationService.action = NavigationServiceAction.Cancel;
  }

  getBulkCombinationOptions(
    projectId: string,
    ownerId: string,
    navigationAction: NavigationServiceAction = NavigationServiceAction.Cancel
  ): void {
    this.store.dispatch(ProtectivedeviceActions.getBulkCombinationOptions({ projectId, ownerId }));
    this.navigationService.action = navigationAction;
    this.navigationService.getBulkCombinationOptionsHasBeenCalled = true;
  }

  handleNavigationAction(projectId: string, ownerId: string, locationId: string): void {
    switch (this.navigationService.action) {
      case NavigationServiceAction.Cancel:
      case NavigationServiceAction.Add:
      case NavigationServiceAction.Remove:
        return;
      case NavigationServiceAction.Select:
        this.changeDevice(
          projectId,
          ownerId,
          locationId,
          this.navigationService.deviceDataId,
          this.navigationService.deviceType,
          this.navigationService.isAutoRating,
          this.navigationService.rating
        );
        break;
      case NavigationServiceAction.Reload:
      default:
        this.getCombinationOptions(projectId, ownerId, locationId);
        break;
    }
  }

  updateIsExemptFromEarthFaultSelectivityChecks(
    isExemptFromEarthFaultSelectivityChecks: boolean,
    deviceType: CircuitProtectionDeviceType
  ): void {
    this.store.dispatch(
      ProtectivedeviceActions.setIsExemptFromEarthFaultSelectivityChecks({
        isExemptFromEarthFaultSelectivityChecks,
        deviceType,
      })
    );
  }
}
