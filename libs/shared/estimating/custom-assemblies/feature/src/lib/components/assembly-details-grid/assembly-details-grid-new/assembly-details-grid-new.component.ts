import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import $ from 'jquery';
import cloneDeep from 'lodash/cloneDeep';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { MEPGridComponent, MEPGridOptions, SharedUserInterfaceMepGridModule, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyItemUi, AssemblyItemUpdate, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

import { AssemblyDetailsGridColumnDefinition } from '../configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from '../configuration/assembly-details-grid-config';
import { featureScopeName } from '../../../transloco.scope';
import { Constants } from '../../../util/constants';

@Component({
  selector: 'mep-assembly-details-grid-new',
  templateUrl: './assembly-details-grid-new.component.html',
  styleUrls: ['./assembly-details-grid-new.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
  standalone: true,
  imports: [
    SharedUserInterfaceMepGridModule,
  ]
})
export class AssemblyDetailsGridNewComponent implements OnInit, OnDestroy {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  unsubscribe$ = new Subject<void>();

  private selectedRow = new BehaviorSubject<AssemblyItemUi>(undefined);
  private assemblyItems: AssemblyItemUi[] = [];
  private currentSelection: AssemblyItemUi[];

  constructor(
    private gridConfig: AssemblyDetailsGridConfig,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
  ) { }

  ngOnInit(): void {
    this.setupGridOptions();

    combineLatest([this.assembliesFacade.assemblyItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([assemblyItems]) => {
        this.mepGrid?.dxGrid?.instance?.selectRows(this.currentSelection, true);
        //Create a copy of the assemblyItems in the state
        this.assemblyItems = cloneDeep(assemblyItems);
        this.gridOptions.dataSource = this.assemblyItems;

        if (!this.selectedRow.value) {
          //emit an undefined to force reevaluate the tooltip for disabled delete button
          this.selectedRow.next(undefined);
        }
      });

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptionsNew();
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
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.id);
        },
      },
    ];
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onCellPrepared = this.onCellPrepared;
    this.gridOptions.onEditingStart = this.onEditingStart;
  }

  private deleteSelectedAssemblyItem(id: string) {
    this.assembliesFacade.deleteAssemblyItem(id);
  }

  private addNoDataText(event: any) {
    if (this.assemblyItems.length != 0) {
      return;
    }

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

  onRowValidating = (e) => {
    this.validateAssembly.emit(e.isValid);
  };

  onSelectionChanged(e) {
    this.currentSelection = e.selectedRowsData;
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onRowUpdated = (event) => {
    const updateAssemblyItem = event.data as AssemblyItemUi;
    //Always set the frequency to 1.00 if the calculation base is Absolute
    if (event.data.calculationBase === CalculationBaseType.Absolute) {
      updateAssemblyItem.frequency = 1.00;
    }
    this.assembliesFacade.updateAssemblyItemNew({
      id: updateAssemblyItem.id,
      quantity: updateAssemblyItem.quantity,
      frequency: updateAssemblyItem.frequency,
      calculationBase: updateAssemblyItem.calculationBase,
    } as AssemblyItemUpdate
    );
  };

  //Set the styling of the frequency cell when the assembly is changed/opened
  onCellPrepared(event) {
    if (event.rowType === 'data' && event.column.dataField === Constants.FREQUENCY) {
      if (event.data.calculationBase === CalculationBaseType.Absolute) {
        event.cellElement.classList.add(Constants.READ_ONLY_CELL);
      } else {
        event.cellElement.classList.remove(Constants.READ_ONLY_CELL);
      }
    }
  }

  //Prevent the user from editing the frequency cell when the calculation base is Absolute
  onEditingStart(event) {
    if (event.data.calculationBase === CalculationBaseType.Absolute && event.column.dataField === Constants.FREQUENCY) {
      event.cancel = true;
    }
  }

  onKeyDown(e) {
    if (e.event.key === 'Escape') {
      this.validateAssembly.emit(true);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
