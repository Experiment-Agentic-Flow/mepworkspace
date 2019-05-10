import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateDto } from '../dto/Estimate';
import { EstimateWbsTypeDto } from '../dto/EstimateWbsType';
import { LegacyTwineConfigService, LegacyTwineConfig } from 'apps/oldtwine/src/legacyTwineConfig';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class EstimateWbsTypeServiceClient extends EntityServiceClient<EstimateWbsTypeDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.estimateWbsTypeSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }

    getSystemWbsTypes(): Observable<EstimateWbsTypeDto[]> {
        const requestTarget = `${this.baseRequestUri}/systemwbstypes`;
        return this.getRequest(requestTarget);
    }
}
