import { getCurrencySymbol } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuditTrailRecord, TakeoffView } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffService, StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, switchMap, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss']
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: AuditTrailRecord[];

  constructor(private stateService: StateService, private estimateTakeoffService: EstimateTakeoffService) {}

  ngOnInit() {
    this.currencySymbol$ = this.stateService.currency$.pipe(
      takeWhile(() => this.alive),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.loadTakeoff();
  }

  loadTakeoff() {
    combineLatest([
      this.stateService.selectedPhysicalDrawingId$,
      this.stateService.selectedDrawingId$,
      this.stateService.selectedEstimateId$
    ])
      .pipe(
        takeWhile(() => this.alive),
        switchMap(([selectedPhysicalDrawingId, selectedDrawingId, selectedEstimateId]) => {
          if (selectedPhysicalDrawingId) {
            return this.estimateTakeoffService.getTakeoff(selectedPhysicalDrawingId);
          } else if (selectedDrawingId) {
            return this.estimateTakeoffService.getTakeoff(selectedDrawingId);
          } else {
            return this.estimateTakeoffService.getTakeoff(selectedEstimateId);
          }
        })
      )
      .subscribe((takeoffView: TakeoffView) => {
        this.auditTrail = this.parseTakeoffAuditTrail(takeoffView.takeoffRecords);
      });
  }

  private parseTakeoffAuditTrail(takeoffRecords: string[]) {
    const auditTrailData: AuditTrailRecord[] = [];
    if (takeoffRecords) {
      takeoffRecords.forEach(rec => {
        auditTrailData.push(JSON.parse(rec));
      });
    }
    return auditTrailData;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
