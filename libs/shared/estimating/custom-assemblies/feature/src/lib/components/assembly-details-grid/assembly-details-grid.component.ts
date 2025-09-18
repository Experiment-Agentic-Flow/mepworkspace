import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  WritableSignal,
  signal,
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { BehaviorSubject, Subject } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyItemUi,
  AssemblyItemUpdate,
  CalculationBaseType,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import {
  MEPGridComponent,
  MEPGridHelperService,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  amberCellNotificationOption,
  createExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { getDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DataLoadErrorComponent } from '@hcworkspace/shared/user-interface/error-templates';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Column } from 'devextreme/ui/data_grid';
import { featureScopeName } from '../../transloco.scope';
import { Constants } from '../../util/constants';
import {
  AssemblyDetailsGridColumnDefinition,
  CalculationBaseTypeCombination,
} from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
  imports: [SharedUserInterfaceMepGridModule, DataLoadErrorComponent],
})
export class AssemblyDetailsGridComponent implements OnInit, OnDestroy {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('unableLoadDataTemplate') unableLoadDataTemplate: TemplateRef<any>;

  @Input() assemblyCategory: string;
  unsubscribe$ = new Subject<void>();

  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  selectedAssemblyType: CalculationBaseType;
  isDesignationInUse: boolean;

  itemArrayStore: ArrayStore;

  private selectedRow = new BehaviorSubject<AssemblyItemUi>(undefined);
  private selectedRow$ = this.selectedRow.asObservable();

  deleteTooltipSignal: WritableSignal<string> = signal(null);
  deleteIsDisabledSignal: WritableSignal<boolean> = signal(true);

  private assemblyItems: AssemblyItemUi[] = [];

  defaultAllowedBaseValues: CalculationBaseTypeCombination = CalculationBaseTypeCombination.All;

  // Used to identify the last remaining length or count item, so we can change the available calculation base values
  idOfLastRemainingLengthOrCountItem = null;

  constructor(
    private gridConfig: AssemblyDetailsGridConfig,
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private viewContainerRef: ViewContainerRef,
    private mepGridHelperService: MEPGridHelperService
  ) {
    this.configureDelete();
  }

  ngOnInit(): void {
    this.setupGridOptions();

    this.assembliesFacade.assemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((assemblyItems) => {
      this.idOfLastRemainingLengthOrCountItem = null;
      const firstLengthOrCountItems = [];
      for (const assemblyItem of assemblyItems) {
        if (
          assemblyItem.calculationBase === CalculationBaseType.Length ||
          assemblyItem.calculationBase === CalculationBaseType.Count
        ) {
          firstLengthOrCountItems.push(assemblyItem);
        }
        if (firstLengthOrCountItems.length > 1) {
          break;
        }
      }
      if (firstLengthOrCountItems.length === 1) {
        this.idOfLastRemainingLengthOrCountItem = firstLengthOrCountItems[0].id;
      }

      this.mepGrid?.dxGrid?.instance?.selectRows([], false);

      // Create a copy of the assemblyItems in the state
      this.assemblyItems = cloneDeep(assemblyItems);

      //makes sure the isQuotedItem property is set otherwise the checkbox shows a dot
      this.assemblyItems.forEach((assemblyItem) => {
        assemblyItem.isQuotedItem = assemblyItem.isQuotedItem || false;
      });
      this.gridOptions.dataSource = this.assemblyItems;

      // Unselect the row to avoid corner cases where the assembly "type" is changed but the user can still delete (or not) the row
      // because the toolbar is not updated
      this.selectedRow.next(undefined);
    });

    this.assembliesFacade.searchForItemsFailed$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((searchForItemsFailed) => searchForItemsFailed)
      )
      .subscribe((_) => {
        this.mepGridHelperService.replaceNoDataElement(
          this.mepGrid?.dxGrid?.instance,
          this.viewContainerRef,
          this.unableLoadDataTemplate
        );
      });

    this.assembliesFacade.selectedAssembly$.pipe(takeUntil(this.unsubscribe$)).subscribe((assembly) => {
      this.selectedAssemblyType = this.assemblyTypeToCalculationBaseType(assembly?.assemblyType);
    });

