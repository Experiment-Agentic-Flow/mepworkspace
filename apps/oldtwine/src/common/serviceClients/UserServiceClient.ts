import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable, ReplaySubject } from "rxjs";
import { UserDto } from '../../common/dto/User';
import { RoleDto } from "../../common/dto/Role";
import { DivisionDto } from '../../common/dto/Division'
import { DivisionUsersDto } from "../../common/dto/DivisionUsers";
import { EntityServiceClient } from "../../common/serviceClients/EntityServiceClient"
import { AdminAreaAndSetNames } from "../../common/serviceClients/AdminAreaAndSetNames"
import { LegacyTwineConfigService, LegacyTwineConfig } from '../../legacyTwineConfig';

// For Admin SPA
// TODO: Factor out caching and share w/ Project client
@Injectable({ providedIn: "root" })
export class UserServiceClient extends EntityServiceClient<UserDto> {
    // Cache users in case loading them from EMS is still slow
    // They rarely change but might need notification in future
    // TODO: Handle notification when a division is deleted
    private _rolesByUser: Map<string, RoleDto>;
    private _divisionsByUser: Map<string, DivisionDto>;
    private _usersSubject: ReplaySubject<UserDto[]> | undefined;

    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AdminAreaAndSetNames.userSetName, AdminAreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
        this._rolesByUser = new Map<string, RoleDto>();
        this._divisionsByUser = new Map<string, DivisionDto>();
    }

    add(value: UserDto): Observable<UserDto> {
         throw new Error("Not supported");
    }

    get(): Observable<UserDto[]> {

        if (!this._usersSubject) {
            // We create a const to store the subject, just in case the refreshCache
            // method is called before the response is received.
            const subject = this._usersSubject = new ReplaySubject<UserDto[]>(1);
            super.get().subscribe(
                data => {
                    subject.next(data);
                    subject.complete();
                },
                error => this.logError("Error getting users.", error));
        }
        
        return this._usersSubject;
    }

    getAdministrators(): Observable<UserDto[]> {
        // TODO: Should we cache this?
        return this.getRequest(`${this.baseRequestUri}/administrators`);
    }

    getMe(): Observable<UserDto> {
        return this.getRequest(`${this.baseRequestUri}/me`);
    }

    refreshCache(): void {
        this._usersSubject = undefined;
        this._rolesByUser.clear();
        this._divisionsByUser.clear();
    }

    getRole(userId: string): Observable<RoleDto> {
        const requestTarget = `${this.baseRequestUri}/${userId}/role`;
        return this.getRequest<RoleDto>(requestTarget);
    }

    getMyRole(): Observable<RoleDto> {
        const requestTarget = `${this.baseRequestUri}/me/role`;
        return this.getRequest<RoleDto>(requestTarget);
    }

    updateRole(userId: string, roleId: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${userId}/role/${roleId}`;

        // alas, we have to discard this cached value for now
        if (this._rolesByUser)
            this._rolesByUser.delete(userId);

        return this.putRequest<any>(requestTarget, undefined);
    }

    getDivision(userId: string): Observable<DivisionDto> {
        const requestTarget = `${this.baseRequestUri}/${userId}/division`;
        return this.getRequest<DivisionDto>(requestTarget);
    }

    getMyDivision(): Observable<DivisionDto> {
        const requestTarget = `${this.baseRequestUri}/me/division`;
        return this.getRequest<DivisionDto>(requestTarget);
    }

    updateDivision(userId: string, divisionId: number): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${userId}/division/${divisionId}`;
        return this.putRequest<any>(requestTarget, undefined);
    }
}
