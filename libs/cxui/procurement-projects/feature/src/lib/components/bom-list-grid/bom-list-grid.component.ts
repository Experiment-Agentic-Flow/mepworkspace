import { Component, OnDestroy, OnInit } from '@angular/core';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { BomListGridConfig } from './configuration/bom-list-grid-config';

@Component({
  selector: 'mep-cxui-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
})
export class BomListGridComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: BomListGridConfig,
    private translocoService: TranslocoService,
    private cxuiProjectsFacade: CxuiProjectsFacade
  ) {}

  ngOnInit(): void {
    this.cxuiProjectsFacade.loadBoms();
    this.setupGridOptions();
    this.setupDatasource();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
  }

  setupDatasource(): void {
    this.cxuiProjectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((boms) => {
      this.gridOptions.dataSource = boms;
    });
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(
        `${this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.noData')}`
      );

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
