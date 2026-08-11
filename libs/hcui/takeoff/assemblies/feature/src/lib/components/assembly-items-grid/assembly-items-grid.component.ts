import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AssemblyFacade, AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { DataLoadErrorComponent } from '@hcworkspace/shared/user-interface/error-templates';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridHelperService,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createCustomLoad,
  createCustomSave,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';
import {
  AssemblyItemsGridDefinition,
  CalculationBaseTypeCombination,
} from './configuration/assembly-items-grid-column-definition';
import { AssemblyCategory, AssemblyType, CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { cloneDeep } from 'lodash';

enum AssemblyItemDeleteDisableReason {
  NoItemSelected,
  NotEnoughItems,
  LastNonAbsoluteItem,
  LastItemOfItsType,
}

const specializedAssemblyItemsGridSettingsKey = 'specializedAssemblyItemsGrid';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
  providers: [AssemblyItemsFacade, AssemblyFacade],
  imports: [SharedUserInterfaceMepGridModule, DataLoadErrorComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class AssemblyItemsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('unableLoadDataTemplate') unableLoadDataTemplate: TemplateRef<any>;

  @Input() assemblyCategory: AssemblyCategory;
  @Output() addItemClicked = new EventEmitter<void>();

  private coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly userSettingsApi = inject(UserSettingsApi);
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
    idOfLastRemainingLengthOrCountItem: null,
  };

  defaultAllowedBaseValues: CalculationBaseTypeCombination = CalculationBaseTypeCombination.All;

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private assemblyFacade: AssemblyFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private viewContainerRef: ViewContainerRef,
    private mepGridHelperService: MEPGridHelperService
  ) {
    this.coreTakeoffApi.takeoffStarted$
      .pipe(
        takeUntilDestroyed(),
        withLatestFrom(this.assemblyFacade.assemblyType$, this.assemblyItemsFacade.assemblyItems$)
      )
      .subscribe(([takeoff, assemblyType, items]) => {
        this.isInEditMode = takeoff.mode === TakeoffMode.Edit;
        this.isInLinkingMode = takeoff.isLinked;
        this.configureGridFromAssemblyData(assemblyType, items);
      });

    this.coreTakeoffApi.contentLoadFailed$
      .pipe(
        takeUntilDestroyed(),
        filter((contentLoadFailed) => contentLoadFailed)
      )
      .subscribe((_) => {
        this.mepGridHelperService.replaceNoDataElement(
          this.mepGrid?.dxGrid?.instance,
          this.viewContainerRef,
          this.unableLoadDataTemplate
        );
      });
  }

  ngOnInit() {
    this.itemArrayStore = new ArrayStore({ key: 'assemblyItemId' });

    const allowEditing = this.assemblyCategory !== AssemblyCategory.Designation;

    let columns: MEPColumnOptions[] = [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      { ...this.columnDefinitions.base, allowEditing: allowEditing },
      { ...this.columnDefinitions.howMany, allowEditing: allowEditing },
      { ...this.columnDefinitions.howOften, allowEditing: allowEditing },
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

    this.assemblyItemsFacade.assemblyItems$
      .pipe(withLatestFrom(this.assemblyFacade.assemblyType$), takeUntil(this.unsubscribe$))
      .subscribe(([items, assemblyType]) => {
        this.configureGridFromAssemblyData(assemblyType, items);
      });

    this.coreTakeoffApi.isMeasureLinked$
      .pipe(
        filter((isMeasureLinked) => isMeasureLinked != undefined || isMeasureLinked != null),
        distinctUntilChanged(),
        withLatestFrom(this.assemblyFacade.assemblyType$, this.assemblyItemsFacade.assemblyItems$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isMeasureLinked, assemblyType, items]) => {
        this.isLinked = isMeasureLinked;
        this.configureGridFromAssemblyData(assemblyType, items);
      });
  }

  private configureGridFromAssemblyData(assemblyType: AssemblyType, items: AssemblyItem[]) {
    this.initFromAssemblyType(assemblyType);
    this.initFromAssemblyItems(items, assemblyType);

    this.selectedRow.next(undefined); // initially no row is selected
  }

  initFromAssemblyType(assemblyType: AssemblyType) {
    if (this.calculationBaseIsNotEditable()) {
      // Otherwise the user can change the calculation base to any value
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
    } else if (
      countItemsIndices.length === arrayLength ||
      countItemsIndices.length + absoluteItemsCount === arrayLength
    ) {
      hasAllCountItems = true;
    } else if (
      lengthItemsIndices.length === arrayLength ||
      lengthItemsIndices.length + absoluteItemsCount === arrayLength
    ) {
      hasAllLengthItems = true;
    }

    const singleCountItemIndex = countItemsIndices.length === 1 ? countItemsIndices[0] : -1;
    const singleLengthItemIndex = lengthItemsIndices.length === 1 ? lengthItemsIndices[0] : -1;

    if (this.calculationBaseIsNotEditable()) {
      // Disable the editing of the calculation base for the last remaining count or length item
      if (
        singleCountItemIndex > -1 &&
        (assemblyType === AssemblyType.Count || assemblyType === AssemblyType.LengthAndCount)
      ) {
        clonedItems[singleCountItemIndex]['isCalculationBaseDisabled'] = true;
      }
      if (
        singleLengthItemIndex > -1 &&
        (assemblyType === AssemblyType.Length || assemblyType === AssemblyType.LengthAndCount)
      ) {
        clonedItems[singleLengthItemIndex]['isCalculationBaseDisabled'] = true;
      }
    }

    if (this.gridOptions && this.gridOptions.dataSource) {
      this.gridOptions.dataSource = clonedItems;
    }

    // It is tricky to get the MEP grid to refresh lines that have not changed, which
    // is needed here. So we determine these cases ourselves and manually refesh.
    // If any property changes, we need to refresh the grid
    const gridNeedsRefresh =
      this.itemsPropertiesCache.items.length != clonedItems.length ||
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
      items: clonedItems,
      idOfLastRemainingLengthOrCountItem: null,
    };
    if (countItemsIndices.length === 1 && lengthItemsIndices.length === 0) {
      this.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem = clonedItems[countItemsIndices[0]].assemblyItemId;
    } else if (lengthItemsIndices.length === 1 && countItemsIndices.length === 0) {
      this.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem = clonedItems[lengthItemsIndices[0]].assemblyItemId;
    }

    if (this.mepGrid?.dxGrid?.instance) {
      // Unselect the row on any change. This makes sure the toolbar is updated correctly.
      // It can also be done only when the grid needs refresh, but it might get confusing for the user when the row in unselected and when it is not.
      this.mepGrid.dxGrid.instance.selectRows([], false);
      if (gridNeedsRefresh) {
        this.mepGrid.dxGrid.instance.refresh();
      }
    }
  }

  calculationBaseIsNotEditable() {
    return (this.isInEditMode && this.isLinked) || this.isInLinkingMode;
  }

  disableCellEditor(dataField: string, rowIndex: number, rowData: any): boolean {
    if (dataField === 'calculationBase') {
      return rowData['isCalculationBaseDisabled'] === true;
    }
    return false;
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText =
      this.assemblyCategory !== AssemblyCategory.Designation
        ? this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.noItems')
        : this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.noDesignationItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customSave: createCustomSave({
        userSettingsApi: this.userSettingsApi,
        storageKey: specializedAssemblyItemsGridSettingsKey,
        stateParts: ['columns'],
      }),

      customLoad: createCustomLoad({
        userSettingsApi: this.userSettingsApi,
        storageKey: specializedAssemblyItemsGridSettingsKey,
      }),
    };
    this.gridOptions.onSaving = this.onSaving.bind(this);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);

    this.gridOptions.toolbarOptions.visible = this.assemblyCategory !== AssemblyCategory.Designation;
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
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onLookupBaseValues(options: { data?: any; key?: any }): CalculationBaseTypeCombination {
    if (options.key && options.key.assemblyItemId === this.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem) {
      // If this is the last remaining length or count item,
      // we need to disallow the user from changing the calculation base to Absolute
      return CalculationBaseTypeCombination.CountAndLength;
    }
    return this.defaultAllowedBaseValues;
  }

  //Set the styling of the frequency cell when the assembly is changed/opened
  onCellPrepared(event) {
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

    //All grid cells are read-only when the assembly is a designation
    if (this.assemblyCategory === AssemblyCategory.Designation && event.rowType === 'data') {
      event.cellElement.classList.add('read-only-cell');
    }
  }

  //Prevent the user from editing the frequency cell when the calculation base is Absolute
  onEditingStart(event) {
    if (event.data.calculationBase === CalculationBaseType.Absolute && event.column.dataField === 'frequency') {
      event.cancel = true;
    }
  }

  private getAllAssemblyItems(): AssemblyItem[] {
    return (this.mepGrid?.dxGrid?.dataSource ?? []) as AssemblyItem[];
  }

  private canDeleteLastAssemblyItemOfType(
    assemblyItem: AssemblyItem,
    numberOfItems: number
  ): { itemCanBeDeleted: boolean; reason?: AssemblyItemDeleteDisableReason } {
    if (!assemblyItem) {
      return { itemCanBeDeleted: false, reason: AssemblyItemDeleteDisableReason.NoItemSelected };
    }

    if (numberOfItems < 2) {
      return { itemCanBeDeleted: false, reason: AssemblyItemDeleteDisableReason.NotEnoughItems };
    }

    if (assemblyItem.assemblyItemId === this.itemsPropertiesCache.idOfLastRemainingLengthOrCountItem) {
      // We should not allow the user to remove the last Count or Length item
      return { itemCanBeDeleted: false, reason: AssemblyItemDeleteDisableReason.LastNonAbsoluteItem };
    }

    if (this.calculationBaseIsNotEditable() && assemblyItem['isCalculationBaseDisabled'] === true) {
      // We should not allow the user to remove the last Count or the last Length item
      return { itemCanBeDeleted: false, reason: AssemblyItemDeleteDisableReason.LastItemOfItsType };
    }

    return { itemCanBeDeleted: true };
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
    const canDelete = this.canDeleteLastAssemblyItemOfType(row, allItems.length);
    if (canDelete.itemCanBeDeleted === false) {
      switch (canDelete.reason) {
        case AssemblyItemDeleteDisableReason.NoItemSelected:
          tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.selectRowToDelete';
          break;
        case AssemblyItemDeleteDisableReason.NotEnoughItems:
          tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty';
          break;
        case AssemblyItemDeleteDisableReason.LastNonAbsoluteItem:
          tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.assemblyMustNotContainOnlyAbsoluteItems';
          break;
        case AssemblyItemDeleteDisableReason.LastItemOfItsType:
          tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.assemblyMustContainCountAndLengthItems';
          break;
      }
    } else {
      tooltipTextKey = 'assembliesTakeoffFeature.assemblyItems.deleteButtonTooltip';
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
    const isDisabled = this.canDeleteLastAssemblyItemOfType(row, allItems.length).itemCanBeDeleted === false;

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
