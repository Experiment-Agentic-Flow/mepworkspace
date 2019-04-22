/* this has been moved to common/serviceClients

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from "rxjs";
import { UserDto } from 'common/dto/User';
import { EntityServiceClient } from 'common/serviceClients/EntityServiceClient';
import { AreaAndSetNames } from './AreaAndSetNames';
import { RoleDto } from "common/dto/Role";
import { DivisionDto } from "common/dto/Division";

// For Estimating SPA
@Injectable({ providedIn: "root" })
export class UserServiceClient extends EntityServiceClient<UserDto> {
    
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.userSetName, AreaAndSetNames.commonAreaName, client, location);
    }

    get(): Observable<UserDto[]> {
        return this.getRequest(this.baseRequestUri);
    }

    getMyRole(): Observable<RoleDto> {
        const requestTarget = `${this.baseRequestUri}/me/role`;
        return this.getRequest<RoleDto>(requestTarget);
    }

    getRole(userId: string): Observable<RoleDto> {
        const requestTarget = `${this.baseRequestUri}/${userId}/role`;
        return this.getRequest<RoleDto>(requestTarget);
    }

    getMyDivision(): Observable<DivisionDto> {
        const requestTarget = `${this.baseRequestUri}/me/division`;
        return this.getRequest<DivisionDto>(requestTarget);
    }

    getDivision(userId: string): Observable<DivisionDto> {
        const requestTarget = `${this.baseRequestUri}/${userId}/division`;
        return this.getRequest<DivisionDto>(requestTarget);
    }

    getUserRoleDivision(userId: string): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/${userId}/rolediv`;
        return this.getRequest<any>(requestTarget);
    }

    // Cache
    users: UserDto[] = [];
}
*/
