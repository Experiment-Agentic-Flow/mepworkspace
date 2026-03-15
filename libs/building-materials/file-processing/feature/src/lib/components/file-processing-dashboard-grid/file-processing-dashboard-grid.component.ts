import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxDataGridComponent, DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import {
  FileJobStatus,
  FileJobStepName,
  FILE_JOB_STATUS_ICON,
  FILE_JOB_STATUS_LABEL,
  FILE_JOB_PRIORITY_ICON,
  FileJob,
  FILE_JOB_STEP_STATUS_ICON,
  FILE_JOB_STEP_NAME_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-file-processing-dashboard-grid',
  imports: [DxDataGridModule, DxTooltipModule],
  templateUrl: './file-processing-dashboard-grid.component.html',
  styleUrls: ['./file-processing-dashboard-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingDashboardGridComponent {
  readonly fileJobStatusLabel = FILE_JOB_STATUS_LABEL;
  readonly fileJobStatusIcon = FILE_JOB_STATUS_ICON;
  readonly FileJobStatus = FileJobStatus;

  readonly fileJobPriorityIcon = FILE_JOB_PRIORITY_ICON;

  readonly fileJobStepName = FileJobStepName;
  readonly fileJobStepNameLabel = FILE_JOB_STEP_NAME_LABEL;
  readonly fileJobStepStatusIcon = FILE_JOB_STEP_STATUS_ICON;

  readonly files = input<FileJob[]>([]);

  private readonly dataGrid = viewChild<DxDataGridComponent>('dataGrid');
  private readonly router = inject(Router);

  openMapping(): void {
    this.router.navigate(['/mapping']);
  }

  expandAll(): void {
    this.dataGrid()?.instance.expandAll(0);
  }

  openStep(fileId: string = '1'): void {
    this.router.navigate(['/file-processing', fileId, 'mapping']);
  }
}
