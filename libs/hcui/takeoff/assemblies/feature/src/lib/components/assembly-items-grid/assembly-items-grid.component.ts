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
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { AssemblyItemsGridDefinition, CalculationBaseTypeCombination } from './configuration/assembly-items-grid-column-definition';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
  itemsLoaded = false;
  private selectedRow = new BehaviorSubject<AssemblyItem>(undefined);
  selectedRow$ = this.selectedRow.asObservable();

  items: AssemblyItem[] = [];
  takeoffHasCountMeasureType = false; // Remove when CT_AssemblyItemsEnhancements is enabled, can use local parameter
  takeoffHasLengthMeasureType = false; // Remove when CT_AssemblyItemsEnhancements is enabled, can use local parameter
  hasSingleCountItem = false; // Remove when CT_AssemblyItemsEnhancements is enabled
  hasSingleLengthItem = false; // Remove when CT_AssemblyItemsEnhancements is enabled
  hasAllCountItems = false;
  hasAllLengthItems = false;
  isInEditMode = false;
  isInLinkingMode = false;
  isLinked = false;

  singleCountItemIndex = -1;
  singleLengthItemIndex = -1;
  onlyOneLengthOrCountItemRemaining = false;

  featureAssemblyItemsEnhancements = false;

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
      this.featureAssemblyItemsEnhancements = featureAssemblyItemsEnhancements;
      this.assemblyItemsFacade.assemblyItemsEnhancementsLoaded(this.featureAssemblyItemsEnhancements);
    });
  }

  ngOnInit() {
    this.itemArrayStore = new ArrayStore({ key: 'assemblyItemId' });

    //TODO - Removed after enabling CT_AssemblyItemsEnhancements 
    //Change the base column based on enhancements feature flag in order to include Absolute Option
    let columns: MEPColumnOptions[] = [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.featureAssemblyItemsEnhancements ? this.columnDefinitions.baseNew : this.columnDefinitions.base,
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
        this.initFromAssemblyItems(items);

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
        this.initFromAssemblyItems(items);

        this.selectedRow.next(undefined);  // initially no row is selected
      });
  }

  initFromAssemblyType(assemblyType: AssemblyType) {
    this.takeoffHasCountMeasureType = assemblyType === AssemblyType.Count || assemblyType === AssemblyType.LengthAndCount;
    this.takeoffHasLengthMeasureType = assemblyType === AssemblyType.Length || assemblyType === AssemblyType.LengthAndCount;

    if (this.featureAssemblyItemsEnhancements && this.measureIsNotEditable()) { // Otherwise the user can change the calculation base to any value
      if (assemblyType === AssemblyType.Count) {      
        this.defaultAllowedBaseValues = CalculationBaseTypeCombination.CountAndAbsolute;
      } else if (assemblyType === AssemblyType.Length) {
        this.defaultAllowedBaseValues = CalculationBaseTypeCombination.LengthAndAbsolute;
      } else {
        this.defaultAllowedBaseValues = CalculationBaseTypeCombination.All;
      }
    }
  }

  initFromAssemblyItems(stateItems: AssemblyItem[]) {
    if (this.featureAssemblyItemsEnhancements) {
      // TODOSS - handle stateItems undefined case

      const clonedItems = cloneDeep(stateItems);
    
      let hasAllCountItems = false;
      let hasAllLengthItems = false;

      let absoluteItemsCount = 0;
      let arrayLength = 0;

      const countItemsIndices = [];
      const lengthItemsIndices = [];

      if (clonedItems != undefined) {
        arrayLength = clonedItems.length;

        for (let i = 0; i < arrayLength; i++) {
          const calculationBase = clonedItems[i].calculationBase;
          clonedItems[i]['isCalculationBaseEditable'] = true;

          if (calculationBase === CalculationBaseType.Count) {
            countItemsIndices.push(i);
          } else if (calculationBase === CalculationBaseType.Length) {
            lengthItemsIndices.push(i);
          } else if (calculationBase === CalculationBaseType.Absolute) {
            absoluteItemsCount++;
          }
        }
      }

      if (absoluteItemsCount === arrayLength) {
        // All absolute assembly - all flags will remain false 
        // TODOSS - this means we started off with an all absolute assembly
      } else if (countItemsIndices.length === arrayLength || countItemsIndices.length + absoluteItemsCount === arrayLength) {
        hasAllCountItems = true;
      } else if (lengthItemsIndices.length === arrayLength || lengthItemsIndices.length + absoluteItemsCount === arrayLength) {
        hasAllLengthItems = true;
      } 

      const singleCountItemIndex = countItemsIndices.length === 1 ? countItemsIndices[0] : -1;
      if (singleCountItemIndex > -1 && this.takeoffHasCountMeasureType && this.measureIsNotEditable()) {
        clonedItems[singleCountItemIndex]['isCalculationBaseEditable'] = false;
      }
      const singleLengthItemIndex = lengthItemsIndices.length === 1 ? lengthItemsIndices[0] : -1;
      if (singleLengthItemIndex > -1 && this.takeoffHasLengthMeasureType && this.measureIsNotEditable()) {
        clonedItems[singleLengthItemIndex]['isCalculationBaseEditable'] = false;
      }

      this.gridOptions.dataSource = clonedItems;

      // It is tricky to get the MEP grid to refresh lines that have not changed, which 
      // is needed here. So we determinine these cases ourselves and manually refesh.
      const gridNeedsRefresh = this.items?.length != clonedItems?.length ||
        singleCountItemIndex != this.singleCountItemIndex ||
        singleLengthItemIndex != this.singleLengthItemIndex ||
        hasAllCountItems != this.hasAllCountItems ||
        hasAllLengthItems != this.hasAllLengthItems;

      this.singleCountItemIndex = singleCountItemIndex;
      this.singleLengthItemIndex = singleLengthItemIndex;
      this.onlyOneLengthOrCountItemRemaining = 
        (countItemsIndices.length === 1 && lengthItemsIndices.length === 0)
        || (lengthItemsIndices.length === 1 && countItemsIndices.length === 0); 
      this.hasAllCountItems = hasAllCountItems;
      this.hasAllLengthItems = hasAllLengthItems;

      if (gridNeedsRefresh && this.mepGrid?.dxGrid?.instance) {
        this.mepGrid.dxGrid.instance.refresh();
      }

      this.items = clonedItems;
    }  else {
      this.gridOptions.dataSource = stateItems;
  
      const hasSingleCountItem = this.hasSingleMeasureTypeItem(stateItems, ItemMeasureType.Count);
      const hasSingleLengthItem = this.hasSingleMeasureTypeItem(stateItems, ItemMeasureType.Length);
      const hasAllCountItems = this.hasAllMeasureTypeItems(stateItems, ItemMeasureType.Count);
      const hasAllLengthItems = this.hasAllMeasureTypeItems(stateItems, ItemMeasureType.Length);

      // It is tricky to get the MEP grid to refresh lines that have not changed, which 
      // is needed here.  So we determinine these cases ourselves and manually refesh.
      const needRefresh = this.gridNeedsRefresh(stateItems, hasSingleCountItem, hasSingleLengthItem, hasAllCountItems, hasAllLengthItems);

      this.hasSingleCountItem = hasSingleCountItem;
      this.hasSingleLengthItem = hasSingleLengthItem;
      this.hasAllCountItems = hasAllCountItems;
      this.hasAllLengthItems = hasAllLengthItems;

      if (needRefresh && this.mepGrid?.dxGrid?.instance) {
        this.mepGrid.dxGrid.instance.refresh();
      }
      
      this.items = stateItems;
    }
  }

  // Remove when CT_AssemblyItemsEnhancements is enabled
  gridNeedsRefresh(items: AssemblyItem[], hasSingleCountItem: boolean, hasSingleLengthItem: boolean, hasAllCountItems: boolean, hasAllLengthItems: boolean) {
    return this.items?.length != items?.length ||
      hasSingleCountItem != this.hasSingleCountItem ||
      hasSingleLengthItem != this.hasSingleLengthItem ||
      hasAllCountItems != this.hasAllCountItems ||
      hasAllLengthItems != this.hasAllLengthItems;
  }

  hasSingleMeasureTypeItem(items: AssemblyItem[], measureType: ItemMeasureType) { // Remove when CT_AssemblyItemsEnhancements is enabled
    return items != undefined && items.filter(item => item.measureType === measureType).length === 1;
  }

  hasAllMeasureTypeItems(items: AssemblyItem[], measureType: ItemMeasureType) { // Remove when CT_AssemblyItemsEnhancements is enabled
    return items != undefined && items.filter(item => item.measureType === measureType).length === items.length;
  }

  measureIsNotEditable() { // Rename this method when CT_AssemblyItemsEnhancements is removed
    return (this.isInEditMode && this.isLinked) || this.isInLinkingMode;
  }

  disableCellEditor(dataField: string, rowIndex: number, rowData: any): boolean {
    console.log('disableCellEditor', 'callCount_disableCellEditor', this.callCount_disableCellEditor++, 'rowIndex', rowIndex);

    let disabled = false;

    if (this.featureAssemblyItemsEnhancements) {
      if (dataField === 'calculationBase') {
        return rowData['isCalculationBaseEditable'] === false; //TODOSS - maybe switch meaning
      }
    } else {
      if (this.measureIsNotEditable() && dataField === 'measureType') {
        const item: AssemblyItem = rowData;
        if (this.takeoffHasCountMeasureType && !this.takeoffHasLengthMeasureType && this.hasAllCountItems)
          disabled = true;
        else if (this.takeoffHasLengthMeasureType && !this.takeoffHasCountMeasureType && this.hasAllLengthItems)
          disabled = true;
        else if (item.measureType === ItemMeasureType.Count && this.takeoffHasCountMeasureType && this.hasSingleCountItem)
          disabled = true;
        else if (item.measureType === ItemMeasureType.Length && this.takeoffHasLengthMeasureType && this.hasSingleLengthItem)
          disabled = true;
      }
    }
    
    return disabled;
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

    //Required to enable or disable the HowMany column when calculation base is changed from/to Absolute
    if (this.featureAssemblyItemsEnhancements) {
      this.gridOptions.onCellPrepared = this.onCellPrepared.bind(this); //this.onCellPrepared; 
      this.gridOptions.onEditingStart = this.onEditingStart.bind(this); //this.onEditingStart;

      this.columnDefinitions.registerBaseValueCallback(this.onLookupBaseValues.bind(this));
    }
  }

  onSelectionChanged(e) {
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onLookupBaseValues(options: { data?: any; key?: any }) : CalculationBaseTypeCombination {
    if (options.data && this.onlyOneLengthOrCountItemRemaining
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
      if (event.data.isCalculationBaseEditable === false) {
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
    if (this.featureAssemblyItemsEnhancements) {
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
    } else {  
      const sameTypeItems = allItems.filter(item => item.measureType === assemblyItem.measureType);
      return sameTypeItems.length === 1 && this.measureIsNotEditable();
    }
  }

  configureDeleteTooltipText() {
    this.deleteTooltipText$ = this.selectedRow$.pipe(
      takeUntil(this.unsubscribe$),
      distinctUntilChanged(),
      map((row) => {
        const allItems = this.getAllAssemblyItems();
        const key = this.getItemDeleteTooltipKey(row, allItems);
        return this.translocoService.translate(key);
      })
    );
  }

  getItemDeleteTooltipKey(row: AssemblyItem, allItems: AssemblyItem[]): string {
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
        const allItems = this.getAllAssemblyItems();
        return this.getItemDeleteIsDisabled(row, allItems);
      })
    );
  }

  getItemDeleteIsDisabled(row: AssemblyItem, allItems: AssemblyItem[]): boolean {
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
        this.assemblyItemsFacade.itemMeasureTypeChanged(change.key.assemblyItemId, change.data.measureType);
      } else if (this.featureAssemblyItemsEnhancements) { //New property used only with CT_AssemblyItemsEnhancements
        if (changeKeys.includes(this.columnDefinitions.baseNew.dataField)) {
          this.assemblyItemsFacade.itemCalculationBaseChanged(change.key.assemblyItemId, change.data.calculationBase);
        }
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