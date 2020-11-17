import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { AuditTrailRecord } from './../../../../../../../data-models/estimate-models/src/lib/models/takeoff/takeoffObjects';
import { getCurrencySymbol } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';

@Component({

  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss']
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  showDeleteButton =true;
  selectedEstimateId$: Observable<string>;
  selectedEstimateId='';
  constructor(private estimatesFacade: EstimatesFacade, private estimateTakeoffFacade: EstimateTakeoffFacade) {}

  ngOnInit() {
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.estimatesFacade.selectedEstimateId$.pipe(takeWhile(() => this.alive))
    .subscribe(selectedEstimateId => {
      this.selectedEstimateId =selectedEstimateId;
    });

  }

  deleteSelectedRow(){
    this.estimateTakeoffFacade.deleteTakeoff(
      this.selectedEstimateId,
      "Id"
    );
  }
  onSelectionChanged(e) {
    this.showDeleteButton =true;

  }

  onToolbarPreparing(e) {
    const items: [{ location: string, template: string, name?: string, click?: any }] = e.toolbarOptions.items;

      items.unshift(
          {
          location: 'before',
          template: 'deteleButtonTemplate'
        }
      );
    }

  ngOnDestroy() {
    this.alive = false;
  }
}
