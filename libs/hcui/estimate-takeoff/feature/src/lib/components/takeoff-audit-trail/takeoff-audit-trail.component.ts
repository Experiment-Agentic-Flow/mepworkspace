import { ChangeDetectionStrategy, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { AuditTrailLoadService, EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { DataGridRegion } from './../../regional-grid-configurations/data-grid-region';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  region: DataGridRegion;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;

  constructor(
    @Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
    private stateService: StateService,
    private auditTrailLoadService: AuditTrailLoadService
  ) {}

  ngOnInit() {
    this.stateService.region$.pipe(takeWhile(() => this.alive)).subscribe(region => {
      this.region = region;
    });

    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.loadTakeoff();
  }

  loadTakeoff() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const options: AspNetData.Options = {
          key: 'id',
          onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
          loadUrl: `${this.env.estimateLineItemURI}/records`,
          deleteUrl: `${this.env.estimateLineItemURI}/records`,
          onRemoved: () => this.onRowRemoved()
        };

        const store = AspNetData.createStore(options);
        const loadFunction = this.auditTrailLoadService.getLoadFunction();

        if (loadFunction !== undefined) {
          store.load = loadFunction;
        }

        this.auditTrail = new DataSource({
          store: store,
          filter: [['estimateId', '=', selectedEstimateId]]
        });
      });
  }

  onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken
    };
    return options;
  }

  onRowRemoved() {
    this.auditTrail.reload();
  }

  ngOnDestroy() {
    this.alive = false;
  }

  get dataGridRegion(): typeof DataGridRegion {
    return DataGridRegion;
  }
}
