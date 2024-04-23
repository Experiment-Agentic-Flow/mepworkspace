import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { GetFilteredRequest, GetFilteredResponse } from "../+state/protectivedevice.models";
import { ProtectivedeviceDataAccessConfig } from "../config/protectivedevice.config";

const DEVICES_ENDPOINT = 'Devices';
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
}