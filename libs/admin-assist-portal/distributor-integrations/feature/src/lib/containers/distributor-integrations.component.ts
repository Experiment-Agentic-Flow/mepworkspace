import { Component, OnInit } from '@angular/core';
import { DistributorOnboardingFacade, GenerateReport, Integration, IntegrationStatusEnum, Report } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { StateService } from '../application-services/state.service';
import { ToastMessageConfig } from 'apps/admin-assist-portal/src/app/models/shared/toast-message-config.model';
import { filter, take } from 'rxjs';
import * as ExcelJS from 'exceljs';
import { formatDate } from '@angular/common';

@Component({
  selector: 'mep-distributor-integrations',
  templateUrl: './distributor-integrations.component.html',
  styleUrl: './distributor-integrations.component.scss',
  standalone: false,
})
export class DistributorIntegrationsComponent implements OnInit {
  isLoading = false;
  totalOfIntegrations = 0;
  totalOfActiveIntegrations = 0;
  totalOfInactiveIntegrations = 0;
  selectedStatus: string = 'active';
  integrations: Array<Integration> = [];
  allIntegrations: Array<Integration> = [];

  constructor(
    private stateService: StateService,
    private distributorOnboardingFacade: DistributorOnboardingFacade
  ) {}

  ngOnInit() {
    this.loadIntegrations();
    
    this.stateService.showSpinner$.subscribe((showSpinner) => {
      this.isLoading = !showSpinner;
    });
  }
  
  onSelectionChange(event: any) {
    const selectedButtons = event.detail.selectedButtons;
    const buttonTexts = selectedButtons.map((btn) => btn.textContent.trim().split(':')[0].toLowerCase());
    
    this.selectedStatus = buttonTexts[0];

    this.filterByStatus();
  }

  onSearchChange(event: any) {
    this.filterByStatus();
    const searchTerm = event.target.value.toLowerCase();

    if(searchTerm) {
      this.integrations = this.integrations.filter((integration) => 
        integration.distributorName.toLowerCase().includes(searchTerm) ||
        integration.tsDistributorId.toString().includes(searchTerm)
      );
    }
  }

  onExportClick() {
    this.stateService.showSpinner();

    const request = {
      integrationIds: this.integrations.map((integration) => integration.integrationId)
    } as GenerateReport;

    this.distributorOnboardingFacade.generateIntegrationsReport(request);

    this.distributorOnboardingFacade.integrationsReport$.pipe(
      filter((report): report is Array<Report> => !!report), take(1)
    ).subscribe((report) => {
      this.exportToExcel(report);

      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Report generated successfully.', 'success'));
    });

    this.distributorOnboardingFacade.isGenerateIntegrationsReportFailure$.subscribe((_) => {
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to generate report.', 'error'));
    });
  }

  private exportToExcel(reports: Report[]): void {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Integrations Report');

    worksheet.columns = [
      { header: 'Distributor Name', key: 'distributorName', width: 30 },
      { header: 'ID', key: 'tsDistributorId', width: 20 },
      { header: 'Integration Type', key: 'integrationType', width: 25 },
      { header: 'Current Stage', key: 'currentStage', width: 20 },
      { header: 'Total Active Time', key: 'totalActiveTime', width: 20 },
      { header: 'Total Hold Time', key: 'totalHoldTime', width: 20 },
      { header: 'Total Elapsed Time', key: 'totalElapsedTime', width: 20 },
      { header: 'Last Updated By', key: 'lastUpdateBy', width: 30 }
    ];

    worksheet.getRow(1).font = { bold: true };

    reports.forEach(report => {
      worksheet.addRow({
        distributorName: report.distributorName,
        tsDistributorId: report.tsDistributorId,
        integrationType: report.integrationType,
        currentStage: report.currentStage,
        totalActiveTime: report.totalActiveTime,
        totalHoldTime: report.totalHoldTime,
        totalElapsedTime: report.totalElapsedTime,
        lastUpdateBy: report.lastUpdateBy
      });
    });

    this.saveFile(workbook);
  }

  private saveFile(workbook: any) {
    const dateStr = formatDate(new Date(), 'MM-dd-yyyy', 'en');
    const fileName = `IntegrationsReport_${dateStr}.xlsx`;

    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob(
        [buffer], { type: 'application/octet-stream' }
      );

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      
      a.href = url;
      a.download = fileName;

      a.click();

      window.URL.revokeObjectURL(url);
    });
  }

  private filterByStatus() {
    switch (this.selectedStatus) {
      case 'active':
        this.integrations = this.allIntegrations.filter(integration => integration.status !== IntegrationStatusEnum.Completed);
        break;
      
      case 'inactive':
        this.integrations = this.allIntegrations.filter(integration => integration.status === IntegrationStatusEnum.Completed);
        break;
      
      default:
        this.integrations = [...this.allIntegrations];
        break;
    }
  }

  private loadIntegrations() {
    this.stateService.showSpinner();
    this.distributorOnboardingFacade.getIntegrations();

    this.distributorOnboardingFacade.isLoadIntegrationsFailure$.subscribe((_) => {
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to load integrations.', 'error'));
    });

    this.distributorOnboardingFacade.integrations$.pipe(filter((integrations): integrations is Array<Integration> => !!integrations)).subscribe((integrations) => {
      this.stateService.hideSpinner();

      this.allIntegrations = integrations;
      this.integrations = this.allIntegrations.filter(integration => integration.status !== IntegrationStatusEnum.Completed);

      this.totalOfIntegrations = integrations.length;
      this.totalOfInactiveIntegrations = integrations.filter(integration => integration.status === IntegrationStatusEnum.Completed).length;
      this.totalOfActiveIntegrations = this.totalOfIntegrations - this.totalOfInactiveIntegrations;
    });
  }
}