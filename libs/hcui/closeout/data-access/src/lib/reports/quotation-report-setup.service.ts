import { inject, Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ReportEmbedSetupService, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { Observable } from 'rxjs';
import { filter, map, take, withLatestFrom } from 'rxjs/operators';
import { CloseoutFacade } from '../+state/closeout.facade';
import { BreakdownType } from '../models/breakdown';

const QUOTATION_REPORT_ENDPOINT = '/quotation/quotationEmbedConfig';
/**
 * Concrete ReportEmbedSetupService for the quotation report.
 * NOT providedIn root — provided per-route via app-routing providers[].
 * Reads CloseoutFacade.finalPricing$ directly; no pre-navigation state copy needed.
 */
@Injectable()
export class QuotationReportSetupService extends ReportEmbedSetupService {
  private reportsFacade = inject(ReportsFacade);
  private closeoutFacade = inject(CloseoutFacade);
  private estimatesApi = inject(EstimatesApi);
  private mepAuthenticateApi = inject(AuthenticateApi);
  private applicationSettingsApi = inject(ApplicationSettingsApi);
  private translocoService = inject(TranslocoService);
  private route = inject(ActivatedRoute);

  initialize(): void {
    this.reportsFacade.getReportEmbedConfig(QUOTATION_REPORT_ENDPOINT);
  }

  readonly embedConfig$: Observable<IPaginatedReportLoadConfiguration> = this.reportsFacade.reportConfiguration$.pipe(
    withLatestFrom(this.estimatesApi.selectedEstimate$, this.route.queryParams.pipe(take(1))),
    filter(
      ([config, estimate]) => !!config && !!estimate && this.closeoutFacade.quotationReportFinalPricingTotal() !== null
    ),
    take(1),
    map(([config, estimate, params]) => {
      const finalPricingTotal = this.closeoutFacade.quotationReportFinalPricingTotal();
      const language = this.translocoService.getActiveLang();
      const currencySymbol = this.buildCurrencySymbol(language, estimate.currency);
      const wbsCategory = this.resolveWbsCategory(params['type']);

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
        { name: 'TotalPrice', value: (finalPricingTotal ?? 0).toString() },
        { name: 'WbsCategory', value: wbsCategory },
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

  private buildCurrencySymbol(language: string, currency: unknown): string {
    return (
      Intl.NumberFormat(language, {
        style: 'currency',
        currency: currency.toString(),
        currencyDisplay: 'narrowSymbol',
      })
        .formatToParts()
        .find((part) => part.type === 'currency')?.value ?? ''
    );
  }

  private resolveWbsCategory(categoryName: string): string | null {
    return Object.values(BreakdownType).includes(categoryName as BreakdownType) ? categoryName : null;
  }

  override cleanup(): void {
    this.closeoutFacade.resetQuotationReport();
  }
}
