import { Injectable } from "@angular/core";
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";


@Injectable(
    { providedIn: 'root' }
)

export class ElectricalDomainAuthService {

    private token: string;

    constructor(mepAuthFacade: MepAuthenticateFacade) {
        this.setAccessToken(mepAuthFacade);
    }

    getAccessToken(): string | null {
        return this.token;
    }

    private setAccessToken(mepAuthFacade: MepAuthenticateFacade) {
        this.token = localStorage.getItem(accessTokenConstant);
        if (this.token == null || this.token == undefined) {
            mepAuthFacade.token$.pipe().subscribe(x => this.token = x);

            if(this.token != null && this.token != undefined){
                localStorage.setItem(accessTokenConstant, this.token);
            }
        }
    }
}