import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoCurrencyPipe } from '@ngneat/transloco-locale';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import { filter, take, withLatestFrom } from 'rxjs';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  providers: [TranslocoCurrencyPipe],
  imports: [CommonModule, PowerBIEmbedModule, HcuiSharedReportsDataAccessModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportsComponent implements OnDestroy {
  reportClass = 'report-container';
  private language = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
  private currencySymbol;

  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  parametersValue: IPaginatedReportParameter[] = [];
  private powerBi = new pbi.service.Service(
    pbi.factories.hpmFactory,
    pbi.factories.wpmpFactory,
    pbi.factories.routerFactory
  );

  constructor(
    private reportFacade: ReportsFacade,
    private estimatesApi: EstimatesApi,
    private translocoService: TranslocoService,
    private translocoCurrencyPipe: TranslocoCurrencyPipe
  ) {
    this.estimatesApi.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        take(1)
      )
      .subscribe((selectedEstimate) => {
        this.currencySymbol = this.getTranslatedCurrencySymbol(selectedEstimate.currency.toString());
        this.reportFacade.createQuotationReport(
          selectedEstimate.id,
          selectedEstimate.estimateid,
          selectedEstimate.name
        );
      });

    this.reportFacade.reportConfiguration$
      .pipe(
        withLatestFrom(this.reportFacade.quotationId$),
        filter(([response, quotationId]) => !!response && !!quotationId),
        take(1)
      )
      .subscribe(([response, quotationId]) => {
        console.log('response token', response.embedToken.token);
        console.log('response expiration', response.embedToken.expiration);
        this.reportConfiguration = {
          ...this.reportConfiguration,
          accessToken: response.embedToken.token,
          id: response.id,
          embedUrl: response.embedUrl,
          parameterValues: [
            { name: 'QuotationId', value: quotationId },
            { name: 'Language', value: this.language },
            { name: 'Currency', value: this.currencySymbol },
          ],
        };
      });

    this.reportFacade.refreshTokenSuccess$.pipe(takeUntilDestroyed()).subscribe((response) => {
      console.log('response after refresh token', response.embedToken.token);
      console.log('response after refresh expiration', response.embedToken.expiration);
      this.reportConfiguration = {
        ...this.reportConfiguration,
        accessToken: response.embedToken.token,
      };

      const reportContainer = document.getElementById('embedPaginatedReport');
      if (reportContainer) {
        this.powerBi.reset(reportContainer);
        this.powerBi.embed(reportContainer, this.reportConfiguration);
      }
    });
  }

  private getTranslatedCurrencySymbol(currency: string): string {
    let fakeValue = '123';
    let transformedCurrency = this.translocoCurrencyPipe.transform(
      fakeValue,
      'symbol',
      { minimumFractionDigits: 0 },
      currency
    );
    return transformedCurrency.replace(fakeValue, '').trim();
  }

  ngOnDestroy(): void {
    this.reportFacade.resetReportConfiguration();
  }
}
