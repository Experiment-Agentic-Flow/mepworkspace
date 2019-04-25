import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable, Subject } from "rxjs";
import { of as toObservable } from "rxjs/observable/of";
import { EntityServiceClient } from "../../common/serviceClients/EntityServiceClient"
import { AdminAreaAndSetNames } from "../../common/serviceClients/AdminAreaAndSetNames"
import { DivisionDto } from '../../common/dto/Division'
import { LegacyTwineConfigService, LegacyTwineConfig } from '../../legacyTwineConfig';

// Just for DI
@Injectable({ providedIn: "root" })
export class DivisionServiceClient extends EntityServiceClient<DivisionDto> {
    private _divisions: DivisionDto[] | undefined;

    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(`company/${AdminAreaAndSetNames.divisionSetName}`, AdminAreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }

    get(): Observable<DivisionDto[]> {
        // (ED - 122018) See the UsersServiceClient to find how to do caching more efficiently.
        if (this._divisions) {
            // we already have the data, return it as an observable
            let alreadyHaveObs = toObservable(this._divisions);

            return alreadyHaveObs;
        }

        let subject = new Subject<DivisionDto[]>();

        subject.subscribe(
            data => {
                //this._divisions = data;
            },
            error => {
                console.log(error);
            }
        );

        let obs: Observable<DivisionDto[]> = this.getRequest(this.baseRequestUri);
        obs.subscribe(subject);

        return subject.asObservable();
    }

   addUser(id: number, userId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/users/${userId}/add`;
        return this.putRequest(requestTarget, undefined);
    }

    removeUser(id: number, userId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/users/${userId}/remove`;
        return this.putRequest(requestTarget, undefined);
    }

    duplicate(id: number): Observable<DivisionDto> {
        const requestTarget = `${this.baseRequestUri}/${id}/duplicate`;
        return this.postRequest<DivisionDto>(requestTarget, undefined);
    }

    //duplicateDivision(division: DivisionDto): Observable<DivisionDto> {
    //    const requestTarget = `${this.baseRequestUri}`;
    //    return this.postRequest<DivisionDto>(requestTarget, division);
    //}

    forcedDelete(id: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${id}/forced`;
        return this.deleteRequest(requestTarget);
    }
}
