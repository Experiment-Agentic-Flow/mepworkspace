import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { MEPGridComponent, MEPGridOptions, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

import { AssemblyItemView } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { featureScopeName } from '../../transloco.scope';
import { AssemblyDetailsGridColumnDefinition } from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';

@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
})
export class AssemblyDetailsGridComponent implements OnInit, OnDestroy {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  unsubscribe$ = new Subject();
  private selectedRow = new BehaviorSubject<AssemblyItemView>(undefined);
  private assemblyItemViews: AssemblyItemView[] = [];
  //Initially the Data source needs to be updated to receive the items from Creator NPM
  private gridDataSourceUpdateRequired = true;
  private currentSelection: AssemblyItemView[];

  constructor(
    private gridConfig: AssemblyDetailsGridConfig,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private assemblyItemsUpdateMonitor: AssemblyItemsUpdateMonitor
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.topazItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([assemblyItems, topazItems]) => {
        if (topazItems.length === 0) {
          return;
        }
        this.mepGrid?.dxGrid?.instance?.selectRows(this.currentSelection, true);
        //Check if updating the data source is required
        //If no update is needed set 'gridDataSourceUpdateRequired' to 'true' in order to wait for the next action that might require update
        if (!this.gridDataSourceUpdateRequired) {
          this.gridDataSourceUpdateRequired = true;
          return;
        }
        const items = assemblyItems.map((item) => ({
          ...(topazItems?.find((i) => i.id === item.topazId) ?? {}),
          ...item,
        }));

        this.assemblyItemViews = items.map((item) => {
          return {
            id: item.id,
            topazId: item.topazId,
            itemDescription: item.itemDescription,
            size: item.size,
            base: item.base,
            quantity: { value: item.quantity, oldValue: item.quantity },
            price: item.price,
            labor: item.labor,
            measureType: item.measureType,
            hasMateria3DImage: item.hasMateria3DImage,
          };
        });
        this.gridOptions.dataSource = this.assemblyItemViews;

        if (!this.selectedRow.value) {
          //emit an undefined to force reevaluate the tooltip for disabled delete button
          this.selectedRow.next(undefined);
        }
      });

    //when saving assembly in AssemblyBuilderComponent, the assembly items grid will be first updated
    this.assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((updateStatusAssemblyItemsGrid) => {
        if (updateStatusAssemblyItemsGrid === UPDATE_STATUS.updateNeeded) {
          this.updateAssemblyItemGridData();
        }
      });

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.onRowValidating = this.onRowValidating;
    this.gridOptions.onKeyDown = (event) => this.onKeyDown(event);
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRow.asObservable().pipe(map((row) => !row)),
        tooltipText$: this.selectedRow
          .asObservable()
          .pipe(
            map((row) =>
              row
                ? this.translocoService.translate('assemblies.assemblyDetailsGrid.deleteButtonTooltip')
                : this.toolTipDeleteButtonDisabled()
            )
          ),
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.id);
        },
      },
    ];
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditingStart = this.onEditingStart;
  }

  private toolTipDeleteButtonDisabled(): string {
    return this.assemblyItemViews.length > 0
      ? this.translocoService.translate('assemblies.assemblyDetailsGrid.deleteButtonDisabledTooltip')
      : '';
  }

  private deleteSelectedAssemblyItem(id: string) {
    this.assembliesFacade.deleteAssemblyItem(id);
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      const noData = `${featureScopeName}.noDataText`;

      replaceNoDataSpan.append(`${this.translocoService.translate(noData)}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  private updateAssemblyItemGridData() {
    const dataGrid = this.mepGrid.dxGrid.instance;
    //if assembly item value has been changed
    if (dataGrid.hasEditData()) {
      dataGrid.saveEditData().then(async () => {
        if (dataGrid.hasEditData()) {
          //the changed value is invalid, editing has to be stopped until valid data is entered, the update of the grid failed
          this.assembliesFacade.setIsEditingAssemblyItem(false);
          this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updateFailure);
        } else {
          //the changed value is successfully saved, the update of the grid is completed
          this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updateCompleted);
        }
      });
    } else {
      //assembly item was only clicked, its value has not been changed, update is completed
      this.assembliesFacade.setIsEditingAssemblyItem(false);
      this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.updateCompleted);
    }
  }

  onRowValidating = (e) => {
    this.validateAssembly.emit(e.isValid);
  };

  onSelectionChanged(e) {
    this.currentSelection = e.selectedRowsData;
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onRowUpdated = (event) => {
    //set the update status for the assembly items grid on initial value
    this.assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid(UPDATE_STATUS.none);
    //The data is already in the grid when we update the row quantity so we do not need to update the Data Source
    //The data is Updated for Creator in the 'onRowUpdated' method
    this.gridDataSourceUpdateRequired = false;
    event.data.quantity.oldValue = event.data.quantity.value;
    const updateAssemblyItem = event.data as AssemblyItemView;
    this.assembliesFacade.updateAssemblyItemIn3D(
      updateAssemblyItem.id,
      updateAssemblyItem.measureType,
      updateAssemblyItem.quantity.value
    );
  };

  onEditingStart = () => {
    this.assembliesFacade.setIsEditingAssemblyItem(true);
  };

  onKeyDown(e) {
    if (e.event.key === 'Escape') {
      this.validateAssembly.emit(true);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
