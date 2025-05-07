import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimateLineItemSummaryService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SummaryApi } from '@hcworkspace/hcui/takeoff/summary/api';

@Injectable({
    providedIn: 'root',
  })
  export class SummaryApiService implements SummaryApi {
    constructor(private lineItemSummaryService: EstimateLineItemSummaryService) {
    }
  
    getSummary(estimateId: string): Observable<any> {
      return this.lineItemSummaryService.getSummary(estimateId);
    }
  }