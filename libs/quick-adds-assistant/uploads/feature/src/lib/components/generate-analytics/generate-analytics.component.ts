import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-generate-analytics',
  templateUrl: './generate-analytics.component.html',
  styleUrls: ['./generate-analytics.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GenerateAnalyticsComponent {
  @Input() hasSelectedReports: boolean;
  @Input() analyticsGeneratingInProgress: boolean;
  @Output() generate: EventEmitter<void> = new EventEmitter<void>();

  generateAnalytics(): void {
    this.generate.emit();
  }
}
