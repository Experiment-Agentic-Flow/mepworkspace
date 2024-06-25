import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from '../../services/report.service';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule, PowerBIReportEmbedComponent } from 'powerbi-client-angular';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';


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

  @ViewChild(PowerBIReportEmbedComponent)
  reportObj!: PowerBIReportEmbedComponent;
  constructor(public reportService: ReportService) {

  }

  ngOnInit(): void {
    this.embedReport();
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

  parametersValue: IPaginatedReportParameter[] = [
    { name: 'EstimateId', value: '7d3c3106-3b2d-4179-96e7-5527b45f0825' },
    { name: 'AccessToken', value: 'eyJ...' }, 
    { name: 'EstimateName', value: 'Estimate 1' },   
  ];

}


