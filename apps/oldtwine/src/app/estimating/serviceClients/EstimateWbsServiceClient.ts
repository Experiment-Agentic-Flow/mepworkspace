import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateDto } from '../dto/Estimate';
import { EstimateWbsDto } from '../dto/EstimateWbs';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class EstimateWbsServiceClient extends EntityServiceClient<EstimateWbsDto> {
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.estimateWbsSetName, AreaAndSetNames.estimatingAreaName, client, location);
    }

    getSystemWbses(): Observable<EstimateWbsDto[]> {
        const requestTarget = `${this.baseRequestUri}/systemwbses`;
        return this.getRequest(requestTarget);
    }
}
