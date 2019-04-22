import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateDto } from '../dto/Estimate';
import { EstimateItemDto } from '../dto/EstimateItem';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class EstimateItemServiceClient extends EntityServiceClient<EstimateItemDto> {
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.estimateItemSetName, AreaAndSetNames.estimatingAreaName, client, location);
    }

    getAllForEstimate(estimateId: number): Observable<EstimateItemDto[]> {
        const requestTarget = `${this.baseRequestUri}/estimate?estimateId=${estimateId}`;
        return this.getRequest(requestTarget);
    }
}
