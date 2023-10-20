import { ViewChild, Component, EventEmitter, OnDestroy, OnInit, Output, ComponentRef } from '@angular/core';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BomListAllGridColumnDefinition } from './configuration/bom-list-all-grid-column-definition';
import { BomListAllGridConfig } from './configuration/bom-list-all-grid-config';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-sxui-bom-list-all-grid',
  templateUrl: './bom-list-all-grid.component.html',
  styleUrls: ['./bom-list-all-grid.component.scss'],
  providers: [BomListAllGridConfig, BomListAllGridColumnDefinition],
})
export class BomListAllGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() bomDblClick = new EventEmitter<BomModel>();

  private readonly bomListGridTranslationKey = 'procurementProjects.projectDetails.bomListGrid';
  private unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: BomListAllGridConfig,
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade,
  ) {
  }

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
    this.gridOptions.noDataText = `${this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.noData')}`
  }

  setupDatasource(): void {
    this.projectsFacade.bomsAll$.pipe(takeUntil(this.unsubscribe$)).subscribe((boms) => {
      if (boms && boms.items.length) {
        this.gridOptions.dataSource = boms.items;
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
