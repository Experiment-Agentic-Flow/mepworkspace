import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssemblyFacade, AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  addOrRemoveReadOnlyCSS,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, map, takeUntil } from 'rxjs/operators';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
  providers: [LicenseFacade, AssemblyItemsFacade, AssemblyFacade]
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
  takeoffHasCountMeasureType = false;
  takeoffHasLengthMeasureType = false;
  hasSingleCountItem = false;
  hasSingleLengthItem = false;
  hasAllCountItems = false;
  hasAllLengthItems = false;
  isInEditMode = false;
  isInLinkingMode = false;
  isLinked = false;

  featureDisableEditorOnCertainCells = false;  // remove this when TruEst_DEV_EditAssemblyAfterTO no longer needed
  featurePreventDeletingRequiredItem = false;  // remove this when TruEst_DEV_EditAssemblyAfterTO no longer needed

  featureAssemblyItemsEnhancements = false;

  constructor(
    private licenseFacade: LicenseFacade,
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

    this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe$)).subscribe(featureFlagData => {
      this.featureDisableEditorOnCertainCells = featureFlagData.TruEst_DEV_EditAssemblyAfterTO;
      this.featurePreventDeletingRequiredItem = featureFlagData.TruEst_DEV_EditAssemblyAfterTO;

      //Retrive and set the value of the feature flag within the state
      //so it will be accesible across the application
      this.featureAssemblyItemsEnhancements = featureFlagData.CT_AssemblyItemsEnhancements;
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


    combineLatest([
      this.assemblyItemsFacade.assemblyItems$,
      this.assemblyFacade.assemblyType$,
      this.coreTakeoffFacade.activeTakeoff$,
    ]).pipe(
      takeUntil(this.unsubscribe$))
      .subscribe(([items, assemblyType, activeTakeoff]) => {
        this.initReadOnly(activeTakeoff.isLinked);

        this.initFromAssemblyType(assemblyType);
        this.initFromAssemblyItems(items);

        this.selectedRow.next(undefined);  // initially no row is selected
      });
  }

  initReadOnly(isLinked: boolean) {
    if (isLinked != this.isLinked) {
      if (this.featureAssemblyItemsEnhancements) {
        this.handleIsCalculationBaseReadonlyChanged(isLinked);
      } else {
        this.handleIsMeasureReadonlyChanged(isLinked);
      }
    }

    this.isLinked = isLinked;
  }

  initFromAssemblyType(assemblyType: AssemblyType) {
    this.takeoffHasCountMeasureType = assemblyType === AssemblyType.Count || assemblyType === AssemblyType.LengthAndCount;
    this.takeoffHasLengthMeasureType = assemblyType === AssemblyType.Length || assemblyType === AssemblyType.LengthAndCount;

    if (this.featureAssemblyItemsEnhancements && this.measureIsNotEditable()) { // Otherwise the user can change the calculation base to any value
      if (assemblyType === AssemblyType.Count) {      
        this.columnDefinitions.setAllowedBaseValuesToCountAndAbsolute();
      } else if (assemblyType === AssemblyType.Length) {
        this.columnDefinitions.setAllowedBaseValuesToLengthAndAbsolute();
      } else if (assemblyType === AssemblyType.LengthAndCount) {
        this.columnDefinitions.setAllowedBaseValuesToDefault();
      }
    }
  }

  initFromAssemblyItems(items: AssemblyItem[]) {
    this.gridOptions.dataSource = items;
  
    if (this.featureDisableEditorOnCertainCells) { // TODOSS - we'll always assume this feature is enabled for absolute items
      let needRefresh = false;
      if (this.featureAssemblyItemsEnhancements) {
        let hasSingleCountItem = false;
        let hasSingleLengthItem = false;
        let hasAllCountItems = false;
        let hasAllLengthItems = false;

        let countItems = 0;
        let lengthItems = 0;
        let absoluteItems = 0;
        let arrayLength = 0;
        if (items != undefined) {
          arrayLength = items.length;
          items.forEach(item => {
            // TODOSS - what to do with items which don't have calculation base yet? - TODOSS check other places where this might be an issue
            const calculationBase = this.getCalculationBase(item);
            if (calculationBase === CalculationBaseType.Count) {
              countItems++;
            } else if (calculationBase === CalculationBaseType.Length) {
              lengthItems++;
            } else if (calculationBase === CalculationBaseType.Absolute) {
              absoluteItems++;
            }
          });
        }

        if (absoluteItems === arrayLength) {
          // TODOSS - all absolute assembly - check the behavior for this situation
        } else if (countItems === arrayLength || countItems + absoluteItems === arrayLength) {
          hasAllCountItems = true;
        } else if (lengthItems === arrayLength || lengthItems + absoluteItems === arrayLength) {
          hasAllLengthItems = true;
        } 

        hasSingleCountItem = countItems === 1;
        hasSingleLengthItem = lengthItems === 1;

        // It is tricky to get the MEP grid to refresh lines that have not changed, which 
        // is needed here.  So we determinine these cases ourselves and manually refesh.
        needRefresh = this.gridNeedsRefresh(items, hasSingleCountItem, hasSingleLengthItem, hasAllCountItems, hasAllLengthItems);

        this.hasSingleCountItem = hasSingleCountItem;
        this.hasSingleLengthItem = hasSingleLengthItem;
        this.hasAllCountItems = hasAllCountItems;
        this.hasAllLengthItems = hasAllLengthItems;
      }  else {
        const hasSingleCountItem = this.hasSingleMeasureTypeItem(items, ItemMeasureType.Count);
        const hasSingleLengthItem = this.hasSingleMeasureTypeItem(items, ItemMeasureType.Length);
        const hasAllCountItems = this.hasAllMeasureTypeItems(items, ItemMeasureType.Count);
        const hasAllLengthItems = this.hasAllMeasureTypeItems(items, ItemMeasureType.Length);

        // It is tricky to get the MEP grid to refresh lines that have not changed, which 
        // is needed here.  So we determinine these cases ourselves and manually refesh.
        needRefresh = this.gridNeedsRefresh(items, hasSingleCountItem, hasSingleLengthItem, hasAllCountItems, hasAllLengthItems);

        this.hasSingleCountItem = hasSingleCountItem;
        this.hasSingleLengthItem = hasSingleLengthItem;
        this.hasAllCountItems = hasAllCountItems;
        this.hasAllLengthItems = hasAllLengthItems;
      }

      if (needRefresh && this.mepGrid) {
        this.mepGrid.dxGrid.instance.refresh();
      }
    }

    this.items = items;
  }

  gridNeedsRefresh(items: AssemblyItem[], hasSingleCountItem: boolean, hasSingleLengthItem: boolean, hasAllCountItems: boolean, hasAllLengthItems: boolean) {
    return this.items?.length != items?.length ||
      hasSingleCountItem != this.hasSingleCountItem ||
      hasSingleLengthItem != this.hasSingleLengthItem ||
      hasAllCountItems != this.hasAllCountItems ||
      hasAllLengthItems != this.hasAllLengthItems;
  }

  hasSingleMeasureTypeItem(items: AssemblyItem[], measureType: ItemMeasureType) {
    return items != undefined && items.filter(item => item.measureType === measureType).length === 1;
  }

  hasAllMeasureTypeItems(items: AssemblyItem[], measureType: ItemMeasureType) {
    return items != undefined && items.filter(item => item.measureType === measureType).length === items.length;
  }

  measureIsNotEditable() { // Rename this method when featureAssemblyItemsEnhancements is removed
    return (this.isInEditMode && this.isLinked) || this.isInLinkingMode;
  }

  disableCellEditor(dataField: string, rowIndex: number, rowData: any): boolean {
    let disabled = false;

    if (this.featureDisableEditorOnCertainCells) {// TODOSS - we'll always assume this feature is enabled for absolute items
      if (this.featureAssemblyItemsEnhancements) {
        if (this.measureIsNotEditable() && dataField === "calculationBase") {
          const item: AssemblyItem = rowData;
          const calculationBase = this.getCalculationBase(item);

          if (calculationBase === CalculationBaseType.Count && this.takeoffHasCountMeasureType && this.hasSingleCountItem)
            disabled = true;
          else if (calculationBase === CalculationBaseType.Length && this.takeoffHasLengthMeasureType && this.hasSingleLengthItem)
            disabled = true;
          // TODOSS - handle all absolute assemblies
        }
      } else {
        if (this.measureIsNotEditable() && dataField === "measureType") {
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
      this.gridOptions.onCellPrepared = this.onCellPrepared;
      this.gridOptions.onEditingStart = this.onEditingStart;
    }
  }

  onSelectionChanged(e) {
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  //Set the styling of the frequency cell when the assembly is changed/opened
  onCellPrepared(event) {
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
    if (event.data.calculationBase === CalculationBaseType.Absolute && event.column.dataField === 'frequency') {
      event.cancel = true;
    }
  }

  getAllAssemblyItems(): AssemblyItem[] {
    return (this.mepGrid?.dxGrid?.dataSource ?? []) as AssemblyItem[];
  }

  cannotDeleteLastAssemblyItemOfType(assemblyItem: AssemblyItem, allItems: AssemblyItem[]): boolean {
    if (!this.featurePreventDeletingRequiredItem) {
      return false;
    }

    if (this.featureAssemblyItemsEnhancements) {
      if (this.measureIsNotEditable()) {
        // We should not allow the user to remove the last Count or Length item
        const baselineCalculationBase = this.getCalculationBase(assemblyItem); // TODOSS - verify if this is still required since we handle it when the assembly is loaded
        if (baselineCalculationBase === CalculationBaseType.Count || baselineCalculationBase === CalculationBaseType.Length) {
          let sameTypeItems = 0;
          for (let item of allItems) {
            const currentCalculationBase = this.getCalculationBase(item); // TODOSS - verify if this is still required since we handle it when the assembly is loaded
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

  private handleIsMeasureReadonlyChanged(readonly: boolean) {

    if (!this.featureDisableEditorOnCertainCells) {

      // This code disables measureType editing on a whole column, but 
      // we do disabling of measureType on a per-cell basis now 

      if (!this.mepGrid || !this.mepGrid.dxGrid) {
        return;
      }

      const measureTypeColumn = this.mepGrid.dxGrid.instance
        .getVisibleColumns()
        .find((column) => column.name === 'measureType');

      if (!measureTypeColumn) {
        return;
      }

      this.mepGrid.dxGrid.instance.columnOption('measureType', 'allowEditing', !readonly);
      this.mepGrid.dxGrid.instance.columnOption(
        'measureType',
        'cssClass',
        addOrRemoveReadOnlyCSS(!readonly, measureTypeColumn.cssClass)
      );
    }
  }

  private handleIsCalculationBaseReadonlyChanged(readonly: boolean) {

    if (!this.featureDisableEditorOnCertainCells) {

      // This code disables calculationBase editing on a whole column, but 
      // we do disabling of calculationBase on a per-cell basis now 

      if (!this.mepGrid || !this.mepGrid.dxGrid) {
        return;
      }

      const calculationBaseColumn = this.mepGrid.dxGrid.instance
        .getVisibleColumns()
        .find((column) => column.name === 'calculationBase');

      if (!calculationBaseColumn) {
        return;
      }

      this.mepGrid.dxGrid.instance.columnOption('calculationBase', 'allowEditing', !readonly);
      this.mepGrid.dxGrid.instance.columnOption(
        'calculationBaseColumn',
        'cssClass',
        addOrRemoveReadOnlyCSS(!readonly, calculationBaseColumn.cssClass)
      );
    }
  }

  // TODOSS - partially duplicated in AssemblyCalculationService (with different type). Check if it possible to consolidate
  getCalculationBase(assemblyItem: AssemblyItem): CalculationBaseType {
    //Fallback to Length
    let calculationBase = CalculationBaseType.Length;

    if (assemblyItem.calculationBase) {
      calculationBase = assemblyItem.calculationBase;
    } else {
      if (assemblyItem.measureType === ItemMeasureType.Count) {
        calculationBase = CalculationBaseType.Count;
      }
    }

    return calculationBase;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
