import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIcon, ModusWcBadge } from '@hcworkspace/fabui-design/ui-components';
import { isPastDue } from '@hcworkspace/fabui-design/shared/util';
import { DashboardIssue, PRIORITY_CONFIG, ISSUE_STATUS_DISPLAY } from '@hcworkspace/fabui-design/home/data-access';

@Component({
  selector: 'fabui-issues-section',
  standalone: true,
  imports: [CommonModule, ModusWcIcon, ModusWcBadge],
  templateUrl: './issues-section.component.html',
  styleUrls: ['./issues-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuesSectionComponent {
  issues = input.required<DashboardIssue[]>();
  loading = input(false);
  contentEnabled = input(true);

  readonly priorityConfig = PRIORITY_CONFIG;
  readonly statusDisplay = ISSUE_STATUS_DISPLAY;

  isOverdue(issue: DashboardIssue): boolean {
    return isPastDue(issue.dueDate) && issue.status !== 'RESOLVED' && issue.status !== 'CLOSED';
  }
}
