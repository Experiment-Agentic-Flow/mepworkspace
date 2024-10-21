import { AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import {
  PowerBIEmbedModule,
  PowerBIPaginatedReportEmbedComponent,
  PowerBIReportEmbedComponent,
} from 'powerbi-client-angular';
import { filter, take, withLatestFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  providers: [ReportsFacade, PowerBIEmbedModule],
  imports: [CommonModule, PowerBIEmbedModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportsComponent implements OnDestroy {
  reportClass = 'report-container';
  // report: pbi.Report | undefined;

  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  parametersValue: IPaginatedReportParameter[] = [];
  private powerBi = new pbi.service.Service( //can use service from powerbi-client-angular and reset ald embed configuration
    pbi.factories.hpmFactory,
    pbi.factories.wpmpFactory,
    pbi.factories.routerFactory
  );

  // @ViewChild(PowerBIReportEmbedComponent) reportObj!: PowerBIReportEmbedComponent; //this is for powerbi-report
  // @ViewChild(PowerBIPaginatedReportEmbedComponent) reportObj!: PowerBIPaginatedReportEmbedComponent;

  constructor(
    public reportFacade: ReportsFacade,
    public estimatesApi: EstimatesApi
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

      // if (this.reportObj) {
      //   this.reportObj.powerbi.accessToken = response.embedToken.token;
      // }

      // const report: pbi.Report = this.reportObj?.getReport();
      // if (report) {
      //   report.setAccessToken(response.embedToken.token);
      // } else {
      //   console.log('report not found');
      // }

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
