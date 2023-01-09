import { height1 } from './../../../../../../../teklamep/shared/content-service/src/lib/services/content-service-attributes';
import { CreateBomComponent } from './../create-bom/create-bom.component';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { DialogService } from '@ngneat/dialog';

@Component({
  selector: 'mep-sxui-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
})
export class BomListGridComponent implements OnInit, OnDestroy {
  @Output() bomDblClick = new EventEmitter<BomModel>();

  private readonly bomListGridTranslationKey = 'procurementProjects.projectDetails.bomListGrid';
  private readonly unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: BomListGridConfig,
    private translocoService: TranslocoService,
    private sxuiProjectsFacade: SxuiProjectsFacade,
    private dialog: DialogService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupDatasource();
    this.setupToolbarOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.noDataText = `${this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.noData')}`

    this.gridOptions.onRowDblClick = (e) => this.onBomRowDblClick(e);
  }

  setupDatasource(): void {
    this.sxuiProjectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((boms) => {
      this.gridOptions.dataSource = boms;
    });
  }

  setupToolbarOptions(): void{
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'create-new-bom',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translate(`${this.bomListGridTranslationKey}.createNewBom`),
        itemClicked: () => {
          this.onCreateNewBomClicked();
        }
      }

    ]
  }

  onCreateNewBomClicked(): void{
    const dialog = this.dialog.open(CreateBomComponent, {
      width: 574,
      height: 708
    });
  }

  private onBomRowDblClick(e: RowDblClickEvent<BomModel>) {
    this.bomDblClick.emit(e.data);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
