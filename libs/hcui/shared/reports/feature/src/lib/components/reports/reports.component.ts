import { CUSTOM_ELEMENTS_SCHEMA, Component, ViewChild } from '@angular/core';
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
export class ReportsComponent {
  reportClass = 'report-container';

  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  parametersValue: IPaginatedReportParameter[] = [];

  @ViewChild(PowerBIReportEmbedComponent)
  reportObj!: PowerBIReportEmbedComponent;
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
      });
  }
}
