import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { canOpenWorkPackageFocusView } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  findRuntimeModelKeyForWorkPackageId,
  findSeedForWorkPackageId,
  WpFocusContextService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { DashboardService, DashboardWorkPackage } from '@hcworkspace/fabui-design/home/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DashboardMetricsComponent } from '../dashboard-metrics/dashboard-metrics.component';
import { ActiveProjectsSectionComponent } from '../active-projects-section/active-projects-section.component';
import { ActiveWorkPackagesSectionComponent } from '../active-work-packages-section/active-work-packages-section.component';
import { IssuesSectionComponent } from '../issues-section/issues-section.component';

const METRIC_STATUS_MAP: Record<string, string[]> = {
  notReleased: ['Ready for Fab'],
  dueThisWeek: ['Ready for Fab', 'Released to Shop', 'In Progress'],
  onHold: [],
  overdue: ['Ready for Fab', 'Released to Shop', 'In Progress'],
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
  private featureVisibility = inject(FeatureVisibilityService);
  readonly showHomeStats = this.featureVisibility.isVisible('homeStats');
  readonly showHomeActiveProjects = this.featureVisibility.isVisible('homeActiveProjects');
  readonly showHomeActiveWorkPackages = this.featureVisibility.isVisible('homeActiveWorkPackages');
  readonly showHomeIssuesWidget = this.featureVisibility.isVisible('homeIssuesWidget');
  readonly showHomeIssuesContent = this.featureVisibility.isVisible('homeIssuesContent');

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
    if (!this.featureVisibility.isVisible('focus')()) {
      this.toastService.info('Focus workflow is hidden in the current visibility profile');
      return;
    }

    if (
      !canOpenWorkPackageFocusView(
        wp,
        findRuntimeModelKeyForWorkPackageId(wp.id),
        findSeedForWorkPackageId(wp.id) != null
      )
    ) {
      return;
    }
    const parent = this.dashboardService.resolveWpFocusParent(wp.projectId);
    this.wpFocusContext.navigateWorkPackageToFocusPage(wp, parent, this.router, this.toastService, {
      commands: ['/home'],
    });
  }
}
