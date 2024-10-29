import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy } from '@angular/core';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { filter, take, withLatestFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  providers: [],
  imports: [CommonModule, PowerBIEmbedModule, HcuiSharedReportsDataAccessModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportsComponent implements OnDestroy {
  reportClass = 'report-container';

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
    private estimatesApi: EstimatesApi
  ) {
    this.estimatesApi.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        take(1)
      )
      .subscribe((selectedEstimate) => {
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
          parameterValues: [{ name: 'QuotationId', value: quotationId }],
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

  ngOnDestroy(): void {
    this.reportFacade.resetReportConfiguration();
  }
}
