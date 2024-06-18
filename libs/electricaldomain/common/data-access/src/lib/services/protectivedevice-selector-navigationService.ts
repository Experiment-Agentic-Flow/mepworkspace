import { Injectable } from '@angular/core';
import { DeviceDataId } from '../common.models';

@Injectable({
  providedIn: 'root',
})
export class ProtectivedeviceSelectorNavigationService {
  deviceCallerPath: string;
  idPrefix: string;

  deviceDataId: DeviceDataId | undefined;
  isAutoRating: boolean | undefined;
  rating: number | undefined;

  cancelWasChosen: boolean;
  selectWasChosen: boolean;
  selectionDetailsRetrieved: boolean;

  constructor() {
    this.deviceCallerPath = "";
    this.idPrefix = "";
    this.cancelWasChosen = false;
    this.selectWasChosen = false;
    this.selectionDetailsRetrieved = false;
  }

  selectionWasMadeForOcpd(): boolean {
    return this.selectWasChosen && this.idPrefix.toLowerCase() === "ocpd";
  }
}