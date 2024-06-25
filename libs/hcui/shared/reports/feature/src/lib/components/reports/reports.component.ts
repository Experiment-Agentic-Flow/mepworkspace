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
    { name: 'AccessToken', value: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjEiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3N0YWdlLmlkLnRyaW1ibGVjbG91ZC5jb20iLCJleHAiOjE3MTkzMDExMDcsIm5iZiI6MTcxOTI5NzUwNywiaWF0IjoxNzE5Mjk3NTA3LCJqdGkiOiIzZTdmODdhNTY5ZWQ0NTc2OTMzZWZjMjg4YjgxY2M4MiIsImp3dF92ZXIiOjIsInN1YiI6ImNlYzRlMmYxLWVjM2EtNGU2ZC1iMTQ2LTU1YTc4NWRhODM1YiIsImlkZW50aXR5X3R5cGUiOiJ1c2VyIiwiYW1yIjpbImZlZGVyYXRlZCIsIm9rdGFfdHJpbWJsZSIsIm1mYSJdLCJhdXRoX3RpbWUiOjE3MTkyOTc0OTgsImF6cCI6IjI5YTFlMTdmLWRkNjYtNDBmNC04NGZlLTBjZDRiOWFlZDFhYiIsImFjY291bnRfaWQiOiJ0cmltYmxlLXBsYWNlaG9sZGVyLW9mLWVtcGxveWVlcyIsImF1ZCI6WyIyOWExZTE3Zi1kZDY2LTQwZjQtODRmZS0wY2Q0YjlhZWQxYWIiXSwic2NvcGUiOiJtZXBfaGN1aV9sb2NhbCIsImRhdGFfcmVnaW9uIjoidXMifQ.rzym1fkW_vH34p_ZgJXrLxJkevV-3vv13eY6uNksnsaGWryHXwh-G2mkIlY2YO1k2DDHFzNu963zEMA6wyhcKT-KQ_o6mDIW639ILJK6RdXkPwiBScO23jIcm-vXyd5UiduTLeBk7bNOxA9F2kYxXTHmiae_-CA1cUenX7P4hUuzfrMm5_m4eymVlM_TcdALGGq3AgjlVXGXDnsl9C0NpZ_gOdPvMyd46g68NaSs27R_72CYVMDiF_npkirmpiutAS9w4NBtRDM7EjNV53XNZ_t1_tfObZOW4s-tMrTeLItV9vjDCFQhAqVmh_nNEW8xlWd5a8nlZ_sOHQly4NoR1A' }, 
    { name: 'EstimateName', value: 'Estimate 1' },   
  ];

}


