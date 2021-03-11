import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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
  auditTrailLoaded = false;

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
        this.auditTrailLoaded = false;
        this.auditTrail = this.stateService.loadItems(this.auditTrail, accessToken, requestOptions);
        this.auditTrailLoaded = true;
      });

      this.stateService.reloadAuditTrailRequired$.pipe(
        takeWhile(() => this.alive))
        .subscribe(_ => {
        if (this.auditTrailLoaded){
          this.auditTrail.reload();
        }
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
