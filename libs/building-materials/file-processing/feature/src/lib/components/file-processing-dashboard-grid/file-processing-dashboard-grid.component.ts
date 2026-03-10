import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxDataGridComponent, DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import {
  FileProcessingJobStatus,
  FileProcessingJobStepName,
  JOB_STATUS_ICON,
  JOB_STATUS_LABEL,
  JOB_PRIORITY_ICON,
  FileProcessingJob,
  JOB_STEP_STATUS_ICON,
  JOB_STEP_NAME_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-file-processing-dashboard-grid',
  imports: [DxDataGridModule, DxTooltipModule],
  templateUrl: './file-processing-dashboard-grid.component.html',
  styleUrls: ['./file-processing-dashboard-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingDashboardGridComponent {
  readonly jobStatusLabel = JOB_STATUS_LABEL;
  readonly jobStatusIcon = JOB_STATUS_ICON;
  readonly FileProcessingJobStatus = FileProcessingJobStatus;

  readonly jobPriorityIcon = JOB_PRIORITY_ICON;

  readonly fileProcessingJobStepName = FileProcessingJobStepName;
  readonly jobStepNameLabel = JOB_STEP_NAME_LABEL;
  readonly jobStepStatusIcon = JOB_STEP_STATUS_ICON;

  readonly files = input<FileProcessingJob[]>([]);

  private readonly dataGrid = viewChild<DxDataGridComponent>('dataGrid');
  private readonly router = inject(Router);

  openMapping(): void {
    this.router.navigate(['/mapping']);
  }

  expandAll(): void {
    this.dataGrid()?.instance.expandAll(0);
  }
}
