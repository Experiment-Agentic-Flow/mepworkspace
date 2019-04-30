import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateCostTypeDto } from '../dto/EstimateCostType';
import { toObservable } from '@angular/forms/src/validators';
import { LegacyTwineConfigService, LegacyTwineConfig } from 'apps/oldtwine/src/legacyTwineConfig';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class EstimateCostTypeServiceClient extends EntityServiceClient<EstimateCostTypeDto> {
    constructor(client: HttpClient, location: Location,
        @Inject(LegacyTwineConfigService) legacyTwineConfig: LegacyTwineConfig) {
        super(AreaAndSetNames.estimateCostTypeSetName, AreaAndSetNames.estimatingAreaName, client, location, legacyTwineConfig);
    }



    getcosttypes() {
        console.log(this.baseRequestUri)
    }

    get(): Observable<EstimateCostTypeDto[]> {
        const requestTarget = `${this.baseRequestUri}/`;
        return this.getRequest(requestTarget);
    }

    duplicate(id: number): Observable<EstimateCostTypeDto> {
        const requestTarget = `${this.baseRequestUri}/${id}/duplicate`;
        return this.postRequest<EstimateCostTypeDto>(requestTarget, undefined);
    }
}
