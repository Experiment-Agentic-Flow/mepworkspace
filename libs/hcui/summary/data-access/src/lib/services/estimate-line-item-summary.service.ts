import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { SummaryNotification } from '../models/summary-notification-model';

@Injectable({
    providedIn: 'root',
})
export class EstimateLineItemSummaryService {
    headers = { headers: { 'No-Toast-On-Error': 'true' } };

    constructor(
        private summaryConfig: SummaryDataAccessConfig,
        private httpClient: HttpClient) { }

    getMissingLaborAndNetPriceItemsCoung(estimateId: string): Observable<SummaryNotification> {
        return this.httpClient.get<SummaryNotification>(this.summaryConfig.estimateLineItemSummaryURI + '/notifications?estimateID=' + estimateId, this.headers);
    }

}
