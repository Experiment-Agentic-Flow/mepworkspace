import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateDto } from '../dto/Estimate';
import { EstimateWbsDto } from '../dto/EstimateWbs';
import { LegacyTwineConfigService, LegacyTwineConfig } from 'apps/oldtwine/src/legacyTwineConfig';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class EstimateWbsServiceClient extends EntityServiceClient<EstimateWbsDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.estimateWbsSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }

    getSystemWbses(): Observable<EstimateWbsDto[]> {
        const requestTarget = `${this.baseRequestUri}/systemwbses`;
        return this.getRequest(requestTarget);
    }
}
