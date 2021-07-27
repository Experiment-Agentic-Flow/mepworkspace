import { BehaviorSubject, Observable, of } from 'rxjs';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultPrimaryButtonToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { StateService } from '../../application-services/state.service';
import { map, take, takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-custom-item-grid',
  templateUrl: './custom-item-grid.component.html',
  styleUrls: ['./custom-item-grid.component.scss'],
})
export class CustomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  isAlive = true;
  @Input() dataSource: DataSource;
  @Input() deselectRow: Observable<boolean>;
  @Input() isAddSelectedCustomItemToAsembly = false;

  @Output() createCustomItem = new EventEmitter();
  @Output() takeoffSelectedCustomItem = new EventEmitter<EstimateLineItem>();
  @Output() addSelectedCustomItemToAsembly = new EventEmitter<EstimateLineItem>();

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>(undefined);

  constructor(
    private customItemGridConfigFactory: CustomItemGridConfigFactory,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.customItemGridConfigFactory.getGridOptions(viewType);
      this.setUpGridOptions();
    });
    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `custom-item-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));
  }

  ngOnInit() {
    this.gridOptions.dataSource = this.dataSource;
    this.setUpGridToolBar();
    this.stateService.isEditCustomItemsEnabled$.pipe(take(1)).subscribe((allowEditing) => {
      if (this.isAddSelectedCustomItemToAsembly) {
        this.gridOptions.columns.forEach(function (column) {
          column.allowEditing = false;
        });
      } else {
        this.gridOptions.columns.forEach(function (column) {
          column.allowEditing = allowEditing;
        });
      }
    });

    this.deselectRow.pipe(takeWhile(() => this.isAlive)).subscribe((deselectRow) => {
      if (deselectRow) {
        this.mepGrid.dxGrid?.instance.deselectAll();
      }
    });
  }

  setUpGridOptions() {
    this.gridOptions.remoteOperations = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.selectTextOnEditStart = true;
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.keyboardNavigation.editOnKeyPress = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.onEditingStart = this.onEditingStart;
    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: EstimateLineItem[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
    this.gridOptions.errorRowEnabled = false;
    this.gridOptions.onDataErrorOccurred = (grid) => {
      grid.component.cancelEditData();
    };
  }

  setUpGridToolBar() {
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultSecondaryButtonToolbarItem,
        text: this.translocoService.translate('estimateTakeoff.customItem.createItem'),
        itemClicked: (_) => this.createCustomItem.emit(),
        visible: !this.isAddSelectedCustomItemToAsembly,
      },
      {
        ...defaultPrimaryButtonToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows?.length > 0))),
        text: this.translocoService.translate('estimateTakeoff.customItem.takeoff'),
        itemClicked: (_) => this.takeoffSelectedCustomItem.emit(this.selectedRows.value[0]),
        visible: !this.isAddSelectedCustomItemToAsembly,
      },
      {
        ...defaultPrimaryButtonToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows?.length > 0))),
        text: this.translocoService.translate('estimateTakeoff.assemblyItemSearch.add'),
        tooltipText: this.translocoService.translate('estimateTakeoff.assemblyItemSearch.add'),
        itemClicked: (_) => this.addSelectedCustomItemToAsembly.emit(this.selectedRows.value[0]),
        visible: this.isAddSelectedCustomItemToAsembly,
      },
    ];
  }

  onEditingStart(event) {
    if (event.column.dataField === 'sizes') {
      event.data.previousSize = Object.assign([], event.data.sizes);
    }
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