    this.assembliesFacade.selectedDesignationInUse$.pipe(takeUntil(this.unsubscribe$)).subscribe((inUse) => {
      this.isDesignationInUse = inUse;
    });
  }

  setupGridOptions(): void {
    this.itemArrayStore = new ArrayStore({ key: 'assemblyItemId' });
    this.gridOptions = this.gridConfig.getGridOptions(this.assemblyCategory);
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
    this.gridOptions.noDataText = this.translocoService.translate(`${featureScopeName}.noDataText`);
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

    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
    });

    this.gridConfig.columnDefinitions.registerBaseValuesCallback(this.onLookupBaseValues.bind(this));
    this.gridOptions.toolbarOptions.showColumnPicker = true;

    if (this.assemblyCategory === AssemblyCategory.Designation && this.isDesignationInUse) {
      this.gridConfig.columnDefinitions.registerBaseValidationCallback(this.validateBaseCallback.bind(this));
    }
  }

  validateBaseCallback(eventArg): boolean {
    if (!this.selectedAssemblyType) {
      return true;
    }

    // absolute items are ignored
    const currentGridItems = this.mepGrid?.dxGrid?.instance?.getDataSource()?.items();
    const itemsWithAssemblyTakeoffType = currentGridItems?.filter((item) =>
      item.id === eventArg?.data.id
        ? eventArg?.value === this.selectedAssemblyType || eventArg?.value === CalculationBaseType.Absolute
        : item.calculationBase === this.selectedAssemblyType || item.calculationBase === CalculationBaseType.Absolute
    );
    return itemsWithAssemblyTakeoffType.length === currentGridItems.length;
  }

  private assemblyTypeToCalculationBaseType(assemblyType: AssemblyType): CalculationBaseType {
    switch (assemblyType) {
      case AssemblyType.Count:
        return CalculationBaseType.Count;
      case AssemblyType.Length:
        return CalculationBaseType.Length;
      default:
        return null;
    }
  }

  private configureDelete() {
    this.selectedRow$.pipe(distinctUntilChanged(), takeUntilDestroyed()).subscribe((row) => {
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

  onLookupBaseValues(options: { data?: any; key?: any }): CalculationBaseTypeCombination {
    if (options.key && options.key.id === this.idOfLastRemainingLengthOrCountItem) {
      // If this is the last remaining length or count item,
      // we need to disallow the user from changing the calculation base to Absolute
      return CalculationBaseTypeCombination.CountAndLength;
    }

    return this.defaultAllowedBaseValues;
  }

  private deleteSelectedAssemblyItem(id: string) {
    this.assembliesFacade.deleteAssemblyItem(id, this.assemblyCategory);
    this.selectedRow.next(undefined);
  }

  onRowValidating = (e) => {
    this.validateAssembly.emit(e.isValid);
  };

  onSelectionChanged(e) {
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onRowUpdated = (event) => {
    const updateAssemblyItem = event.data as AssemblyItemUi;
    //Always set the frequency to 1.00 if the calculation base is Absolute
    if (event.data.calculationBase === CalculationBaseType.Absolute) {
      updateAssemblyItem.frequency = 1.0;

      if ((updateAssemblyItem.sanitizedProps || {}).hasOwnProperty(Constants.FREQUENCY)) {
        updateAssemblyItem.sanitizedProps[Constants.FREQUENCY] = null;
      }
    }

    this.assembliesFacade.updateAssemblyItem({
      id: updateAssemblyItem.id,
      quantity: updateAssemblyItem.quantity,
      frequency: updateAssemblyItem.frequency,
      calculationBase: updateAssemblyItem.calculationBase,
      sanitizedProps: updateAssemblyItem.sanitizedProps,
      isQuotedItem: updateAssemblyItem.isQuotedItem,
    } as AssemblyItemUpdate);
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

  private showCellNotification = (cell: { data?: AssemblyItemUi; column?: Column }) => {
    if (Object.keys(cell.data.sanitizedProps || {}).length > 0) {
      const propertyName = cell.column.dataField;

      if (cell.data.sanitizedProps.hasOwnProperty(propertyName) && cell.data.sanitizedProps[propertyName]) {
        var notification = amberCellNotificationOption();
        notification.visible = true;
        notification.tooltip = this.translocoService.translate(
          `${featureScopeName}.assemblyDetailsGrid.sanitizedTooltip`,
          {
            sanitizedValue: cell.data.sanitizedProps[propertyName],
          }
        );

        return notification;
      }
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
