import { Injectable } from '@angular/core';
import { CircuitProtectionDeviceType, DeviceDataId, NavigationServiceAction } from '../common.models';
import { DeviceUseCase } from '@hcworkspace/electricaldomain/protectivedevice/data-access';

@Injectable({
  providedIn: 'root',
})
export class ProtectivedeviceSelectorNavigationService {
  deviceCallerPath: string;
  deviceType: CircuitProtectionDeviceType | undefined;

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