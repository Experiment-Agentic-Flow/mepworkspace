import { Injectable, inject } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { CircuitProtectionDeviceType, NavigationServiceAction, Ocpd, ProtectiveDevice, Regulation } from '../../../../../common/data-access/src/lib/common.models';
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
  ocpd$ = this.store.pipe(select(ProtectivedeviceSelectors.ocpd));
  rcd$ = this.store.pipe(select(ProtectivedeviceSelectors.rcd));

  getFiltered(getFilteredRequest: GetFilteredRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getFiltered({ getFilteredRequest }));
  }

  getCombination(getCombinationRequest: GetCombinationRequest): void {
    this.store.dispatch(ProtectivedeviceActions.getCombination({ getCombinationRequest }));
  }

  getDevice(getDeviceRequest: GetDeviceRequest, deviceType: CircuitProtectionDeviceType, isAutoRating: boolean, rating: number): void {
    this.store.dispatch(ProtectivedeviceActions.getDevice({ getDeviceRequest, deviceType, isAutoRating, rating }));
  }

  handleNavigationAction(projectId: string, ownerId: string, locationId: string): void {
    switch (this.navigationService.action) {
      case NavigationServiceAction.Cancel:
        return;
      case NavigationServiceAction.Select:
        const getDeviceRequest = {
          regulation: Regulation.UkAmendment2,
          id: this.navigationService.deviceDataId!
        };
        this.getDevice(getDeviceRequest, this.navigationService.deviceType!, this.navigationService.isAutoRating!, this.navigationService.rating!);
        break;
      default:
        const getCombinationRequest = {
          regulation: Regulation.UkAmendment2,
          projectId,
          ownerId,
          locationId,
        };
        this.getCombination(getCombinationRequest);
        this.navigationService.action = NavigationServiceAction.Cancel;
        break;
    }
  }

  showPdc(ocpd: Ocpd | null | undefined, rcd: ProtectiveDevice | undefined): boolean {
    if (ocpd !== undefined && ocpd !== null &&
      ocpd.isMandatory !== undefined && ocpd.protectiveDevice !== undefined &&
      rcd !== undefined) {
      if (this.navigationService.action === NavigationServiceAction.Select) {
        if (this.navigationService.selectionDetailsRetrieved) {
          this.navigationService.action = NavigationServiceAction.Cancel;
        }
        return this.navigationService.selectionDetailsRetrieved;
      }
      return true;
    }
    return false;
  }
}