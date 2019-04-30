import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { UserSettingsDto } from '../../../common/dto/UserSettings';
import { LegacyTwineConfigService, LegacyTwineConfig } from 'apps/oldtwine/src/legacyTwineConfig';

@Injectable({ providedIn: "root" })
export class UserSettingsServiceClient extends EntityServiceClient<UserSettingsDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.userSettingsSetName, AreaAndSetNames.commonAreaName, client, location, legacyTwineConfig);
    }

    getCurrent(): Observable<any> {
        const requestTarget = `${this.baseRequestUri}/current`;
        return this.getRequest(requestTarget);
    }
}
