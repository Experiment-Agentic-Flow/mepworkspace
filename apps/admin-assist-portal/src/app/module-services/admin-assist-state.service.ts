import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributorsSummary } from '../models/distributors-summary.model';
import { AdminAssistFacade } from '../+state/admin-assist/admin-assist.facade';

@Injectable({ providedIn: 'root' })
export class AdminAssistStateService {
    isLoadDistributorsSummaryFailure$: Observable<void>;
    distributorsSummary$: Observable<DistributorsSummary>;

    constructor(private adminAssistFacade: AdminAssistFacade) {
        this.distributorsSummary$ = this.adminAssistFacade.distributorsSummary$;
        this.isLoadDistributorsSummaryFailure$ = this.adminAssistFacade.isLoadDistributorsSummaryFailure$;
    }

    getDistributorsSummary() {
        this.adminAssistFacade.getDistributorsSummary();
    }
}