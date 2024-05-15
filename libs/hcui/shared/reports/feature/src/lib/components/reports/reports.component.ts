import { Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from '../../services/report.service';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter, IReportEmbedConfiguration } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIReportEmbedComponent } from 'powerbi-client-angular';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  providers: [ReportService],
  imports:[CommonModule]
})
export class ReportsComponent implements OnInit {
  reportClass = 'report-container';

  reportConfig: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    settings: undefined,
    id: '',
  };


  @ViewChild(PowerBIReportEmbedComponent)
  reportObj!: PowerBIReportEmbedComponent;
  eventHandlersMap = new Map([
    [
      'loaded',
      () => {
        const report = this.reportObj.getReport();
        report.setComponentTitle('Embedded report');
      },
    ],
    [
      'error',
      (event?: pbi.service.ICustomEvent<any>) => {
        if (event) {
          console.error(event.detail);
        }
      },
    ],
  ]) as Map<
    string,
    (event?: pbi.service.ICustomEvent<any>, embeddedEntity?: pbi.Embed) => void | null
  >;

  constructor(public reportService: ReportService) {

  }

  ngOnInit(): void {
    this.embedReport();
  }

  embedReport() {
    this.reportService.getEmbedConfig('https://playgroundbe-bck-1.azurewebsites.net/Reports/InsightToActionReport').pipe(take(1)).subscribe((response) => {
      this.reportConfig = {
        ...this.reportConfig,
        accessToken: response.EmbedToken.Token,
        id: response.Id,
        embedUrl: response.EmbedUrl,
      };
    });
  }

}


