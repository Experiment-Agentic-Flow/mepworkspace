import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { GridConfig } from '../../../models/grid-config';
@Component({
  selector: 'mep-takeoff-audit-trail-base',
  templateUrl: './takeoff-audit-trail-base.component.html',
  styleUrls: ['./takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailBaseComponent implements OnInit, OnDestroy {
  alive = true;

  @Input() currencySymbol: string;
  @Input() dataSource: any;

  gridConfig: GridConfig;

  constructor() {}

  ngOnInit() {}

  ngOnDestroy() {
    this.alive = false;
  }
}
