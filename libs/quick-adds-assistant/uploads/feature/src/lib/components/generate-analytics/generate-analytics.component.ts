import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-generate-analytics',
  templateUrl: './generate-analytics.component.html',
  styleUrls: ['./generate-analytics.component.scss'],
  standalone: false,
})
export class GenerateAnalyticsComponent {
  @Input() hasSelectedReports: boolean;

  // generateAnalytics() {
  //   // Logic to generate analytics
  // }
}
