import { Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import {
  FileProcessingJobStatus,
  JOB_STATUS_ICON,
  JOB_STATUS_LABEL,
  JOB_PRIORITY_ICON,
  FileProcessingJob,
} from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-file-processing-dashboard-grid',
  imports: [DxDataGridModule],
  templateUrl: './file-processing-dashboard-grid.component.html',
  styleUrls: ['./file-processing-dashboard-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingDashboardGridComponent {
  readonly jobStatusLabel = JOB_STATUS_LABEL;
  readonly jobStatusIcon = JOB_STATUS_ICON;
  readonly FileProcessingJobStatus = FileProcessingJobStatus;

  readonly jobPriorityIcon = JOB_PRIORITY_ICON;

  readonly files = input<FileProcessingJob[]>([]);
}
