import { Subject } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';

@Component({
  selector: 'mep-cxui-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
})
export class BomListGridComponent implements OnInit, OnDestroy  {

  gridOptions: MEPGridOptions;
  private readonly unsubscribe$ = new Subject<void>();
  constructor(private gridConfig: BomListGridConfig, private translocoService: TranslocoService) {}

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
  }

  setupDatasource(): void {
    this.gridOptions.dataSource = [];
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
