import { filter } from 'rxjs/operators';
import CustomStore from 'devextreme/data/custom_store';
import { getCurrencySymbol } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { EstimateTakeoffService, StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable, of, scheduled } from 'rxjs';
import { map, switchMap, takeWhile } from 'rxjs/operators';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;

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
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(
        takeWhile(() => this.alive)
      )
      .subscribe(([selectedEstimateId, accessToken]) => {
        const options: AspNetData.Options = {
          key: 'id',
          onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
          loadUrl: this.estimateTakeoffService.getTakeoffServiceUrl()
        };

        this.auditTrail = new DataSource({
          store: AspNetData.createStore(options),
          filter: [["estimateId", "=", selectedEstimateId]]
        });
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
