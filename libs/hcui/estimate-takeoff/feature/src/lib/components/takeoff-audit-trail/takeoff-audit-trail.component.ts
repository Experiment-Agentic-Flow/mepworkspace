import { FilterOptions } from './../../../../../data-access/src/lib/models/filterOptions';
import { ChangeDetectionStrategy, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { EstimateLineItemService, EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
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
  filter: FilterOptions;

  constructor(
    @Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService
  ) { }

  ngOnInit() {
    this.stateService.region$.pipe(takeWhile(() => this.alive)).subscribe(region => {
      this.region = region;
    });

    this.currencySymbol$ = this.stateService.currencySymbol$;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = <any>{
          estimateId: selectedEstimateId
        }
        this.auditTrail = this.estimateLineItemService.loadTakeoff(this.auditTrail, accessToken, this.filter);
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  get dataGridRegion(): typeof DataGridRegion {
    return DataGridRegion;
  }
}
