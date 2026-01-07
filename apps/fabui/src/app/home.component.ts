import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcBadge, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';

// ==================== INTERFACES ====================

interface DashboardStats {
  activeWorkPackages: number;
  totalWorkPackages: number;
  weekChange: number;
  fabricationProgress: number;
  progressChange: number;
  workPackagesOnHold: number;
}

interface ProjectProgress {
  id: string;
  name: string;
  progress: number;
  color: string;
}

interface WorkPackageStatusData {
  inProgress: number;
  notStarted: number;
  completed: number;
  onHold: number;
  delayed: number;
  total: number;
}

interface DepartmentProgress {
  name: string;
  hoursSpent: number;
  maxHours: number;
  workCompleted: number;
  color: string;
  bgColor: string;
  status: 'critical' | 'on-target' | 'warning';
  statusLabel: string;
}

interface WorkflowStep {
  name: string;
  status: 'completed' | 'active' | 'pending';
  stepNumber?: number;
}

interface WorkPackageActivity {
  id: string;
  name: string;
  project: string;
  dueDate: string;
  status: string;
  statusColor: string;
  workflowSteps: WorkflowStep[];
  hoursCompleted: number;
  totalHours: number;
  personnel: { initials: string; color: string }[];
  rowColor: string;
}

interface Alert {
  id: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  assignedTo: string;
}

