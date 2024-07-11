import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, WritableSignal, signal } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { MEPGridComponent, MEPGridOptions, SharedUserInterfaceMepGridModule, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { getDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyItemUi, AssemblyItemUpdate, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies/model';

import { AssemblyDetailsGridColumnDefinition, CalculationBaseTypeCombination } from '../configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from '../configuration/assembly-details-grid-config';
import { featureScopeName } from '../../../transloco.scope';
import { Constants } from '../../../util/constants';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';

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
  itemArrayStore: ArrayStore;

  private selectedRow = new BehaviorSubject<AssemblyItemUi>(undefined);
  private selectedRow$ = this.selectedRow.asObservable();

  deleteTooltipSignal : WritableSignal<string> = signal(null);
  deleteIsDisabledSignal : WritableSignal<boolean> = signal(true);

  private assemblyItems: AssemblyItemUi[] = [];
  private currentSelection: AssemblyItemUi[];

  defaultAllowedBaseValues: CalculationBaseTypeCombination = CalculationBaseTypeCombination.All;

  // Used to identify the last remaining length or count item, so we can change the available calculation base values
  idOfLastRemainingLengthOrCountItem = null;

  constructor(
    private gridConfig: AssemblyDetailsGridConfig,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
  ) { }

  ngOnInit(): void {
    this.configureDelete();
    this.setupGridOptions();

    this.assembliesFacade.assemblyItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((assemblyItems) => {
        this.idOfLastRemainingLengthOrCountItem = null;
        const firstLengthOrCountItems = [];
        for (const assemblyItem of assemblyItems) {
          if (assemblyItem.calculationBase === CalculationBaseType.Length || assemblyItem.calculationBase === CalculationBaseType.Count) {
            firstLengthOrCountItems.push(assemblyItem);
          }
          if (firstLengthOrCountItems.length > 1) {
            break;
          }
        }
        if (firstLengthOrCountItems.length === 1) {
          this.idOfLastRemainingLengthOrCountItem = firstLengthOrCountItems[0].id;
        }

        this.mepGrid?.dxGrid?.instance?.selectRows(this.currentSelection, true);

        //Create a copy of the assemblyItems in the state
        this.assemblyItems = cloneDeep(assemblyItems);
        this.gridOptions.dataSource = this.assemblyItems;

        if (!this.selectedRow.value) {
          //emit an undefined to force reevaluate the tooltip for disabled delete button
          this.selectedRow.next(undefined);
        }
      });
  }

  setupGridOptions(): void {
    this.itemArrayStore = new ArrayStore({ key: 'assemblyItemId' });
    this.gridOptions = this.gridConfig.getGridOptionsNew();
    this.gridOptions.dataSource = new DataSource({ store: this.itemArrayStore, reshapeOnPush: true });
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.onRowValidating = this.onRowValidating;
    this.gridOptions.onKeyDown = (event) => this.onKeyDown(event);
    this.gridOptions.width = '100%';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate(`${featureScopeName}.noDataText`);;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;

    this.gridOptions.toolbarOptions.items = [
      getDeleteToolbarItem({
        id: 'deleteAssemblyItemButton',
        isDisabled: this.deleteIsDisabledSignal,
        tooltip: this.deleteTooltipSignal,
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.id);
        },
      }),
    ];
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onCellPrepared = this.onCellPrepared.bind(this);
    this.gridOptions.onEditingStart = this.onEditingStart.bind(this);

    this.gridConfig.columnDefinitions.registerBaseValuesCallback(this.onLookupBaseValues.bind(this));
  }

  private configureDelete() {
    this.selectedRow$.pipe(
      takeUntil(this.unsubscribe$),
      distinctUntilChanged())
      .subscribe((row) => {
        let tooltipTextKey: string;
        let isButtonDisabled = true;
        if (row) {
          if (row.id === this.idOfLastRemainingLengthOrCountItem) {
            tooltipTextKey = 'assemblyMustNotContainOnlyAbsoluteItems';
          } else {
            isButtonDisabled = false;
            tooltipTextKey = 'deleteButtonTooltip';
          }
        } else {
          tooltipTextKey = 'selectRowToDelete';
        }

        const tooltipText = this.translocoService.translate(`${featureScopeName}.assemblyDetailsGrid.${tooltipTextKey}`);

        this.deleteIsDisabledSignal.set(isButtonDisabled);
        this.deleteTooltipSignal.set(tooltipText);
      });
  }

  onLookupBaseValues(options: { data?: any; key?: any }) : CalculationBaseTypeCombination {
    if (options.key && (options.key.id === this.idOfLastRemainingLengthOrCountItem)) {
      // If this is the last remaining length or count item,
      // we need to disallow the user from changing the calculation base to Absolute 
      return CalculationBaseTypeCombination.CountAndLength;
    }

    return this.defaultAllowedBaseValues;
  }

  private deleteSelectedAssemblyItem(id: string) {
    this.assembliesFacade.deleteAssemblyItem(id);
    this.selectedRow.next(undefined);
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
