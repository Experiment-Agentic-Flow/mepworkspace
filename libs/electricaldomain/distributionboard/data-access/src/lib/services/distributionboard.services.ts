import { Inject, Injectable } from "@angular/core";
import { DbDataAccessConfig } from "../config/db.config";
import { DistributionBoardEntity, ViewDistributionBoard } from "../+state/distributionboard.models";
import { Observable } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { ApplyResponse } from "libs/electricaldomain/common/data-access/src/lib/common.models";

const DB_ENDPOINT = 'distributionboard';
@Injectable({
    providedIn: 'root'
})
export class DistributionBoardService {

    constructor(private httpClient: HttpClient, @Inject(DbDataAccessConfig) private env: DbDataAccessConfig) {  }

    getDbOptions(projectId: string, dbId: string): Observable<DistributionBoardEntity> {
        console.log('%cGetDBOptions URL:', 'background: black; color: Orange');
        var url = `${this.env.distributionBoardLogic_URI}/${DB_ENDPOINT}/${projectId}/${dbId}`;
        console.log(url);
        return this.httpClient.get<DistributionBoardEntity>(url);
    }
    
    getDbOptionsWithCurrentState(projectId: string, dbId: string, currentState: ViewDistributionBoard): Observable<DistributionBoardEntity> {
        console.log('%cGetDBOptionsWithCurrentState URL:', 'background: black; color: Orange');
        var url = `${this.env.distributionBoardLogic_URI}/${DB_ENDPOINT}/${projectId}/${dbId}`;
        console.log(url);
        return this.httpClient.post<DistributionBoardEntity>(url, currentState);
    }
    
    applyDbChanges(projectId: string, dbId: string, proposedState: ViewDistributionBoard): Observable<ApplyResponse> {
        console.log('%cApplyDBChanges URL:', 'background: black; color: Orange');
        var url = `${this.env.distributionBoardLogic_URI}/${DB_ENDPOINT}/apply/${projectId}/${dbId}`;
        console.log(url);
        return this.httpClient.post<ApplyResponse>(url, proposedState);
    }

}