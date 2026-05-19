import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardIssue } from '@hcworkspace/fabui-design/home/data-access';

@Component({
  selector: 'fabui-issues-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './issues-section.component.html',
  styleUrls: ['./issues-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuesSectionComponent {
  /** Retained for dashboard compatibility; content is a prototype placeholder. */
  issues = input.required<DashboardIssue[]>();
  loading = input(false);
}
