import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { projects-desktop-betaProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';
import { BomModel } from '@hcworkspace/projects-desktop-beta/ui/model';

@Component({
  selector: 'mep-projects-desktop-beta-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
})
export class BomListGridComponent implements OnInit, OnDestroy {
  @Output() bomDblClick = new EventEmitter<BomModel>();
  
  private readonly unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: BomListGridConfig,
    private translocoService: TranslocoService,
    private projects-desktop-betaProjectsFacade: projects-desktop-betaProjectsFacade
  ) {}

  ngOnInit(): void {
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

    this.gridOptions.onRowDblClick = (e) => this.onBomRowDblClick(e);
  }

  setupDatasource(): void {
    this.projects-desktop-betaProjectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((boms) => {
      this.gridOptions.dataSource = boms;
    });
  }

  private onBomRowDblClick(e: RowDblClickEvent<BomModel>) {
    this.bomDblClick.emit(e.data);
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
