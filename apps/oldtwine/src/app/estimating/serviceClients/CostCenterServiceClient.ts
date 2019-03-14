import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { AreaAndSetNames } from './AreaAndSetNames';
import { EntityServiceClient } from '../../../common/serviceClients/EntityServiceClient';
import { EstimateCostCenterDto } from '../dto/EstimateCostCenter';

// Required for API test on client side
@Injectable({ providedIn: "root" })
export class CostCenterServiceClient extends EntityServiceClient<EstimateCostCenterDto> {
    constructor(client: HttpClient, location: Location) {
        super(AreaAndSetNames.estimateCostCenterSetName, AreaAndSetNames.estimatingAreaName, client, location);
    }
}
