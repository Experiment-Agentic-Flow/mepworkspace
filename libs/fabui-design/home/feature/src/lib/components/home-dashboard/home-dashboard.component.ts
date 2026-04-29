import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '@hcworkspace/fabui-design/home/data-access';
import { DashboardMetricsComponent } from '../dashboard-metrics/dashboard-metrics.component';
import { ActiveProjectsSectionComponent } from '../active-projects-section/active-projects-section.component';
import { ActiveWorkPackagesSectionComponent } from '../active-work-packages-section/active-work-packages-section.component';
import { IssuesSectionComponent } from '../issues-section/issues-section.component';

const METRIC_STATUS_MAP: Record<string, string[]> = {
  notReleased: ['Ready'],
  dueThisWeek: ['Ready', 'In Progress', 'At Risk'],
  onHold: ['Hold'],
  overdue: ['Ready', 'In Progress', 'At Risk'],
};

@Component({
  selector: 'fabui-home-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardMetricsComponent,
    ActiveProjectsSectionComponent,
    ActiveWorkPackagesSectionComponent,
    IssuesSectionComponent,
  ],
  templateUrl: './home-dashboard.component.html',
  styleUrls: ['./home-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeDashboardComponent implements OnInit {
  protected dashboardService = inject(DashboardService);
  private router = inject(Router);

  ngOnInit(): void {
    this.dashboardService.loadDashboardData();
  }

  onMetricClick(key: string): void {
    const statuses = METRIC_STATUS_MAP[key];
    if (statuses) {
      this.router.navigate(['/work-packages'], {
        queryParams: { filter: key },
      });
    }
  }
}
