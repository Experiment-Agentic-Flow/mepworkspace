import { Component } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-measurement-summary',
  templateUrl: './measurement-summary.component.html',
  styleUrl: './measurement-summary.component.scss',
})
export class MeasurementSummaryComponent {
  constructor(private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade) {}

  closeMeasurementSummaryPanel() {
    this.sharedGraphicalTakeoffFacade.toggleIsInAppMeasurementSummaryEnabled(false);
  }
}
