import CustomStore from 'devextreme/data/custom_store';
import { getCurrencySymbol } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimateTakeoffService, StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable, of, scheduled } from 'rxjs';
import { map, switchMap, takeWhile } from 'rxjs/operators';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss']
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: CustomStore;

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
      this.stateService.selectedEstimateId$,
      this.stateService.accessToken$
    ])
      .pipe(
        takeWhile(() => this.alive),
        switchMap(([selectedPhysicalDrawingId, selectedDrawingId, selectedEstimateId, accessToken]) => {
          const options: AspNetData.Options = {
            key: 'id',
            onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken)
          };

          if (selectedPhysicalDrawingId) {
            options.loadUrl = this.estimateTakeoffService.getTakeoffServiceUrl(selectedPhysicalDrawingId);
          } else if (selectedDrawingId) {
            options.loadUrl = this.estimateTakeoffService.getTakeoffServiceUrl(selectedDrawingId);
          } else {
            options.loadUrl = this.estimateTakeoffService.getTakeoffServiceUrl(selectedEstimateId);
          }

          return of(options);
        })
      )
      .subscribe((options: AspNetData.Options) => {
        this.auditTrail = AspNetData.createStore(options);
      });
  }

  onBeforeSend(method: any, options: any, accessToken: string): any {
    return (options.headers = {
      Authorization: accessToken,
      'Content-type': 'application/json'
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
