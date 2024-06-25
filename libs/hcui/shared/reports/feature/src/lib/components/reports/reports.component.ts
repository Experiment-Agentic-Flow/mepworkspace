import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from '../../services/report.service';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule, PowerBIReportEmbedComponent } from 'powerbi-client-angular';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { access } from 'fs';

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
    settings: undefined,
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
    const reportId = ' a3d45870-7df3-45f8-8e18-1c93f9773c27';
    const reportUrl = 'https://app.powerbi.com/rdlEmbed?reportId=a3d45870-7df3-45f8-8e18-1c93f9773c27&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImVtYmVkRmVhdHVyZXMiOnsidXNhZ2VNZXRyaWNzVk5leHQiOnRydWV9fQ%3d%3d';
    const accessToken = 'H4sIAAAAAAAEACWTx66saAKD3-VsGYlMwUh3Qc45syPnItRPqla_-5zp3tsLf7b_-nHyZ1ry6ue_PzKnUX1gKKhj57oSZzeLL7Dd-07rtageOHYYv09K8zFj4s_4tX7c6p5r5LVRhf84t3tH8PTOXmpk3mtNN5UnmBAxoi-ytKsILKhxVIDfbRtvyJf5FnaQD85jlAdcXlIfjmeWUqYFdQX_pVNNY2xgTcKRNAFFaLIxdltVkYfgX4N4lC4YxWRDigTdTvaKr9ERaKNVd2Qgk-m4Xrb86GxkQMvRCshilWWsppJprRIaqICqvxdfsV-M3f1fU6RHpbIdD7BMScaIwBUnNWaARNWMRhCIB7_Vti1fp2_CjgQ-xqnZTQ-1B5wgMBpAtvWkxKcDixm7jOD2TRqyZ4K2VuPNy6UU6bs8U0sJSKxV-VqpZqUbwMIU4pE3DvYwodhCKj3pvYtdZOyfbSTIvKs7TaHMZXAzChN8mM4HFqd-vzKGcXlJ33J3L1MpkFO1U9gpbYNZeLiRhrql4wyrvC7CADch951bNI00J6cTpuGs7aywVXzo8iuVxaOjI88AHZro5DK9lDjlVvoOcHpZ30VPOC0vGGSHvuquMF60RubBRIrE5jOYtWdfjd8yDpOUcr4sErQmIM1TH27PiI7sXdL9BLVGzTO2aR0gp8ABRbDhEUOeR2FjE4GFwoOImJGobBIxc-O0Ga8oOJ7VqaoTc-DMebstPmU3sXHAK0Y6eDonwQtGvVORnI1Gp2wRYf0iZ8QPTLrpRyyz24y0zhWQ2nu5ORak_Moc7Z8_P__54fdnBYteP78zVxFz5tFW_mB85UMiXvV0gmXDtkoVrF4B3kmbkubml-vnK8OLT0tthp01HiQvbS-XWB_iWk9EY9MmzeqX3bLfK08X7YVcNz8Nts1dggnP9LWNgyuudjnnVop3Dmq_7RQN8Oyu2FLilFqornCq3sDBYky_KZizjHeqAQgfQ8rUDFxktQBORun73lH1_K7lngbrMGEX99nKPFnj-CsgCIjrxa_zV167LlD0-Pi9bfcwWF-vKqBH6Q6Bb542gHvjQ7YN9TwZ7jkIiYtXPihA2ajzK3ZDlipho2DeldIYm1tM0iIWNZaHBV9E10p2Qk4Ti7Uf772RWrtvMaYGYJzbT9FZiCKw_2J-1q7e1eiX8m--8DhEyo8WDBcyRUwfqL3-Ufl9-87Bsde_siXUxf13tk9iSDMoYZ5gPgsOq1Z7K24B2V0hk0liQakArBK5DfoYHV-z06HgZWa6Z_2CkSkJc7IbZjlzRI56r4NqefqA9Q5KwwbhRsBx9ten-tgsc3iS_s0DQ2i6sWHmmHk6sYcwxePOVzJifHchd0hJX_tgG5eLhTLg2eDYUTM0UwmD3cpz4AbCD_F29WmIfOUU52hKogckkgJ_uPKiouOQj0tn0InIFxEBsvWy8ohZyXcj3dPexBAZq3tVh99l50JMVEsFQR8Zb1K2a_Wd6WokKD4BLvtCCA8HWiuUNDTGuxtIbiVKwRQpBOZ8vTZyKYAya3KQSl-NltZzJzc6KUW5_5fx9_8Aq8OJTNoFAAA=.eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImV4cCI6MTcxOTMwMDUzMCwiYWxsb3dBY2Nlc3NPdmVyUHVibGljSW50ZXJuZXQiOnRydWV9'
    this.reportConfig = {
      ...this.reportConfig,
      accessToken: accessToken,
      id: reportId,
      embedUrl: reportUrl,
    };
    // this.reportService.getEmbedConfig('https://playgroundbe-bck-1.azurewebsites.net/Reports/InsightToActionReport').pipe(take(1)).subscribe((response) => {
    //   this.reportConfig = {
    //     ...this.reportConfig,
    //     accessToken: response.EmbedToken.Token,
    //     id: response.Id,
    //     embedUrl: response.EmbedUrl,
    //   };
    // });
  }

}


