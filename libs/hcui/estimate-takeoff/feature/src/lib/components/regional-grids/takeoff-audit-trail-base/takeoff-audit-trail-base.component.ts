import { getCurrencySymbol } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { GridConfig } from '../../../models/grid-config';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';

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

  constructor(
    public estimatesFacade: EstimatesFacade,
    public dataGridConfigFactory: DataGridConfigFactory,
    public translocoService: TranslocoService
  ) {}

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
