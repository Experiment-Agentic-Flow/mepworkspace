import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from '../../services/report.service';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule, PowerBIReportEmbedComponent } from 'powerbi-client-angular';
import { combineLatest, filter, take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  providers: [ReportService, PowerBIEmbedModule],
  imports: [CommonModule,
    PowerBIEmbedModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportsComponent implements OnInit {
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
  constructor(public reportService: ReportService, public estimatesApi: EstimatesApi, public authenticateApi: AuthenticateApi) {

  }

  ngOnInit(): void {
    combineLatest([this.estimatesApi.selectedEstimate$, this.authenticateApi.accessToken$])
      .pipe(
        filter(([selectedEstimate, accessToken]) => !!selectedEstimate && !!accessToken),
        take(1))
      .subscribe(([selectedEstimate, accessToken]) => {
        this.parametersValue = [
          { name: 'EstimateId', value: selectedEstimate.id },
          { name: 'AccessToken', value: accessToken },
          { name: 'EstimateName', value: selectedEstimate.name },
        ];

        this.embedReport();
      });
  }

  private embedReport() {
    this.reportService.getQuotationEmbedConfig('QuotationReport').pipe(take(1)).subscribe((response) => {
      this.reportConfig = {
        ...this.reportConfig,
        accessToken: response.EmbedToken.Token,
        id: response.Id,
        embedUrl: response.EmbedUrl,
        parameterValues: this.parametersValue,
      };
    });
  }

}


