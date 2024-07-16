import { Injectable } from '@angular/core';
import { CircuitProtectionDeviceType, DeviceDataId, DeviceUseCase, NavigationServiceAction, ProtectiveDevice } from '../common.models';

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
}