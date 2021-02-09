import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { EstimateLineItemService, FilterOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  region: ContentViewType;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;
  filter: FilterOptions;

  constructor(private stateService: StateService, private estimateLineItemService: EstimateLineItemService) {}

  ngOnInit() {
    this.stateService.region$.pipe(takeWhile(() => this.alive)).subscribe((region) => {
      this.region = region;
    });

    this.currencySymbol$ = this.stateService.currencySymbol$;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        this.auditTrail = this.estimateLineItemService.loadItems(this.auditTrail, accessToken, this.filter);
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  get contentViewType(): typeof ContentViewType {
    return ContentViewType;
  }
}
