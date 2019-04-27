import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from "rxjs";
import { AdminAreaAndSetNames } from './AdminAreaAndSetNames';
import { EntityServiceClient } from "../../common/serviceClients/EntityServiceClient";
import { LegacyTwineConfigService, LegacyTwineConfig } from '../../legacyTwineConfig';


@Injectable({ providedIn: "root" })
export class LicenseServiceClient extends EntityServiceClient<any> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AdminAreaAndSetNames.licenseSetName, AdminAreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }

    getAvailableCount(): Observable<any> {
        return this.getRequest(`${this.baseRequestUri}/availablecount`);
    }
}
