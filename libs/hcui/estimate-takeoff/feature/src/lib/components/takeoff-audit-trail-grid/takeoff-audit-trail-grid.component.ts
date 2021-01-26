import { ChangeDetectionStrategy, Component, Inject, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxLookupOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { AuditTrailLoadService, EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable, Subject, BehaviorSubject } from 'rxjs';
import { delayWhen, filter, map, takeWhile } from 'rxjs/operators';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';

import * as $ from 'jquery';

@Component({
  selector: 'mep-takeoff-audit-trail-grid',
  templateUrl: './takeoff-audit-trail-grid.component.html',
  styleUrls: ['./takeoff-audit-trail-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffAuditTrailGridComponent implements OnInit {
  isAlive = true;
  gridOptions: MEPGridOptions;

  @Input() dataSource: DataSource;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  private readonly keyFieldName = 'id';
  private isUpdating$ = new BehaviorSubject(false);

  constructor(
    @Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
    private stateService: StateService,
    private auditTrailLoadService: AuditTrailLoadService,
    private gridConfigFactory: TakeoffAuditTrailGridConfigFactory,
    // private summaryFacade: SummaryFacade,
    private translocoService: TranslocoService,
    private router: Router
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  ngOnInit() {
    this.buildDataSource();
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText1')} `);

      const takeoffLink = document.createElement('a');
      takeoffLink.id = 'noDataSpanTakeoffLink';
      takeoffLink.style.cursor = 'pointer';
      takeoffLink.style.fontWeight = 'bold';
      takeoffLink.href = 'javascript:;';
      takeoffLink.append(`${this.translocoService.translate('newSummary.grid.noDataTextNavigateLink')} `);
      takeoffLink.onclick = () => {
        this.router.navigate(['/takeoff']);
      };
      replaceNoDataSpan.append(takeoffLink);

      replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText2')}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  private buildDataSource() {
    this.gridOptions.dataSource = this.dataSource;
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
