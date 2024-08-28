import { Injectable } from '@angular/core';
import { CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceDataId, DeviceUseCase, NavigationServiceAction, ProtectiveDevice } from '../common.models';

@Injectable({
  providedIn: 'root',
})
export class ProtectivedeviceSelectorNavigationService {
  deviceCallerPath: string;
  deviceType: CircuitProtectionDeviceType;
  selectedDevice: ProtectiveDevice | null | undefined;

  deviceDataId: DeviceDataId;
  isAutoRating: boolean;
  rating: number;

  action: NavigationServiceAction;
  updateCombinationOptionsIsSuccessful: boolean;

  deviceUseCase: DeviceUseCase | null;

  ownerId: string | null | undefined;
  locationId: string | null | undefined;
  isConnectedUpstream: boolean | undefined;

  constructor() {
    this.deviceCallerPath = "";
    this.deviceType = CircuitProtectionDeviceType.Ocpd;

    this.deviceDataId = { family: "", manufacturer: "", protection: "", type: "" };
    this.isAutoRating = true;
    this.rating = -1;

    this.action = NavigationServiceAction.NoAction;
    this.updateCombinationOptionsIsSuccessful = false;

    this.deviceUseCase = null;
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    let currentState = deviceCombinationEntity?.currentState;
    let ocpdOptions = deviceCombinationEntity?.options?.ocpd;

    if (currentState === undefined ||
      currentState.ocpd === undefined || currentState.rcd === undefined || currentState.afdd === undefined ||
      ocpdOptions === undefined || ocpdOptions === null) {
      return false;
    }

    if (this.action === NavigationServiceAction.Select || this.action === NavigationServiceAction.Add) {
      if (this.updateCombinationOptionsIsSuccessful) {
        this.action = NavigationServiceAction.Cancel;
      }
      return this.updateCombinationOptionsIsSuccessful;
    }
    return true;
  }
}