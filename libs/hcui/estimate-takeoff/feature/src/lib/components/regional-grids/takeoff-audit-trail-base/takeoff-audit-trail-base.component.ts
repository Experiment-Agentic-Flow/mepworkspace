import { getCurrencySymbol } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { GridConfig } from '../../../models/grid-config';
@Component({
  selector: 'mep-takeoff-audit-trail-base',
  templateUrl: './takeoff-audit-trail-base.component.html',
  styleUrls: ['./takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailBaseComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  gridConfig: GridConfig;
  dataSource;

  constructor(protected estimatesFacade: EstimatesFacade) {}

  ngOnInit() {
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
