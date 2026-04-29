import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIcon } from '@hcworkspace/fabui-design/ui-components';
import { DashboardMetrics } from '@hcworkspace/fabui-design/home/data-access';

interface MetricCard {
  label: string;
  key: keyof DashboardMetrics;
  icon: string;
  colorClass: string;
}

const METRIC_CARDS: MetricCard[] = [
  { label: 'WPs Due This Week', key: 'dueThisWeek', icon: 'calendar', colorClass: 'warning' },
  { label: 'WPs On Hold', key: 'onHold', icon: 'pause_circle', colorClass: 'hold' },
  { label: 'WPs Overdue', key: 'overdue', icon: 'warning', colorClass: 'overdue' },
  { label: 'WPs Not Released', key: 'notReleased', icon: 'upload', colorClass: 'info' },
];

@Component({
  selector: 'fabui-dashboard-metrics',
  standalone: true,
  imports: [CommonModule, ModusWcIcon],
  templateUrl: './dashboard-metrics.component.html',
  styleUrls: ['./dashboard-metrics.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardMetricsComponent {
  metrics = input.required<DashboardMetrics>();
  metricClick = output<string>();

  readonly metricCards = METRIC_CARDS;

  onCardClick(card: MetricCard): void {
    this.metricClick.emit(String(card.key));
  }
}
