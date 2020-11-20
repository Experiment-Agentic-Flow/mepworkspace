import { getCurrencySymbol } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { EstimateTakeoffConfig, StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'hcworkspace-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;
  selectedItemKeys: any[] = [];
  showDeleteButton = false;
  @ViewChild('takeoffAuditTrailGrid') takeoffAuditTrailGrid;

  constructor(
    @Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
    private stateService: StateService,
    private ref: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.currencySymbol$ = this.stateService.currency$.pipe(
      takeWhile(() => this.alive),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.loadTakeoff();
  }

  loadTakeoff() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const options: AspNetData.Options = {
          key: 'id',
          onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
          loadUrl: `${this.env.estimateLineItemURI}/records`,
          deleteUrl: `${this.env.estimateLineItemURI}/records/${selectedEstimateId}/`,
          onRemoved: () => this.onRowRemoved()
        };

        this.auditTrail = new DataSource({
          store: AspNetData.createStore(options),
          filter: [['estimateId', '=', selectedEstimateId]]
        });
      });
  }

  onBeforeSend(method: any, options: any, accessToken: string): any {
    if (options.method && options.method.toUpperCase() === 'DELETE') {
      options.url = options.url + options.data.key;
    }

    options.headers = {
      Authorization: accessToken,
      'Content-type': 'application/json'
    };
    return options;
  }

  onToolbarPreparing(e) {
    const items: [{ location: string; template: string; name?: string; click?: any }] = e.toolbarOptions.items;

    items.unshift({
      location: 'before',
      template: 'deteleButtonTemplate'
    });
  }

  onRowRemoved() {
    this.takeoffAuditTrailGrid.instance.refresh();
  }

  onSelectionChanged(e) {
    if (e.selectedRowKeys.length > 0) {
      this.showDeleteButton = true;
      this.selectedItemKeys = e.selectedRowKeys;
      this.ref.detectChanges();
    }
  }

  deleteSelectedRow() {
    this.auditTrail.store().remove(this.selectedItemKeys[0]);
    this.selectedItemKeys = [];
    this.showDeleteButton = false;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
