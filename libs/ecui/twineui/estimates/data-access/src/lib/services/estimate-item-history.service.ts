import { Inject, Injectable } from '@angular/core';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { EcuiEstimatesConfig } from '../config/estimate.config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TrackableChangeDto } from '../models/dto/trackable-change-dto';

@Injectable({ providedIn: 'root' })
export class EstimateItemHistoryService extends CrudService {
    constructor(protected http: HttpClient, @Inject(EcuiEstimatesConfig) public env: EcuiEstimatesConfig) {
      super(env.estimateItemURI, 'history', http);
    }

    // Assumption: The new EstimateItem service will create a change history when doing a CRUD for the EI

    // Gets estimate items histories (not the estimate's)
    getForEstimate(estimateId: string): Observable<TrackableChangeDto[]> {
        return this.getRequest<TrackableChangeDto[]>('estimate/' + estimateId);
    }

    // Get estimate item history
    getForItem(estimateItemId: string): Observable<TrackableChangeDto[]> {
        return this.getRequest<TrackableChangeDto[]>('estimateitem/' + estimateItemId);
    }
}
