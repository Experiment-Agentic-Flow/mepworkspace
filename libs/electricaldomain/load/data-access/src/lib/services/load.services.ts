import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { LoadDataAccessConfig } from "../config/load.config";
import { LoadEntity, ViewLoad } from "../+state/load.models";
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { id } from "date-fns/locale";

const LOAD_ENDPOINT = 'load';
const CALC_ENDPOINT = "calculation"
@Injectable({
    providedIn: 'root'
})
export class LoadService {

    constructor(private httpClient: HttpClient, @Inject(LoadDataAccessConfig) private env: LoadDataAccessConfig) { }

    getLoadOptions(projectId: string, loadId: string): Observable<LoadEntity> {
        console.log('%cGetLoadOptions URL:', 'background: black; color: Orange');
        var url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/${projectId}/${loadId}`;
        console.log(url);
        return this.httpClient.get<LoadEntity>(url);
    }

    getLoadOptionsWithCurrentState(projectId: string, loadId: string, currentState: ViewLoad): Observable<LoadEntity> {
        console.log('%cGetLoadOptionsWithCurrentState URL:', 'background: black; color: Orange');
        var url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/${projectId}/${id}`;
        console.log(url);
        return this.httpClient.post<LoadEntity>(url, currentState);
    }

    applyLoadChanges(projectId: string, loadId: string, proposedState: ViewLoad): Observable<ApplyResponse> {
        console.log('%cApplyLoadChanges URL:', 'background: black; color: Orange');
        var url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/apply/${projectId}/${id}`;
        console.log(url);
        return this.httpClient.post<ApplyResponse>(url, proposedState);
    }

    updateLoad(projectId: string, loadId: string, proposedState: ViewLoad): Observable<ApplyResponse> {
        console.log('%cUpdateLoad URL:', 'background: black; color: Orange');
        console.log(`${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/apply/${projectId}/${loadId}`);
        return this.httpClient.post<ApplyResponse>(`${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/apply/${projectId}/${loadId}`, proposedState);
    }
}