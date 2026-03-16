import { Injectable, inject } from '@angular/core';
import { BidBreakdown, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { map, Observable } from 'rxjs';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { HttpClient } from '@angular/common/http';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownService {
  private readonly closeoutBaseUri = inject<string>(CLOSEOUT_CONFIG_BASE_URI);
  private readonly httpClient = inject(HttpClient);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly translocoService = inject(TranslocoService);

  getBidBreakdownDefinitions(): Observable<BidBreakdownDefinition[]> {
    return this.httpClient.get<BidBreakdownDefinition[]>(
      `${this.closeoutBaseUri}/bidbreakdowndefinition/${this.estimatesApi.selectedEstimateId()}`
    );
  }

  getBidBreakdowns(bidBreakdownDefinitionId: string): Observable<BidBreakdownView[]> {
    return this.httpClient
      .get<
        BidBreakdown[]
      >(`${this.closeoutBaseUri}/bidbreakdowns?estimateId=${this.estimatesApi.selectedEstimateId()}&bidBreakdownDefinitionId=${bidBreakdownDefinitionId}`)
      .pipe(
        map((response) =>
          response.map((item) => {
            const bidBreakdownView = { ...item };
            bidBreakdownView.description =
              item.description ?? this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.noSystem');

            return bidBreakdownView as BidBreakdownView;
          })
        )
      );
  }
}
