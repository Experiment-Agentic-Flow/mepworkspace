import { Component, ChangeDetectionStrategy, input, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ModusWcIcon, ModusWcBadge, ModusWcButton } from '@hcworkspace/fabui-design/ui-components';
import { DashboardProject } from '@hcworkspace/fabui-design/home/data-access';
import { getTextColor } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-active-projects-section',
  standalone: true,
  imports: [CommonModule, DatePipe, ModusWcIcon, ModusWcBadge, ModusWcButton],
  templateUrl: './active-projects-section.component.html',
  styleUrls: ['./active-projects-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActiveProjectsSectionComponent {
  projects = input.required<DashboardProject[]>();
  totalCount = input(0);
  getTextColor = getTextColor;

  private router = inject(Router);

  navigateToProjects(): void {
    this.router.navigate(['/projects']);
  }

  navigateToProject(project: DashboardProject): void {
    this.router.navigate(['/projects', project.slug]);
  }

  navigateToCreateProject(): void {
    this.router.navigate(['/projects/create']);
  }
}
