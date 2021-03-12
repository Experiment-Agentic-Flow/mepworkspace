import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Observable } from 'rxjs';
import { filter, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { RequestOptions, FilterOptions } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-graphical-takeoff-audit-trail',
  templateUrl: './graphical-takeoff-audit-trail.component.html',
  styleUrls: ['./graphical-takeoff-audit-trail.component.scss']
})
export class GraphicalTakeoffAuditTrailComponent implements OnInit {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;
  filter: FilterOptions;

  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.currencySymbol$ = this.stateService.currencySymbol$;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$ ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          filterOptions: this.filter,
        };
        this.auditTrail = this.stateService.loadItems(this.auditTrail, accessToken, requestOptions);
      });

      this.stateService.reloadAuditTrailRequired$.pipe(
        takeWhile(() => this.alive),
        filter((reload) => reload))
        .subscribe(_ => {
          this.auditTrail.reload();
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
