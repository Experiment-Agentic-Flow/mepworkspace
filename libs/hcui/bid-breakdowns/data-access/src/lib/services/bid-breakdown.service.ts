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
      >(`${this.closeoutBaseUri}/bidbreakdown?estimateId=${this.estimatesApi.selectedEstimateId()}&bidBreakdownDefinitionId=${bidBreakdownDefinitionId}`)
      .pipe(
        map((response) =>
          response.map((item) => {
            const bidBreakdownView: BidBreakdownView = {
              description:
                !item.description || item.description.trim() === ''
                  ? this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.noSystem')
                  : item.description,
              total: 0,
              totalPerQty: 0,
              quantity: 0,
              totalMaterialAndLabor: 0,
              material: 0,
              totalLaborHrs: 0,
              totalLabor: 0,
              labor: 0,
              laborHrs: 0,
              laborFact: 0,
              laborFactHrs: 0,
              indLabor: 0,
              indLaborHrs: 0,
              equipment: 0,
              genExp: 0,
              subcontractors: 0,
              quotes: 0,
              adjustments: 0,
              overhead: 0,
              markup: 0,
              materialPerQty: 0,
              totalLaborPerQty: 0,
              totalMaterialAndLaborPerQty: 0,
              equipmentPerQty: 0,
              genExpPerQty: 0,
              subcontractorsPerQty: 0,
              quotesPerQty: 0,
              overheadPerQty: 0,
              markupPerQty: 0,
              adjustmentsPerQty: 0,
            };

            return bidBreakdownView;
          })
        )
      );
  }
}
