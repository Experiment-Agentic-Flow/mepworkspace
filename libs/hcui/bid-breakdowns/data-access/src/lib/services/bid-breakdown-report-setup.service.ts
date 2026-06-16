import { inject, Injectable } from '@angular/core';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { ReportEmbedSetupService } from '@hcworkspace/hcui/shared/reports/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { BidBreakdownFacade } from '../..';

/**
 * Concrete ReportEmbedSetupService for the bid breakdown report.
 * NOT providedIn root — provided per-route via app-routing providers[].
 */
@Injectable()
export class BidBreakdownReportSetupService extends ReportEmbedSetupService {
  protected readonly endpoint = '/bidbreakdown/bidBreakdownEmbedConfig';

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
      const language = this.translocoService.getActiveLang();
      const currencySymbol = this.buildCurrencySymbol(language, estimate.currency);

      const accessToken = this.mepAuthenticateApi.accessToken();
      const customerId = this.applicationSettingsApi.applicationSettings().tenant;

      //ToDo will be done in another way for future reports-spike will also include this in investigation
      const wbsGrouping = this.bidBreakdownFacade
        .selectedBidBreakdownDefinition()
        ?.groupedBy.find((g) => g.isWBSGrouping);

      const parameterValues = [
        { name: 'Language', value: language },
        { name: 'EstimateId', value: estimate.id },
        { name: 'AccessToken', value: accessToken },
        { name: 'Currency', value: currencySymbol },
        { name: 'UserEstimateId', value: estimate.estimateid },
        { name: 'EstimateName', value: estimate.name },
        { name: 'CustomerId', value: customerId },
        { name: 'BidBreakdownDefinitionId', value: this.bidBreakdownFacade.selectedBidBreakdownDefinition()?.id },
        { name: 'WbsForestId', value: this.hcuiWbsApi.customerForestId() },
        { name: 'WbsCategoryId', value: wbsGrouping?.categoryId ?? null },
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
