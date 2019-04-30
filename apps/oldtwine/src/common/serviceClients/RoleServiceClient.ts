import { Injectable, Inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Location } from "@angular/common"
import { Observable, Subject } from "rxjs"
import { of as toObservable } from "rxjs/observable/of";
import { EntityServiceClient } from "../../common/serviceClients/EntityServiceClient"
import { AdminAreaAndSetNames } from "../../common/serviceClients/AdminAreaAndSetNames"
import { RoleDto } from "../../common/dto/Role";
import { PermissionDto } from "../../common/dto/Permission";
import { LegacyTwineConfigService, LegacyTwineConfig } from "../../legacyTwineConfig";

// Just for DI
// TODO: RoleDto
@Injectable({ providedIn: "root" })
export class RoleServiceClient extends EntityServiceClient<RoleDto> {

    private _roles: RoleDto[] | undefined;

    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AdminAreaAndSetNames.roleSetName, AdminAreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }

    get(): Observable<RoleDto[]> {
        if (this._roles) {
            // we already have the data, return it as an observable
            const alreadyHaveObs = toObservable(this._roles);

            return alreadyHaveObs;
        }

        const obs: Observable<RoleDto[]> = this.getRequest(this.baseRequestUri);
        const subject = new Subject<RoleDto[]>();

        obs.subscribe(subject);

        subject.subscribe(
            data => {
                // keep the cache up to date
                this._roles = data;
            },
            error => {
                console.log(error);
            }
        );

        return subject.asObservable();
    }

    clearCache(): void {
        this._roles = undefined;
    }

    add(value: RoleDto): Observable<RoleDto> {
        const obs: Observable<RoleDto> = super.add(value);
        const subject = new Subject<RoleDto>();

        obs.subscribe(subject);
        subject.subscribe(
            data => {
                // keep the cache up to date
                if (this._roles)
                    this._roles.push(data);
            },
            error => {
                console.log(error);
                // cache will be broken, so refresh
                this.clearCache();
            }
        );

        return subject.asObservable();
    }

    update(id: number, values: RoleDto): Observable<RoleDto> {
        const obs: Observable<RoleDto> = super.update(id, values);
        const subject = new Subject<RoleDto>();

        obs.subscribe(subject);
        subject.subscribe(
            data => {
                // keep the cache up to date
                if (this._roles) {
                    const role = this._roles.firstOrDefault(r => r.id == id);
                    if (!role) {
                        // cache will be broken, so refresh
                        this.clearCache();
                    } else {
                        Object.assign(role, data);
                    }
                }
            },
            error => {
                console.log(error);
                // cache will be broken, so refresh
                this.clearCache();
            }
        );

        return subject.asObservable();
    }

    delete(id: number): Observable<RoleDto> {
        const obs: Observable<RoleDto> = super.delete(id);
        const subject = new Subject<RoleDto>();

        obs.subscribe(subject);
        subject.subscribe(
            data => {
                // keep the cache up to date
                if (this._roles) {
                    const role = this._roles.firstOrDefault(r => r.id == id);
                    if (!role) {
                        // cache will be broken, so refresh
                        this.clearCache();
                    } else {
                        this._roles.remove(role);
                    }
                }
            },
            error => {
                console.log(error);
                // cache will be broken, so refresh
                this.clearCache();
            }
        );

        return subject.asObservable();
    }

    duplicate(id: number): Observable<RoleDto> {
        const requestTarget = `${this.baseRequestUri}/${id}/duplicate`;
        const obs: Observable<RoleDto> = this.postRequest<RoleDto>(requestTarget, undefined);
        const subject = new Subject<RoleDto>();

        obs.subscribe(subject);

        subject.subscribe(
            data => {
                if (this._roles) {
                    // keep the cache up to date
                    this._roles.push(data);
                }
            },
            error => {
                console.log(error);
            }
        );

        return subject.asObservable();
    }

    getUserCount(id: number): Observable<number> {
        const requestTarget = `${this.baseRequestUri}/${id}/usercount`;
        return this.getRequest(requestTarget);
    }

    getUsers(id: number): Observable<string[]> {
        const requestTarget = `${this.baseRequestUri}/${id}/users`;
        return this.getRequest(requestTarget);
    }

    addPermission(id: number, permissionId: number): Observable<PermissionDto> {
        const requestTarget = `${this.baseRequestUri}/${id}/permissions/${permissionId}/add`;

        const subject = new Subject<PermissionDto>();

        subject.subscribe(
            data => {
                console.log("addPermission subject.subscribe called");
                const permission = data;
                if (this._roles) {
                    // keep the cache up to date
                    const role = this._roles.firstOrDefault(r => r.id == id);
                    if (role && role.permissions) {
                        role.permissions.push(permission);
                    }
                }
            },
            error => {
                console.log(error);
            }
        );

        const obs: Observable<PermissionDto> = this.putRequest<PermissionDto>(requestTarget, undefined);
        obs.subscribe(subject);

        return subject.asObservable();
    }

    removePermission(id: number, permissionId: number): Observable<PermissionDto> {
        // (ED - 122018) Couldn't you just subscribe and then return the original observable from the http call?
        const requestTarget = `${this.baseRequestUri}/${id}/permissions/${permissionId}/remove`;

        const subject = new Subject<PermissionDto>();

        subject.subscribe(
            data => {
                console.log("removePermission subject.subscribe called");
                if (this._roles) {
                    const role = this._roles.firstOrDefault(r => r.id == id);
                    if (role && role.permissions) {
                        const permission = role.permissions.firstOrDefault(p => p.id == permissionId);
                        if (permission)
                            role.permissions.remove(permission);
                    }
                }
            },
            error => {
                console.log(error);
            }
        );

        const obs: Observable<PermissionDto> = this.putRequest<PermissionDto>(requestTarget, undefined);
        obs.subscribe(subject);

        return subject.asObservable();
    }
}
