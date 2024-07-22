import { Injectable } from '@angular/core';
import { CircuitProtectionDeviceType, DeviceDataId, DeviceUseCase, NavigationServiceAction, Ocpd, ProtectiveDevice } from '../common.models';

@Injectable({
  providedIn: 'root',
})
export class ProtectivedeviceSelectorNavigationService {
  deviceCallerPath: string;
  deviceType: CircuitProtectionDeviceType | undefined;
  selectedDevice: ProtectiveDevice | null | undefined;

  deviceDataId: DeviceDataId | undefined;
  isAutoRating: boolean | undefined;
  rating: number | undefined;

  action: NavigationServiceAction;
  selectionDetailsRetrieved: boolean;

  deviceUseCase: DeviceUseCase | null;

  constructor() {
    this.deviceCallerPath = "";
    this.action = NavigationServiceAction.NoAction;
    this.selectionDetailsRetrieved = false;
    this.deviceUseCase = null;
  }

  showPdc(ocpd: Ocpd | null | undefined, rcd: ProtectiveDevice | undefined, afdd: ProtectiveDevice | undefined): boolean {
    if (ocpd !== undefined && ocpd !== null &&
      ocpd.isMandatory !== undefined && ocpd.protectiveDevice !== undefined &&
      rcd !== undefined && afdd !== undefined) {
      if (this.action === NavigationServiceAction.Select) {
        if (this.selectionDetailsRetrieved) {
          this.action = NavigationServiceAction.Cancel;
        }
        return this.selectionDetailsRetrieved;
      }
      return true;
    }
    return false;
  }
}