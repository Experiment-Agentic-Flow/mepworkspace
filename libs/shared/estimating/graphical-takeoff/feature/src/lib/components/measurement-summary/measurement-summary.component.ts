import { Component, signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-measurement-summary',
  templateUrl: './measurement-summary.component.html',
  styleUrl: './measurement-summary.component.scss',
})
export class MeasurementSummaryComponent {
  readonly areAnyTakeoffAnnotations = signal(true);

  constructor(private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade) {}

  downloadMeasurementSummary() {
    this.sharedGraphicalTakeoffFacade.measurementSummary();
  }

  closeMeasurementSummaryPanel() {
    this.sharedGraphicalTakeoffFacade.toggleIsInAppMeasurementSummaryEnabled(false);
  }
}
