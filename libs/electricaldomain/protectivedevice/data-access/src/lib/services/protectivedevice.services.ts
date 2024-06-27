import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { DeviceData, GetCombinationRequest, GetCombinationResponse, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from "../+state/protectivedevice.models";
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
        var url = `${this.env.protectivedeviceLogic_URI}/${DEVICES_ENDPOINT}/filtered`;
        console.log(url);
        return this.httpClient.post<GetFilteredResponse>(url, getFilteredRequest);
    }

    getCombination(getCombinationRequest: GetCombinationRequest): Observable<GetCombinationResponse> {
        console.log('%cGetCombination URL:', 'background: black; color: Orange');
        let url = `${this.env.protectivedeviceLogic_URI}/${DEVICECOMBINATION_ENDPOINT}/combination`;
        console.log(url);
        return this.httpClient.post<GetCombinationResponse>(url, getCombinationRequest);
    }

    getDevice(getDeviceRequest: GetDeviceRequest): Observable<DeviceData> {
        console.log('%cGetDevice URL:', 'background: black; color: Orange');
        var url = `${this.env.protectivedeviceLogic_URI}/${DEVICES_ENDPOINT}/device`;
        console.log(url);
        return this.httpClient.post<DeviceData>(url, getDeviceRequest);
    }
}