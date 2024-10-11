import { CUSTOM_ELEMENTS_SCHEMA, Component, ViewChild } from '@angular/core';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule, PowerBIReportEmbedComponent } from 'powerbi-client-angular';
import { filter, take } from 'rxjs';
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

  reportConfig: IPaginatedReportLoadConfiguration = {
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
    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {      
      this.reportFacade.createReport(selectedEstimate.id);
    });
    
    this.reportFacade.configResponse$
      .pipe(
        takeUntilDestroyed(),        
        filter((response) => !!response)
      )
      .subscribe((response) => {
        this.reportConfig = {
          ...this.reportConfig,
          accessToken: response.embedToken,
          id: response.id,
          embedUrl: response.embedUrl,
          parameterValues: [],
        };
      });
  }
}
