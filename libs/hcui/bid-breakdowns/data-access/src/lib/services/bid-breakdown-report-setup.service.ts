import { inject, Injectable } from '@angular/core';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { ReportEmbedSetupService } from '@hcworkspace/hcui/shared/reports/data-access';
import { UNIT_PRICE_GROUP_KEY } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { BidBreakdownFacade } from '../..';

const BID_BREAKDOWN_EMBED_CONFIG_ENDPOINT = '/bidbreakdown/bidBreakdownEmbedConfig';
const BID_BREAKDOWN_UNIT_PRICE_EMBED_CONFIG_ENDPOINT = '/bidbreakdown/bidBreakdownUnitPriceEmbedConfig';

/**
 * Concrete ReportEmbedSetupService for the bid breakdown report.
 * NOT providedIn root — provided per-route via app-routing providers[].
 *
 * Selects the embed config endpoint based on whether the selected definition
 * contains a UnitPrice groupBy entry.
 */
@Injectable()
export class BidBreakdownReportSetupService extends ReportEmbedSetupService {
  protected get endpoint(): string {
    const definition = this.bidBreakdownFacade.selectedBidBreakdownDefinition();
    return definition?.groupedBy.some((g) => g.fieldName === UNIT_PRICE_GROUP_KEY)
      ? BID_BREAKDOWN_UNIT_PRICE_EMBED_CONFIG_ENDPOINT
      : BID_BREAKDOWN_EMBED_CONFIG_ENDPOINT;
  }

  private readonly estimatesApi = inject(EstimatesApi);
  private readonly mepAuthenticateApi = inject(AuthenticateApi);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);

  readonly embedConfig$: Observable<IPaginatedReportLoadConfiguration> = this.reportConfiguration$.pipe(
    filter(
      (config) =>
        !!config && !!this.estimatesApi.selectedEstimate() && !!this.bidBreakdownFacade.selectedBidBreakdownDefinition()
    ),
    take(1),
    map((config) => {
      const estimate = this.estimatesApi.selectedEstimate();
      const definition = this.bidBreakdownFacade.selectedBidBreakdownDefinition();
      const language = this.translocoService.getActiveLang();
      const currencySymbol = this.buildCurrencySymbol(language, estimate.currency);

      const accessToken = this.mepAuthenticateApi.accessToken();
      const customerId = this.applicationSettingsApi.applicationSettings().tenant;

      //ToDo will be done in another way for future reports-spike will also include this in investigation
      const wbsGrouping = definition?.groupedBy.find((g) => g.isWBSGrouping);

      const parameterValues = [
        { name: 'Language', value: language },
        { name: 'EstimateId', value: estimate.id },
        { name: 'AccessToken', value: accessToken },
        { name: 'Currency', value: currencySymbol },
        { name: 'UserEstimateId', value: estimate.estimateid },
        { name: 'EstimateName', value: estimate.name },
        { name: 'CustomerId', value: customerId },
        { name: 'BidBreakdownDefinitionId', value: definition?.id },
        { name: 'WbsForestId', value: this.hcuiWbsApi.customerForestId() },
        { name: 'WbsCategoryId', value: wbsGrouping?.categoryId },
      ];

      return {
        type: 'report',
        embedUrl: config.embedUrl,
        tokenType: pbi.models.TokenType.Embed,
        accessToken: config.embedToken.token,
        id: config.id,
        parameterValues,
      } as IPaginatedReportLoadConfiguration;
    })
  );
}
