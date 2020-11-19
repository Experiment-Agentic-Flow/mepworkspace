import { Observable } from 'rxjs';
import { DataGridRegion } from './../../regional-grid-configurations/data-grid-region';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss']
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  region: DataGridRegion;
  currencySymbol$: Observable<string>;

  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.stateService.region$.pipe(takeWhile(() => this.alive)).subscribe(region => {
      this.region = region;
    });

    this.currencySymbol$ = this.stateService.currencySymbol$;
  }

  ngOnDestroy() {
    this.alive = false;
  }

  get dataGridRegion(): typeof DataGridRegion {
    return DataGridRegion;
  }
}
