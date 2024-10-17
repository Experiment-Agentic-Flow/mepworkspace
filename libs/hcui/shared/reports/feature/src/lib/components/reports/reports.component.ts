import { AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule, PowerBIReportEmbedComponent } from 'powerbi-client-angular';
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
export class ReportsComponent implements OnInit, AfterViewInit, OnDestroy {
  reportClass = 'report-container';
  report: pbi.Report | undefined;

  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  parametersValue: IPaginatedReportParameter[] = [];
  powerBi = new pbi.service.Service(pbi.factories.hpmFactory, pbi.factories.wpmpFactory, pbi.factories.routerFactory);

  @ViewChild(PowerBIReportEmbedComponent)
  reportObj!: PowerBIReportEmbedComponent;

  eventHandlersMap = new Map([
    [
      'loaded',
      () => {
        this.report = this.reportObj.getReport();
        //this.report.config.accessToken = this.reportConfig.accessToken;
        //  this.report.setComponentTitle('Embedded report');
      },
    ],
    ['rendered', () => console.log('Report has rendered')],
    [
      'error',
      (event?: pbi.service.ICustomEvent<any>) => {
        if (event) {
          console.error(event.detail);
        }
      },
    ],
    ['visualClicked', () => console.log('visual clicked')],
    ['pageChanged', (event) => ''],
  ]) as Map<string, (event?: pbi.service.ICustomEvent<any>, embeddedEntity?: pbi.Embed) => void | null>;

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
        takeUntilDestroyed(),
        withLatestFrom(this.reportFacade.quotationId$),
        filter(([response, quotationId]) => !!response && !!quotationId)
        //take(1)
      )
      .subscribe(([response, quotationId]) => {
        console.log('response', response.embedToken.token);
        this.reportConfiguration = {
          ...this.reportConfiguration,
          accessToken: response.embedToken.token,
          id: response.id,
          embedUrl: response.embedUrl,
          parameterValues: [{ name: 'QuotationId', value: quotationId }],
        };

        // this.report = this.reportObj.getReport();
        // if (this.report) {
        //   console.log('report - > has report' );
        //   this.report.setAccessToken(response.embedToken.token);
        // }

        const reportContainer = document.getElementById('embedReport');
        if (reportContainer) {
          const dt = new Date().getTime();
          console.log('reportContainer at', dt);
          this.powerBi.reset(reportContainer);
          this.powerBi.embed(reportContainer, this.reportConfiguration);
          // this.powerBi.accessToken = response.embedToken.token;
        }
      });
  }
  
  ngOnDestroy(): void {
    this.reportFacade.resetEmbedToken();
  }

  ngAfterViewInit(): void {
    // const reportContainer = document.getElementById('embedReport');
    // if (reportContainer) {
    //   console.log('reportContainer', reportContainer);
    //   this.powerBi.reset(reportContainer);
    //   this.powerBi.embed(reportContainer, this.reportConfiguration);
    // }
  }

  ngOnInit(): void {}
}
