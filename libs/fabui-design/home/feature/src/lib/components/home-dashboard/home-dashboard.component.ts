import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { canOpenWorkPackageFocusView } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  findRuntimeModelKeyForWorkPackageId,
  WpFocusContextService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { DashboardService, DashboardWorkPackage } from '@hcworkspace/fabui-design/home/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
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
  private wpFocusContext = inject(WpFocusContextService);
  private toastService = inject(MepToastService);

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

  onActiveWorkPackageClick(wp: DashboardWorkPackage): void {
    if (!canOpenWorkPackageFocusView(wp, findRuntimeModelKeyForWorkPackageId(wp.id))) {
      return;
    }
    const parent = this.dashboardService.resolveWpFocusParent(wp.projectId);
    this.wpFocusContext.navigateWorkPackageToFocusPage(wp, parent, this.router, this.toastService);
  }
}
