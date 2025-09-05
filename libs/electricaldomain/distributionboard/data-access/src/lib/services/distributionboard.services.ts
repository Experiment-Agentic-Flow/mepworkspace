import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { ApplyResponse } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { Observable } from "rxjs";
import { DistributionBoardEntity, ViewDistributionBoard } from "../+state/distributionboard.models";
import { DbDataAccessConfig } from "../config/db.config";

const DB_ENDPOINT = 'distributionboard';
@Injectable({
    providedIn: 'root'
})
export class DistributionBoardService {

    constructor(private httpClient: HttpClient, @Inject(DbDataAccessConfig) private env: DbDataAccessConfig, private translocoService: TranslocoService) { }

    getDbOptions(projectId: string, dbId: string): Observable<DistributionBoardEntity> {
        console.log('%cGetDBOptions URL:', 'background: black; color: Orange');
        const url = `${this.env.distributionBoardLogic_URI}/${DB_ENDPOINT}/${projectId}/${dbId}`;
        console.log(url);

        let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
        return this.httpClient.get<DistributionBoardEntity>(url, { headers: { 'Accept-Language': lang } });
    }

    getDbOptionsWithCurrentState(projectId: string, dbId: string, currentState: ViewDistributionBoard): Observable<DistributionBoardEntity> {
        console.log('%cGetDBOptionsWithCurrentState URL:', 'background: black; color: Orange');
        const url = `${this.env.distributionBoardLogic_URI}/${DB_ENDPOINT}/${projectId}/${dbId}`;
        console.log(url);

        let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
        return this.httpClient.post<DistributionBoardEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
    }

    applyDbChanges(projectId: string, dbId: string, proposedState: ViewDistributionBoard): Observable<ApplyResponse> {
        console.log('%cApplyDBChanges URL:', 'background: black; color: Orange');
        const url = `${this.env.distributionBoardLogic_URI}/${DB_ENDPOINT}/apply/${projectId}/${dbId}`;
        console.log(url);
        return this.httpClient.post<ApplyResponse>(url, proposedState);
    }
}