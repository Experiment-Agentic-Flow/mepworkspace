import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { RequestOptions, FilterOptions } from '@hcworkspace/data-models/estimate-models';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;
  filter: FilterOptions;

  constructor(private stateService: StateService, private estimateLineItemService: EstimateLineItemService) {}

  ngOnInit() {
    this.currencySymbol$ = this.stateService.currencySymbol$;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          filterOptions: this.filter,
        };
        this.auditTrail = this.estimateLineItemService.loadItems(this.auditTrail, accessToken, requestOptions);
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
