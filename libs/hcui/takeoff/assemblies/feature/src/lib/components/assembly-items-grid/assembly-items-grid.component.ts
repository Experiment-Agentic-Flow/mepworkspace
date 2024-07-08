import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssemblyFacade, AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { AssemblyItemsGridDefinition, CalculationBaseTypeCombination } from './configuration/assembly-items-grid-column-definition';
import { AssemblyType, CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TakeoffAssembliesFeatureStateServiceInterface as StateService} from '../../application-services/state.service';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
  providers: [AssemblyItemsFacade, AssemblyFacade]
})
export class AssemblyItemsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  @Output() addItemClicked = new EventEmitter<void>();

  gridOptions: MEPGridOptions;
  deleteTooltipText$: Observable<string>;
  deleteIsDisabled$: Observable<boolean>;
  unsubscribe$ = new Subject<void>();
  itemArrayStore: ArrayStore;
  private selectedRow = new BehaviorSubject<AssemblyItem>(undefined);
  selectedRow$ = this.selectedRow.asObservable();

  isInEditMode = false;
  isInLinkingMode = false;
  isLinked = false;

  // Used to:
  // 1. determine if the grid needs to be refreshed when an item property is changed
  // 2. determine the available values for the Calculation Base column for the currently edited assembly item
  itemsPropertiesCache = { 
    items: [],
    hasAllCountItems: false,
    hasAllLengthItems: false,
    singleCountItemIndex: -1,
    singleLengthItemIndex: -1,
    onlyOneLengthOrCountItemRemaining: false,
  };

  defaultAllowedBaseValues: CalculationBaseTypeCombination = CalculationBaseTypeCombination.All;

  callCount = 0;
  callCount_onCellPrepared = 0;
  callCount_onEditingStart = 0;
  callCount_disableCellEditor = 0;

  constructor(
    private stateService: StateService,
    private assemblyItemsFacade: AssemblyItemsFacade,
    private assemblyFacade: AssemblyFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService) {

    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntilDestroyed()).subscribe(takeoff => {
      this.isInEditMode = takeoff.mode === TakeoffMode.Edit;
      this.isInLinkingMode = takeoff.isLinked;
    });

    this.stateService.featureAssemblyItemsEnhancements$.pipe(takeUntil(this.unsubscribe$)).subscribe(featureAssemblyItemsEnhancements => {
      this.assemblyItemsFacade.assemblyItemsEnhancementsLoaded(true); // Remove when CT_AssemblyItemsEnhancements is enabled
    });
  }

  ngOnInit() {
    this.itemArrayStore = new ArrayStore({ key: 'assemblyItemId' });

    //TODO - Replace in column-definition after enabling CT_AssemblyItemsEnhancements 
    //Change the base column based on enhancements feature flag in order to include Absolute Option
    let columns: MEPColumnOptions[] = [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.baseNew,
      this.columnDefinitions.howMany,
      this.columnDefinitions.howOften,
      this.columnDefinitions.totalQuantity,
    ];

    this.gridOptions = createGridOptions({
      columns: columns,
      showColumnHeaderTooltips: true,
      disableCellEditor: (dataField, rowIndex, data) => this.disableCellEditor(dataField, rowIndex, data),
      dataSource: new DataSource({ store: this.itemArrayStore, reshapeOnPush: true }),
    });

    this.configureDeleteTooltipText();
    this.configureDeleteIsDisabled();
    this.setupGridOptions();

    this.assemblyItemsFacade.assemblyItems$.pipe(
      withLatestFrom(this.assemblyFacade.assemblyType$),
      takeUntil(this.unsubscribe$))
      .subscribe(([
        items, 
        assemblyType,
      ]) => {
        console.log('assemblyItems$', 'callCount', this.callCount++,'assemblyType', assemblyType);

        this.initFromAssemblyType(assemblyType);
        this.initFromAssemblyItems(items, assemblyType);

        this.selectedRow.next(undefined);  // initially no row is selected
      });

    this.coreTakeoffFacade.isMeasureLinked$.pipe(
      filter(isMeasureLinked => isMeasureLinked != undefined || isMeasureLinked != null),
      distinctUntilChanged(),
      withLatestFrom(this.assemblyFacade.assemblyType$, this.assemblyItemsFacade.assemblyItems$),
      takeUntil(this.unsubscribe$))
      .subscribe(([
        isMeasureLinked,
        assemblyType, 
        items,
      ]) => {
        console.log('isMeasureLinked$', 'callCount', this.callCount++, 'isMeasureLinked', isMeasureLinked, 'assemblyType', assemblyType);

        this.isLinked = isMeasureLinked;
        this.initFromAssemblyType(assemblyType);
        this.initFromAssemblyItems(items, assemblyType);

        this.selectedRow.next(undefined);  // initially no row is selected
      });
  }

  initFromAssemblyType(assemblyType: AssemblyType) {
    if (this.measureIsNotEditable()) { // Otherwise the user can change the calculation base to any value
      if (assemblyType === AssemblyType.Count) {      
        this.defaultAllowedBaseValues = CalculationBaseTypeCombination.CountAndAbsolute;
      } else if (assemblyType === AssemblyType.Length) {
        this.defaultAllowedBaseValues = CalculationBaseTypeCombination.LengthAndAbsolute;
      } else {
        this.defaultAllowedBaseValues = CalculationBaseTypeCombination.All;
      }
    }
  }

  initFromAssemblyItems(stateItems: AssemblyItem[], assemblyType: AssemblyType) {
    const clonedItems = stateItems ? cloneDeep(stateItems) : [];
  
    let absoluteItemsCount = 0;
    const countItemsIndices = [];
    const lengthItemsIndices = [];
    const arrayLength = clonedItems.length;
    for (let i = 0; i < arrayLength; i++) {
      const calculationBase = clonedItems[i].calculationBase;
      // Add extra property to the item in order to properly trigger onCellPrepared when this value changes
      clonedItems[i]['isCalculationBaseDisabled'] = false;

      if (calculationBase === CalculationBaseType.Count) {
        countItemsIndices.push(i);
      } else if (calculationBase === CalculationBaseType.Length) {
        lengthItemsIndices.push(i);
      } else if (calculationBase === CalculationBaseType.Absolute) {
        absoluteItemsCount++;
      }
    }

    let hasAllCountItems = false;
    let hasAllLengthItems = false;
    if (absoluteItemsCount === arrayLength) {
      // All absolute assembly - all flags will remain false 
      // TODOSS - this means we started off with an all absolute assembly - check if we should delete the hidden control
    } else if (countItemsIndices.length === arrayLength || countItemsIndices.length + absoluteItemsCount === arrayLength) {
      hasAllCountItems = true;
    } else if (lengthItemsIndices.length === arrayLength || lengthItemsIndices.length + absoluteItemsCount === arrayLength) {
      hasAllLengthItems = true;
    } 

    const singleCountItemIndex = countItemsIndices.length === 1 ? countItemsIndices[0] : -1;
    const singleLengthItemIndex = lengthItemsIndices.length === 1 ? lengthItemsIndices[0] : -1;

    if (this.measureIsNotEditable()) {
      // Disable the editing of the calculation base for the last remaining count or length item
      if (singleCountItemIndex > -1 && (assemblyType === AssemblyType.Count || assemblyType === AssemblyType.LengthAndCount)) {
        clonedItems[singleCountItemIndex]['isCalculationBaseDisabled'] = true;
      }
      if (singleLengthItemIndex > -1 && (assemblyType === AssemblyType.Length || assemblyType === AssemblyType.LengthAndCount)) {
        clonedItems[singleLengthItemIndex]['isCalculationBaseDisabled'] = true;
      }
    }

    this.gridOptions.dataSource = clonedItems;

    // It is tricky to get the MEP grid to refresh lines that have not changed, which 
    // is needed here. So we determinine these cases ourselves and manually refesh.
    // If any property changes, we need to refresh the grid
    const gridNeedsRefresh = this.itemsPropertiesCache.items.length != clonedItems.length ||
      singleCountItemIndex != this.itemsPropertiesCache.singleCountItemIndex ||
      singleLengthItemIndex != this.itemsPropertiesCache.singleLengthItemIndex ||
      hasAllCountItems != this.itemsPropertiesCache.hasAllCountItems ||
      hasAllLengthItems != this.itemsPropertiesCache.hasAllLengthItems;

    // Update the cache
    this.itemsPropertiesCache = {  
      singleCountItemIndex: singleCountItemIndex,
      singleLengthItemIndex: singleLengthItemIndex,
      hasAllCountItems: hasAllCountItems,
      hasAllLengthItems: hasAllLengthItems,
      onlyOneLengthOrCountItemRemaining: 
        (countItemsIndices.length === 1 && lengthItemsIndices.length === 0)
        || (lengthItemsIndices.length === 1 && countItemsIndices.length === 0),
      items: clonedItems,
    };

    if (gridNeedsRefresh && this.mepGrid?.dxGrid?.instance) {
      this.mepGrid.dxGrid.instance.refresh();
    }
  }

  measureIsNotEditable() { // Rename this method when CT_AssemblyItemsEnhancements is removed
    return (this.isInEditMode && this.isLinked) || this.isInLinkingMode;
  }

  disableCellEditor(dataField: string, rowIndex: number, rowData: any): boolean {
    console.log('disableCellEditor', 'callCount_disableCellEditor', this.callCount_disableCellEditor++, 'rowIndex', rowIndex);

    if (dataField === 'calculationBase') {
      return rowData['isCalculationBaseDisabled'] === true;
    }

    return false;
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.onSaving = this.onSaving.bind(this);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.deleteTooltipText$,
        disableItem$: this.deleteIsDisabled$,
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.assemblyItemId);
        },
      },
      {
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.addAssemblyItem'),
        itemClicked: () => {
          this.addItemClicked.emit();
        },
      },
    ];

    // Required to enable or disable the HowMany column when calculation base is changed from/to Absolute
    this.gridOptions.onCellPrepared = this.onCellPrepared.bind(this);
    this.gridOptions.onEditingStart = this.onEditingStart.bind(this);

    // Required to change the available drop-down values for the Calculation Base column based on the current assembly items
    this.columnDefinitions.registerBaseValuesCallback(this.onLookupBaseValues.bind(this));
  }

  onSelectionChanged(e) {
    console.log('onSelectionChanged', 'e', e);

    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onLookupBaseValues(options: { data?: any; key?: any }) : CalculationBaseTypeCombination {
    console.log('onLookupBaseValues', 'data', options.data);

    if (options.data && this.itemsPropertiesCache.onlyOneLengthOrCountItemRemaining
      && (options.data.calculationBase === CalculationBaseType.Count 
        || options.data.calculationBase === CalculationBaseType.Length)) {
      // If this is the last remaining length or count item,
      // we need to disallow the user from changing the calculation base to Absolute 
      return CalculationBaseTypeCombination.CountAndLength;
    }

    return this.defaultAllowedBaseValues;
  }

  //Set the styling of the frequency cell when the assembly is changed/opened
  onCellPrepared(event) {
    console.log('onCellPrepared', 'callCount_onCellPrepared', this.callCount_onCellPrepared++, 'event', event);

    if (event.rowType === 'data' && event.column.dataField === 'calculationBase') {
      if (event.data.isCalculationBaseDisabled === true) {
        event.cellElement.classList.add('read-only-cell');
      } else {
        event.cellElement.classList.remove('read-only-cell');
      }
    }

    if (event.rowType === 'data' && event.column.dataField === 'frequency') {
      if (event.data.calculationBase === CalculationBaseType.Absolute) {
        event.cellElement.classList.add('read-only-cell');
      } else {
        event.cellElement.classList.remove('read-only-cell');
      }
    }
  }

  //Prevent the user from editing the frequency cell when the calculation base is Absolute
  onEditingStart(event) {
    console.log('onEditingStart', 'callCount_onEditingStart', this.callCount_onEditingStart++);

    if (event.data.calculationBase === CalculationBaseType.Absolute && event.column.dataField === 'frequency') {
      event.cancel = true;
    }
  }

  getAllAssemblyItems(): AssemblyItem[] {
    return (this.mepGrid?.dxGrid?.dataSource ?? []) as AssemblyItem[];
  }

  cannotDeleteLastAssemblyItemOfType(assemblyItem: AssemblyItem, allItems: AssemblyItem[]): boolean {
    if (this.measureIsNotEditable()) {
      // We should not allow the user to remove the last Count or Length item
      const baselineCalculationBase = assemblyItem.calculationBase;
      if (baselineCalculationBase === CalculationBaseType.Count || baselineCalculationBase === CalculationBaseType.Length) {
        let sameTypeItems = 0;
        for (let item of allItems) {
          const currentCalculationBase = item.calculationBase;
          if (currentCalculationBase === baselineCalculationBase) {
            sameTypeItems++;
          }
          if (sameTypeItems > 1) {
            break;
          }
        }
        if (sameTypeItems < 2) {
          return true;
        }
      }
    }
    return false;
  }

  configureDeleteTooltipText() {
    this.deleteTooltipText$ = this.selectedRow$.pipe(
      takeUntil(this.unsubscribe$),
      distinctUntilChanged(),
      map((row) => {
        console.log('this.deleteTooltipText$ = this.selectedRow$', 'row', row);

        const allItems = this.getAllAssemblyItems();
        const key = this.getItemDeleteTooltipKey(row, allItems);
        return this.translocoService.translate(key);
      })
    );
  }

  getItemDeleteTooltipKey(row: AssemblyItem, allItems: AssemblyItem[]): string {
    console.log('getItemDeleteTooltipKey', 'row', row);

    let tooltipTextKey: string;
    if (row) {
      if (allItems.length < 2) {
        tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty';
      } else if (this.cannotDeleteLastAssemblyItemOfType(row, allItems)) {
        tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.assemblyMustContainCountAndLengthItems';
      } else {
        tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.deleteButtonTooltip';
      }
    } else {
      tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.selectRowToDelete';
    }

    return tooltipTextKey;
  }

  configureDeleteIsDisabled() {
    this.deleteIsDisabled$ = this.selectedRow$.pipe(
      takeUntil(this.unsubscribe$),
      distinctUntilChanged(),
      map((row) => {
        console.log('this.deleteTooltipText$ = this.selectedRow$', 'row', row);
        
        const allItems = this.getAllAssemblyItems();
        return this.getItemDeleteIsDisabled(row, allItems);
      })
    );
  }

  getItemDeleteIsDisabled(row: AssemblyItem, allItems: AssemblyItem[]): boolean {
    console.log('getItemDeleteIsDisabled', 'row', row);

    let isDisabled = false;
    if (row) {
      if (allItems.length < 2) {
        isDisabled = true;
      } else if (this.cannotDeleteLastAssemblyItemOfType(row, allItems)) {
        isDisabled = true;
      }
    } else {
      isDisabled = true;
    }

    return isDisabled;
  }

  onSaving(e: { cancel: boolean; changes: { key: { assemblyItemId: string }; data: Partial<AssemblyItem> }[] }) {
    const change = e.changes[0];
    if (change) {
      const changeKeys = Object.keys(change.data);
      e.cancel = true;
      if (changeKeys.includes(this.columnDefinitions.howOften.dataField)) {
        this.assemblyItemsFacade.itemFrequencyChanged(change.key.assemblyItemId, change.data.frequency);
      } else if (changeKeys.includes(this.columnDefinitions.howMany.dataField)) {
        this.assemblyItemsFacade.itemCountChanged(change.key.assemblyItemId, change.data.quantity);
      } else if (changeKeys.includes(this.columnDefinitions.base.dataField)) {
        this.assemblyItemsFacade.itemMeasureTypeChanged(change.key.assemblyItemId, change.data.measureType); // TODO - remove when CT_AssemblyItemsEnhancements is deleted
      } else if (changeKeys.includes(this.columnDefinitions.baseNew.dataField)) {
        this.assemblyItemsFacade.itemCalculationBaseChanged(change.key.assemblyItemId, change.data.calculationBase);
      }
    }
  }

  deleteSelectedAssemblyItem(assemblyItemId: string) {
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.assemblyItemsFacade.itemDeleted(assemblyItemId);
        this.selectedRow.next(undefined);
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}