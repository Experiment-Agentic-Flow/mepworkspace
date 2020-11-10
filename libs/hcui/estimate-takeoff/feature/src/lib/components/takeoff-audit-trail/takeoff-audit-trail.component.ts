import { Component, OnDestroy, OnInit } from '@angular/core';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss']
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  isNaMechanicalGrid: boolean;
  isNAElectricalGrid: boolean;
  isUKGrid: boolean;
  isCHGrid: boolean;

  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.stateService.isNAMechanicalGrid$.pipe(takeWhile(() => this.alive)).subscribe(isNaMechanicalGrid => {
      this.isNaMechanicalGrid = isNaMechanicalGrid;
    });

    this.stateService.isNAElectricalGrid$.pipe(takeWhile(() => this.alive)).subscribe(isNAElectricalGrid => {
      this.isNAElectricalGrid = isNAElectricalGrid;
    });

    this.stateService.isUkGrid$.pipe(takeWhile(() => this.alive)).subscribe(isUKLicense => {
      this.isUKGrid = isUKLicense;
    });

    this.stateService.isCHGrid$.pipe(takeWhile(() => this.alive)).subscribe(isCHLicense => {
      this.isCHGrid = isCHLicense;
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