@Component({
  selector: 'fabui-home',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcButton,
    ModusWcBadge,
    ModusWcProgress,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  // Dashboard Stats
  stats = signal<DashboardStats>({
    activeWorkPackages: 24,
    totalWorkPackages: 39,
    weekChange: 2,
    fabricationProgress: 68,
    progressChange: 4,
    workPackagesOnHold: 6,
  });

  // Project Progress
  projectsProgress = signal<ProjectProgress[]>([
    { id: '1', name: 'Alpha Building', progress: 32, color: '#57e564' },
    { id: '2', name: 'Beta Building', progress: 72, color: '#3af5d8' },
    { id: '3', name: 'Gamma Building', progress: 86, color: '#e6da58' },
  ]);

  // Work Package Status (Donut Chart Data)
  workPackageStatus = signal<WorkPackageStatusData>({
    inProgress: 16,
    notStarted: 5,
    completed: 8,
    onHold: 6,
    delayed: 4,
    total: 39,
  });

  // Department Performance
  departmentPerformance = signal<DepartmentProgress[]>([
    {
      name: 'Processing',
      hoursSpent: 60,
      maxHours: 80,
      workCompleted: 30,
      color: '#f9f0c2',
      bgColor: 'rgba(249, 240, 194, 0.3)',
      status: 'critical',
      statusLabel: 'Low on planned hours',
    },
    {
      name: 'Assembly',
      hoursSpent: 34,
      maxHours: 70,
      workCompleted: 52,
      color: '#bfe3f7',
      bgColor: 'rgba(191, 227, 247, 0.3)',
      status: 'on-target',
      statusLabel: 'On Target',
    },
    {
      name: 'QA',
      hoursSpent: 19,
      maxHours: 40,
      workCompleted: 45,
      color: '#e2c0f8',
      bgColor: 'rgba(226, 192, 248, 0.3)',
      status: 'on-target',
      statusLabel: 'On Target',
    },
    {
      name: 'Staging',
      hoursSpent: 57,
      maxHours: 70,
      workCompleted: 83,
      color: '#c5f7c0',
      bgColor: 'rgba(197, 247, 192, 0.3)',
      status: 'warning',
      statusLabel: 'Risk meeting deadline',
    },
  ]);

  // Activity Filter
  activeFilter = signal<string>('all');
  activityFilters = ['All Activity', 'Processing', 'Assembly', 'QA', 'Staging'];

  // Shop Floor Activity
  workPackageActivities = signal<WorkPackageActivity[]>([
    {
      id: 'WP-001',
      name: 'WP-001',
      project: 'Gamma Building',
      dueDate: '28/07/2025',
      status: 'In Fabrication',
      statusColor: '#cffafe',
      workflowSteps: [
        { name: 'Processing', status: 'completed' },
        { name: 'Assembly', status: 'active', stepNumber: 2 },
        { name: 'QA', status: 'pending', stepNumber: 3 },
        { name: 'Staging', status: 'pending', stepNumber: 4 },
      ],
      hoursCompleted: 43,
      totalHours: 48,
      personnel: [
        { initials: 'M', color: '#6366f1' },
        { initials: 'S', color: '#8b5cf6' },
        { initials: 'R', color: '#8b5cf6' },
        { initials: '+2', color: '#64748b' },
      ],
      rowColor: '#fffde5',
    },
    {
      id: 'WP-055',
      name: 'WP-055',
      project: 'Alpha Building',
      dueDate: '04/08/2025',
      status: 'In Fabrication',
      statusColor: '#cffafe',
      workflowSteps: [
        { name: 'Processing', status: 'completed' },
        { name: 'Assembly', status: 'completed' },
        { name: 'QA', status: 'active', stepNumber: 3 },
        { name: 'Staging', status: 'pending', stepNumber: 4 },
      ],
      hoursCompleted: 92,
      totalHours: 96,
      personnel: [
        { initials: 'M', color: '#6366f1' },
        { initials: 'R', color: '#8b5cf6' },
      ],
      rowColor: '#dfffe2',
    },
    {
      id: 'WP-032',
      name: 'WP-032',
      project: 'Beta Building',
      dueDate: '11/08/2025',
      status: 'In Fabrication',
      statusColor: '#cffafe',
      workflowSteps: [
        { name: 'Processing', status: 'completed' },
        { name: 'Assembly', status: 'completed' },
        { name: 'QA', status: 'completed' },
        { name: 'Staging', status: 'active', stepNumber: 4 },
      ],
      hoursCompleted: 70,
      totalHours: 72,
      personnel: [
        { initials: 'M', color: '#6366f1' },
        { initials: 'S', color: '#8b5cf6' },
      ],
      rowColor: '#e5fffb',
    },
  ]);

  // Alerts
  alerts = signal<Alert[]>([
    {
      id: '1',
      priority: 'high',
      title: 'Material Shortage',
      description: 'WP-3245: Missing 4" pipe fittings (12 units)',
      assignedTo: 'Jennifer Davis',
    },
    {
      id: '2',
      priority: 'high',
      title: 'Quality Check Required',
      description: 'WP-3245: Pipe section P-455 ready for inspection',
      assignedTo: 'Michael Johnson',
    },
    {
      id: '3',
      priority: 'medium',
      title: 'Equipment Maintenance',
      description: 'Welding Bay 2 scheduled for maintenance at 2:00 PM',
      assignedTo: 'David Brown',
    },
    {
      id: '4',
      priority: 'medium',
      title: 'Equipment Maintenance',
      description: 'Welding Bay 2 scheduled for maintenance at 2:00 PM',
      assignedTo: 'David Brown',
    },
    {
      id: '5',
      priority: 'medium',
      title: 'Equipment Maintenance',
      description: 'Welding Bay 2 scheduled for maintenance at 2:00 PM',
      assignedTo: 'David Brown',
    },
  ]);

  // Computed values
  highPriorityCount = computed(() => this.alerts().filter(a => a.priority === 'high').length);

  activeWorkPackagesProgress = computed(() => {
    const stats = this.stats();
    return (stats.activeWorkPackages / stats.totalWorkPackages) * 100;
  });

  fabricationProgressWidth = computed(() => {
    return this.stats().fabricationProgress;
  });

  ngOnInit(): void {
    // Data could be loaded from a facade/service here
    // For now, using mock data defined above
  }

  setFilter(filter: string): void {
    this.activeFilter.set(filter.toLowerCase().replace(' ', '-'));
  }

  isActiveFilter(filter: string): boolean {
    const normalized = filter.toLowerCase().replace(' ', '-');
    return this.activeFilter() === normalized || (this.activeFilter() === 'all' && filter === 'All Activity');
  }

  viewWorkPackage(wp: WorkPackageActivity): void {
    // Navigate to work package detail
  }

  // Calculate donut chart segments
  getDonutSegments(): { offset: number; length: number; color: string }[] {
    const status = this.workPackageStatus();
    const total = status.total;
    const circumference = 2 * Math.PI * 90; // radius = 90
    
    const segments = [
      { value: status.inProgress, color: '#3b82f6' },
      { value: status.notStarted, color: '#10b981' },
      { value: status.completed, color: '#22c55e' },
      { value: status.onHold, color: '#f59e0b' },
      { value: status.delayed, color: '#ef4444' },
    ];

    let currentOffset = 0;
    return segments.map(seg => {
      const length = (seg.value / total) * circumference;
      const result = {
        offset: currentOffset,
        length,
        color: seg.color,
      };
      currentOffset += length;
      return result;
    });
  }
}
