import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributorsSummary } from '../models/distributors-summary.model';
import { AdminAssistFacade } from '../+state/admin-assist/admin-assist.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminAssistStateService {
    sourcingReportsUrl: string;
    userName$: Observable<string>;
    isLoadDistributorsSummaryFailure$: Observable<void>;
    distributorsSummary$: Observable<DistributorsSummary>;

    constructor(private adminAssistFacade: AdminAssistFacade, private mepAuthenticationFacade: MepAuthenticateFacade) {
        this.userName$ = this.mepAuthenticationFacade.userName$;
        this.distributorsSummary$ = this.adminAssistFacade.distributorsSummary$;
        this.isLoadDistributorsSummaryFailure$ = this.adminAssistFacade.isLoadDistributorsSummaryFailure$;
        this.sourcingReportsUrl = env.environment.sourcingReportsUrl;
    }

    getDistributorsSummary() {
        this.adminAssistFacade.getDistributorsSummary();
    }
}