import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal, inject } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

interface ProjectData {
  id: number;
  name: string;
  project: string;
  status: string;
  progress: number;
  assy: number;
  startDate: Date;
  dueDate: Date;
  tags: string[];
  activeWorkers: { name: string; initials: string }[];
}

@Component({
  selector: 'fabui-learning-mike-test-comp4',
  standalone: true,
  imports: [CommonModule, DxDataGridModule],
  templateUrl: './mike-test-comp4.component.html',
  styleUrls: ['./mike-test-comp4.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MikeTestComp4Component {
  // Feature Flag
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_Dev_TestPage4: Feature flag for test page 4 visibility
   */
  showTestPage = this.featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage4');
  
  dataSource = signal<ProjectData[]>([
    {
      id: 1,
      name: 'WP-055',
      project: 'Building A Construction',
      status: 'In Progress',
      progress: 75,
      assy: 123,
      startDate: new Date('2024-01-15'),
      dueDate: new Date('2024-03-15'),
      tags: ['High Priority', 'Electrical'],
      activeWorkers: [
        { name: 'John Smith', initials: 'JS' },
        { name: 'Jane Doe', initials: 'JD' },
      ],
    },
    {
      id: 2,
      name: 'WP-033',
      project: 'Office Complex B',
      status: 'Completed',
      progress: 100,
      assy: 678,
      startDate: new Date('2024-02-01'),
      dueDate: new Date('2024-04-01'),
      tags: ['Completed', 'HVAC'],
      activeWorkers: [{ name: 'Mike Johnson', initials: 'MJ' }],
    },
    {
      id: 3,
      name: 'WP-056',
      project: 'Warehouse C',
      status: 'Pending',
      progress: 25,
      assy: 111,
      startDate: new Date('2024-03-01'),
      dueDate: new Date('2024-05-01'),
      tags: ['Low Priority', 'Plumbing', 'Review'],
      activeWorkers: [
        { name: 'Sarah Wilson', initials: 'SW' },
        { name: 'Tom Brown', initials: 'TB' },
        { name: 'Lisa Davis', initials: 'LD' },
      ],
    },
    {
      id: 4,
      name: 'WP-057',
      project: 'Warehouse C',
      status: 'On Hold',
      progress: 50,
      assy: 222,
      startDate: new Date('2024-01-20'),
      dueDate: new Date('2024-04-20'),
      tags: ['On Hold', 'Electrical', 'Urgent'],
      activeWorkers: [{ name: 'Alex Rodriguez', initials: 'AR' }],
    },
  ]);

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'success';
      case 'in progress':
        return 'primary';
      case 'pending':
        return 'warning';
      case 'on hold':
        return 'danger';
      default:
        return 'secondary';
    }
  }

  // Use this if we want to set progress bar color based on its value
  getProgressColor(progress: number): string {
    if (progress >= 80) return 'success';
    if (progress >= 50) return 'primary';
    if (progress >= 25) return 'warning';
    return 'danger';
  }

  getTagColor(tag: string): string {
    switch (tag.toLowerCase()) {
      case 'high priority':
      case 'urgent':
        return 'lightsalmon';
      default:
        return 'powderblue';
    }
  }
}
