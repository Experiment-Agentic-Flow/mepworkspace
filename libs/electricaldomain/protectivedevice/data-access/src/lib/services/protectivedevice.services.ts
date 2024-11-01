import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from "@angular/core";
import { ApplyResponse, DeviceCombination, DeviceCombinationEntity, DeviceCombinationEntityByLocationId } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from "rxjs";
import { DeviceData, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from "../+state/protectivedevice.models";
import { ProtectivedeviceDataAccessConfig } from "../config/protectivedevice.config";

const DEVICES_ENDPOINT = 'Devices';
const DEVICECOMBINATION_ENDPOINT = 'DeviceCombination';
@Injectable({
    providedIn: 'root'
})
export class ProtectivedeviceService {

    constructor(private httpClient: HttpClient, @Inject(ProtectivedeviceDataAccessConfig) private env: ProtectivedeviceDataAccessConfig) { }

    getFiltered(getFilteredRequest: GetFilteredRequest): Observable<GetFilteredResponse> {
        console.log('%cGetFiltered URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICES_ENDPOINT}/filtered`;
        console.log(url);
        return this.httpClient.post<GetFilteredResponse>(url, getFilteredRequest);
    }

    getCombinationOptions(projectId: string, ownerId: string, locationId: string): Observable<DeviceCombinationEntity> {
        console.log('%cGetCombinationOptions URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/${projectId}/${ownerId}/${locationId}`;
        console.log(url);
        return this.httpClient.get<DeviceCombinationEntity>(url);
    }

    getCombinationOptionsWithCurrentState(projectId: string, ownerId: string, locationId: string, currentState: DeviceCombination)
        : Observable<DeviceCombinationEntity> {
        console.log('%cGetCombinationOptionsWithCurrentState URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/${projectId}/${ownerId}/${locationId}`;
        console.log(url);
        return this.httpClient.post<DeviceCombinationEntity>(url, currentState);
    }

    applyCombinationChanges(projectId: string, ownerId: string, locationId: string, proposedState: DeviceCombination)
        : Observable<ApplyResponse> {
        console.log('%cApplyCombinationChanges URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/apply/${projectId}/${ownerId}/${locationId}`;
        console.log(url);
        return this.httpClient.post<ApplyResponse>(url, proposedState);
    }

    getDevice(getDeviceRequest: GetDeviceRequest): Observable<DeviceData> {
        console.log('%cGetDevice URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICES_ENDPOINT}/device`;
        console.log(url);
        return this.httpClient.post<DeviceData>(url, getDeviceRequest);
    }

    getCombinationOptionsForConductor(projectId: string, conductorId: string): Observable<DeviceCombinationEntity> {
        console.log('%cGetCombinationOptionsForConductor URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/${projectId}/${conductorId}`;
        console.log(url);
        return this.httpClient.get<DeviceCombinationEntity>(url);
    }

    getBulkCombinationOptions(projectId: string, ownerId: string): Observable<DeviceCombinationEntityByLocationId> {
        console.log('%cGetBulkCombinationOptions URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/get-bulk-options/${projectId}/${ownerId}`;
        console.log(url);
        return this.httpClient.get<DeviceCombinationEntityByLocationId>(url);
    }
}