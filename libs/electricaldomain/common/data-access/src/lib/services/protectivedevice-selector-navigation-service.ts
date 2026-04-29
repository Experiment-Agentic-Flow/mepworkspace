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
  getBulkCombinationOptionsHasBeenCalled: boolean;

  deviceUseCase: DeviceUseCase | null;

  ownerId: string | null | undefined;
  locationId: string | null | undefined;
  isConnectedUpstream: boolean | undefined;

  bulkEditTargetRows: { ownerId: string, locationId: string }[];
  // Store the selected keys in the navigation service to persist selection across reloads(e.g: BULK EDIT UI PD -> PD SELECTOR -> BULK EDIT UI PD)
  bulkEditSelectedKeys: string[];

  constructor() {
    this.deviceCallerPath = "";
    this.deviceType = CircuitProtectionDeviceType.Ocpd;

    this.deviceDataId = { family: "", manufacturer: "", protection: "", type: "" };
    this.isAutoRating = true;
    this.rating = -1;

    this.action = NavigationServiceAction.NoAction;
    this.getBulkCombinationOptionsHasBeenCalled = false;

    this.deviceUseCase = null;
    this.bulkEditTargetRows = [];
    this.bulkEditSelectedKeys = [];
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    let currentState = deviceCombinationEntity?.currentState;
    let ocpdOptions = deviceCombinationEntity?.options?.ocpd;

    if (currentState === undefined ||
      currentState.ocpd === undefined || currentState.rcd === undefined || currentState.afdd === undefined ||
      ocpdOptions === undefined || ocpdOptions === null) {
      return false;
    }

    return true;
  }
}