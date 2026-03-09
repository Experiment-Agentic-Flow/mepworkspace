import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import {
  JobStatus,
  JOB_STATUS_ICON,
  JOB_STATUS_LABEL,
  JOB_PRIORITY_ICON,
} from '@hcworkspace/building-materials/file-processing/model';
interface FileProcessingJob {
  id: number;
  jobNumber: string;
  manufacturer: string;
  ucc: string;
  country: string;
  fileName: string;
  status: string;
  priority: string;
  priceEffectiveDate: Date | null;
  assignee: string;
  uploadedBy: string;
  uploadedDate: Date;
  lastModifiedDate: Date;
  currency: string | null;
}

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
  readonly JobStatus = JobStatus;

  readonly jobPriorityIcon = JOB_PRIORITY_ICON;

  readonly files: FileProcessingJob[] = [
    {
      id: 1,
      jobNumber: 'JOB-001',
      manufacturer: 'Victaulic',
      ucc: 'UCC-1001',
      country: 'US',
      fileName: 'victaulic_pricing_q1.xlsx',
      status: 'completed',
      priority: 'High',
      priceEffectiveDate: new Date('2026-04-01'),
      assignee: 'John Smith',
      uploadedBy: 'Jane Doe',
      uploadedDate: new Date('2026-03-01'),
      lastModifiedDate: new Date('2026-03-03'),
      currency: 'USD',
    },
    {
      id: 2,
      jobNumber: 'JOB-002',
      manufacturer: 'Victaulic',
      ucc: 'UCC-1002',
      country: 'CA',
      fileName: 'victaulic_materials_ca.xlsx',
      status: 'in-progress',
      priority: 'Medium',
      priceEffectiveDate: new Date('2026-04-15'),
      assignee: 'John Smith',
      uploadedBy: 'John Smith',
      uploadedDate: new Date('2026-03-02'),
      lastModifiedDate: new Date('2026-03-04'),
      currency: 'CAD',
    },
    {
      id: 3,
      jobNumber: 'JOB-003',
      manufacturer: 'Victaulic',
      ucc: 'UCC-1003',
      country: 'GB',
      fileName: 'victaulic_pricing_uk.xlsx',
      status: 'terminated',
      priority: 'Low',
      priceEffectiveDate: null,
      assignee: 'Alice Brown',
      uploadedBy: 'Alice Brown',
      uploadedDate: new Date('2026-03-03'),
      lastModifiedDate: new Date('2026-03-03'),
      currency: 'GBP',
    },
    {
      id: 4,
      jobNumber: 'JOB-004',
      manufacturer: 'Anvil International',
      ucc: 'UCC-2001',
      country: 'US',
      fileName: 'anvil_q1_2026.xlsx',
      status: 'failed',
      priority: '',
      priceEffectiveDate: new Date('2026-05-01'),
      assignee: 'Bob Wilson',
      uploadedBy: 'Bob Wilson',
      uploadedDate: new Date('2026-03-01'),
      lastModifiedDate: new Date('2026-03-05'),
      currency: 'USD',
    },
    {
      id: 5,
      jobNumber: 'JOB-005',
      manufacturer: 'Anvil International',
      ucc: 'UCC-2002',
      country: 'AU',
      fileName: 'anvil_au_materials.xlsx',
      status: 'in-progress',
      priority: 'Medium',
      priceEffectiveDate: null,
      assignee: 'Carol Lee',
      uploadedBy: 'Carol Lee',
      uploadedDate: new Date('2026-03-04'),
      lastModifiedDate: new Date('2026-03-04'),
      currency: 'AUD',
    },
    {
      id: 6,
      jobNumber: 'JOB-006',
      manufacturer: 'Uponor',
      ucc: 'UCC-3001',
      country: 'DE',
      fileName: 'uponor_pricing_de.xlsx',
      status: 'completed',
      priority: 'High',
      priceEffectiveDate: new Date('2026-06-01'),
      assignee: 'David Kim',
      uploadedBy: 'Jane Doe',
      uploadedDate: new Date('2026-02-28'),
      lastModifiedDate: new Date('2026-03-05'),
      currency: 'EUR',
    },
    {
      id: 7,
      jobNumber: 'JOB-007',
      manufacturer: 'Uponor',
      ucc: 'UCC-3002',
      country: 'US',
      fileName: 'uponor_us_q2.xlsx',
      status: 'terminated',
      priority: 'Low',
      priceEffectiveDate: new Date('2026-07-01'),
      assignee: 'David Kim',
      uploadedBy: 'David Kim',
      uploadedDate: new Date('2026-03-05'),
      lastModifiedDate: new Date('2026-03-05'),
      currency: 'USD',
    },
  ];
}
