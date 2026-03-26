import { inject, Injectable } from '@angular/core';
import { ReportEmbedSetupService } from '@hcworkspace/hcui/shared/reports/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { Observable } from 'rxjs';
import { filter, map, take, withLatestFrom } from 'rxjs/operators';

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

  readonly embedConfig$: Observable<IPaginatedReportLoadConfiguration> = this.reportConfiguration$.pipe(
    withLatestFrom(this.estimatesApi.selectedEstimate$),
    filter(([config, estimate]) => !!config && !!estimate),
    take(1),
    map(([config, estimate]) => {
      const language = this.translocoService.getActiveLang();
      const currencySymbol = this.buildCurrencySymbol(language, estimate.currency);

      const accessToken = this.mepAuthenticateApi.accessToken();
      const customerId = this.applicationSettingsApi.applicationSettings().tenant;

      const parameterValues = [
        { name: 'Language', value: language },
        { name: 'EstimateId', value: estimate.id },
        { name: 'AccessToken', value: accessToken },
        { name: 'Currency', value: currencySymbol },
        { name: 'UserEstimateId', value: estimate.estimateid },
        { name: 'EstimateName', value: estimate.name },
        { name: 'CustomerId', value: customerId },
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
