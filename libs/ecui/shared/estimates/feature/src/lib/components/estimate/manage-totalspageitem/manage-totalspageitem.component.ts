import {
  Component,
  EventEmitter,
  Output,
  Input,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  AfterViewChecked,
  OnChanges,
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  BreadcrumbItem,
  MoreKeys,
  DropdownItem,
  BsConfirmModalComponent,
  ConfirmModalData,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  CommandRouter,
  TableGetRowInfo,
  ButtonTypes,
} from '@hcworkspace/ecui/ui-common';
import {
  DisplayCategory,
  FieldPath,
  TranslationLanguageChanged,
  ValuesProvider,
  FormatParse,
  FocusHelper,
  UndoRedoStack,
  FieldUtils,
} from '@hcworkspace/ecui/utils-common';
import {
  SimpleColumnInfo,
  DataType,
  ValueToText,
  ConditionInfo,
  ChangeMethod,
  ChangeType,
} from '@hcworkspace/ecui/utils-common-model';
import { Subscription } from 'rxjs';
import { Guid } from 'guid-typescript';
import { CostType } from '../../../data/CostType';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { cloneDeep } from 'lodash';
import { TotalsPageItem, TotalsPageItemType } from '../../../data/totalspageitem';
import { TotalsPageItemDto } from '../../../data/totalspageitemdto';
import { EstimateChangeNotifier } from '../../../services/EstimateDataAccess';
import { UndoRedoToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';

//type breadcrumbAction2 = "to-estimate" | "none";
export enum BreadcrumbAction {
  None = 0,
  ToEstimate = 1,
}

// this class is for editing the TotalsPageItem and it contains properties specifically
// for displaying data in the Table component.  We have these properties because
// we want a very specific display for the different types of table rows
export class TotalsPageEditItem {
  get id(): string {
    return this.totalsPageItem ? this.totalsPageItem.id : '';
  }
  public totalsPageItem: TotalsPageItem;
  public typeDisplay: string;

  constructor(totalsPageItem?: TotalsPageItem, costTypes?: CostType[], typeDisplay?: string) {
    this.typeDisplay = typeDisplay ?? '';
    this.totalsPageItem = totalsPageItem ?? new TotalsPageItem('', '');
    this.setupCostTypeDisplay(costTypes);
  }

  public get name(): string {
    return this.totalsPageItem.name;
  }

  public set name(value: string) {
    this.totalsPageItem.name = value;
  }

  public get order(): number {
    return this.totalsPageItem.order;
  }

  public get type(): TotalsPageItemType {
    return this.totalsPageItem.type;
  }

  //to display in column
  public get activeColumnDisplay(): boolean {
    return this.totalsPageItem.active;
  }

  //to display in column
  public get nameColumnDisplay(): string {
    return this.totalsPageItem.name;
  }

  //to display in column
  public get typeColumnDisplay(): string {
    return this.typeDisplay;
  }

  //to display in column
  public get valueColumnDisplay(): number {
    return this.totalsPageItem.value;
  }

  //to display in column
  public get costTypeColumnDisplay(): string {
    return this._costTypeColumnDisplay;
  }

  private _costTypeColumnDisplay = '';

  // call this when user changes settings
  public setupCostTypeDisplay(costTypes: { code: string; name: string }[]) {
    this._costTypeColumnDisplay = '';
    //let costTypes: CostType[] = [];
    if (this.totalsPageItem.isMarkup || this.totalsPageItem.isSubtotal) {
      const costTypeNames = [];
      if (this.totalsPageItem.restrictToCostTypes) {
        this.totalsPageItem.restrictToCostTypes.forEach((costTypeCode) => {
          let costType = costTypes.find((ct) => ct.code === costTypeCode);
          if (costType) {
            costTypeNames.push(costType.name);
          }
        });

        if (costTypeNames.length) {
          this._costTypeColumnDisplay = costTypeNames.join(', ');
        } else {
          this._costTypeColumnDisplay = '';
        }
      }
    }
  }

  static nameToSearchEntry(tpei: TotalsPageEditItem, totalsPageItemList: TotalsPageEditItem[]): string {
    const indexString = FormatParse.getFormattedNumberText(totalsPageItemList.indexOf(tpei) + 1, '');
    const indexMaxString = FormatParse.getFormattedNumberText(totalsPageItemList.length, '');
    let padding = indexMaxString.length - indexString.length;
    let name = '';
    while (padding--) {
      name += ' ';
    }

    name += indexString + ' ' + tpei.totalsPageItem.name;
    return name;
  }
}

@Component({
  selector: 'twineworkspace-manage-totalspageitem',
  templateUrl: './manage-totalspageitem.component.html',
  styleUrls: ['./manage-totalspageitem.component.scss'],
  standalone: false
})
export class ManageTotalsPageItemComponent implements AfterViewInit, OnDestroy, OnChanges, AfterViewChecked {
  breadcrumbItems: BreadcrumbItem[] = [];
  totalsPageItemColumnInfos: SimpleColumnInfo[] = [];
  //totalsPageItemColumnHeadersLogic: SortingColumnHeadersLogic<TotalsPageEditItem>;
  totalsPageItem: TotalsPageEditItem;
  totalsPageItemList: TotalsPageEditItem[] = [];
  moreMenuItems: DropdownItem[] = [];
  createTypeTextMap: ValueToText[];
  get showEditMarkupPanel(): boolean {
    return this.totalsPageItem?.totalsPageItem && this.totalsPageItem.totalsPageItem.isMarkup;
  }
  get showEditSubtotalPanel(): boolean {
    return this.totalsPageItem?.totalsPageItem && this.totalsPageItem.totalsPageItem.isSubtotal;
  }
  get showEditSpacerPanel(): boolean {
    return this.totalsPageItem?.totalsPageItem && this.totalsPageItem.totalsPageItem.isSpacer;
  }
  get showEmptyPanel(): boolean {
    return !(this.showEditMarkupPanel || this.showEditSubtotalPanel || this.showEditSpacerPanel);
  }
  private translationLanguageChanged: TranslationLanguageChanged;
  public tableGetRowInfo: TableGetRowInfo;
  //selectedSubtotalIsNew = false;
  //selectedMarkupIsNew = false;
  //selectedSpacerIsNew = false;
  @Input() focusByFieldName = '';

  totalsPageItemToDelete: TotalsPageEditItem;
  totalsPageItemToActiveOrDeactive: TotalsPageEditItem;
  isSnackbarVisible: boolean;
  deleteOrDeactivate: string;
  selectedIndex: number;
  focusHelper = new FocusHelper();
  public activateColumnFieldName = FieldPath.nameof<TotalsPageEditItem>('activeColumnDisplay');

  @ViewChild('totalsPageConfirmModal') totalsPageConfirmModal: BsConfirmModalComponent;
  @Input() filterValuesProvider = new ValuesProvider();

  private _estimateName: string;
  // No need to put estimateName inside Input and prefix setter w/ set; just use below
  @Input() set estimateName(name: string) {
    this._estimateName = name;
    this.setBreadcrumbs();
  }

  @Input() set isVisible(visible: boolean) {
    if (visible) {
      this.setBreadcrumbs();
    }
  }

  private _undoRedoStack: UndoRedoStack;
  @Input() set undoRedoStack(undoRedoStack: UndoRedoStack) {
    this._undoRedoStack = undoRedoStack;
    this.undoRedoToolbarHelper.setUndoRedoStack(undoRedoStack);
  }
  get undoRedoStack(): UndoRedoStack {
    return this._undoRedoStack;
  }

  @Input() set commandRouter(value: CommandRouter) {
    this.undoRedoToolbarHelper.setCommandRouter(value);
  }

  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];
  // private _fieldInfoDisplayCategories: DisplayCategory[] = [];

  // @Input("fieldInfoDisplayCategories") set fieldInfoDisplayCategories(value: DisplayCategory[]) {
  //   this._fieldInfoDisplayCategories = value;
  // }
  // get fieldInfoDisplayCategories():DisplayCategory[] { return this._fieldInfoDisplayCategories; }

  //@Input() estimate: Estimate;

  @Input() totalsPageItems: TotalsPageItem[];

  /*
  @Input() set totalsPageItems(totalsPageItems: TotalsPageItem[]) {
    if (this.totalsPageItemList.length > 0 && this.initialId !== undefined) {
      this.totalsPageItem = this.totalsPageItemList.find(tpei => tpei.totalsPageItem.id === this.initialId);
    }

    this.loadFromTotalsPageItems(totalsPageItems);
  }
*/
  @Input() selectedId: string;
  /*
  @Input() set initiallySelectedId(id: string) {
    if (this.totalsPageItemList.length > 0 && id) {
      this.totalsPageItem = this.totalsPageItemList.find(tpei => tpei.totalsPageItem.id === id);
      if ( ! this.totalsPageItem && this.totalsPageItemList.length > 1) {
        this.totalsPageItem = this.totalsPageItemList[1]; // pick the first item past the net costs
      }
    }
  }
*/
  @Input() set costTypes(costTypes: CostType[]) {
    this.loadFromCostTypes(costTypes ?? []);
  }

  private _costTypes: CostType[];
  get costTypes(): CostType[] {
    return this._costTypes;
  }

  @Output() panelVisible = new EventEmitter<boolean>();

  @Output() fieldChanged = new EventEmitter<{
    id: string;
    fieldName: string;
    oldValue: string | number | boolean | string[] | ConditionInfo[];
    newValue: string | number | boolean | string[] | ConditionInfo[];
  }>();

  // Outputs are always created, so don't change them to undef and check against undef
  @Output() itemDeleted = new EventEmitter<TotalsPageItem>();
  @Output() itemAdded = new EventEmitter<{ item: TotalsPageItem; method: ChangeMethod }>();
  @Output() restoreItem = new EventEmitter<TotalsPageItem>();

  undoRedoToolbarHelper: UndoRedoToolbarHelper;
  protected ButtonTypes = ButtonTypes;

  constructor(
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
    private ecNotifier: EstimateChangeNotifier
  ) {
    this.undoRedoToolbarHelper = new UndoRedoToolbarHelper(this.translation);

    this.tableGetRowInfo = new TableGetRowInfo();
    this.tableGetRowInfo.getToggleInfo = (row: TotalsPageEditItem) => this.totalsPageItemGetRowToggleInfo(row);
    this.tableGetRowInfo.getDisplayInfo = (row: TotalsPageEditItem) => this.getRowDisplayInfo(row);
    this.tableGetRowInfo.getDragDropInfo = (row: TotalsPageEditItem) => this.getRowDragDropInfo(row);

    //this.totalsPageItemColumnHeadersLogic = new SortingColumnHeadersLogic<TotalsPageEditItem>();
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngAfterViewInit() {
    this.setBreadcrumbs();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.undoRedoToolbarHelper.destroy();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnChanges() {
    if (this.totalsPageItems) {
      this.loadFromTotalsPageItems();
    }

    if (this.selectedId) {
      if (this.totalsPageItemList.length > 0) {
        this.totalsPageItem = this.totalsPageItemList.find(
          (tpei) => tpei.totalsPageItem.id === this.selectedId
        );
      }
    }

    if (this.totalsPageItems && !this.totalsPageItem && this.totalsPageItemList.length > 1) {
      this.totalsPageItem = this.totalsPageItemList[1]; // pick the first item past the net costs
    }
  }

  /*
  setFocusToFieldByFieldName(rowId: string, fieldName: string) {
    const totalsPageItem = this.totalsPageItemList.find(tpi => tpi.totalsPageItem.id == rowId);
    if (totalsPageItem) {
      this.totalsPageItem = totalsPageItem;
      this.focusByFieldName = fieldName;
      //this.focusHelper.requestFocusAndSelectOnId("variableName");
    }
  }
*/

  // there will be three types of things  we manage - Subtotal, Markup, and Spacer
  createTotalsPageItem(event: string) {
    const index = this.totalsPageItemList.indexOf(this.totalsPageItem);
    const order = this.calculateInsertedOrder(index);

    let type = TotalsPageItemType.Markup;
    if (event === 'subtotal') {
      type = TotalsPageItemType.Subtotal;
    } else if (event === 'spacer') {
      type = TotalsPageItemType.Spacer;
    }

    const totalsPageItem = this.createTotalsPageEditItem(type, order);
    this.addTotalsPageEditItem(totalsPageItem);
  }

  calculateInsertedOrder(index: number) {
    if (index <= 0) {
      index = 1;
    }

    const currentItem = this.totalsPageItemList[index];
    const previousItem = this.totalsPageItemList[index - 1];

    if (currentItem && previousItem && currentItem.totalsPageItem.isGrandTotal) {
      return previousItem.totalsPageItem.order + 1;
    }

    const diff = currentItem && previousItem ? currentItem.totalsPageItem.order - previousItem.totalsPageItem.order : 0;
    const order = previousItem ? previousItem.totalsPageItem.order + diff / 2 : 0;

    return order;
  }

  createTotalsPageEditItem(type: TotalsPageItemType, order: number): TotalsPageEditItem {
    const newItem = new TotalsPageItem('', Guid.create().toString(), '', type);
    newItem.order = order;

    let newTotalsPageEditItem: TotalsPageEditItem;

    if (type === TotalsPageItemType.Subtotal) {
      this.focusByFieldName = 'name'; //selectedSubtotalIsNew = true;
      newItem.compoundingSubtotal = true;
      newItem.applyToMarkupsAndTotals = [];
    } else if (type === TotalsPageItemType.Markup) {
      this.focusByFieldName = 'name'; //selectedMarkupIsNew =  = true;
    } else if (type === TotalsPageItemType.Spacer) {
      this.focusByFieldName = 'name'; //selectedSpaceIsNew =  = true;
    }

    const typeDisplay = this.getTypeDisplay(newItem);
    newTotalsPageEditItem = new TotalsPageEditItem(newItem, this.costTypes, typeDisplay);

    return newTotalsPageEditItem;
  }

  addTotalsPageEditItem(newTotalsPageEditItem: TotalsPageEditItem) {
    if (newTotalsPageEditItem) {
      this.totalsPageItem = newTotalsPageEditItem;
      this.createTypeTextMap = [];
      this.totalsPageItemList = [...this.totalsPageItemList, this.totalsPageItem];
      //this.totalsPageItemColumnHeadersLogic.rows = this.totalsPageItemList;

      this.totalsPageItemList.sort((a,b) => TotalsPageItem.sort(a,b));
      this.itemAdded.emit({ item: this.totalsPageItem.totalsPageItem, method: ChangeMethod.RowAdd });
      this.createTypeTextMaps();
    }
  }

  totalsPageItemGetRowToggleInfo = (
    item: TotalsPageEditItem
  ): { hideToggle: boolean; disableToggle: boolean; toggleIsOn: boolean } => {
    const info = { hideToggle: false, disableToggle: false, toggleIsOn: false };
    const tpi = item.totalsPageItem;

    if (tpi.active) {
      info.toggleIsOn = true;
    }

    if (tpi.isNetCosts) {
      info.hideToggle = true;
    } else if (tpi.isGrandTotal) {
      info.hideToggle = true;
    }

    return info;
  };

  getRowDragDropInfo = (tpei: TotalsPageEditItem): { isRowToDrag: boolean } => {
    const DragDropInfo = { isRowToDrag: false };

    if (tpei && (tpei.totalsPageItem.isNetCosts || tpei.totalsPageItem.isGrandTotal)) {
      DragDropInfo.isRowToDrag = false;
    } else {
      DragDropInfo.isRowToDrag = true;
    }
    return DragDropInfo;
  };

  getRowDisplayInfo = (tpei: TotalsPageEditItem): { bkgdColor: string } => {
    const displayInfo = { bkgdColor: '' };

    if (tpei && tpei.totalsPageItem.isSubtotal) {
      displayInfo.bkgdColor = '#f3f3f7';
    }
    return displayInfo;
  };

  // getDependency(tpei: TotalsPageEditItem): TotalsPageEditItem {
  //   if (this.totalsPageItemList) {
  //     return this.totalsPageItemList.find(t => t.totalsPageItem && t.totalsPageItem.active && t.totalsPageItem.applyToMarkupsAndTotals && t.totalsPageItem.applyToMarkupsAndTotals[0] == tpei.totalsPageItem.id);
  //   }

  //   return undefined;
  // }

  invokeCommandOnRow(event: { row: { id: string}; menuItem: string }) {
    if (event?.row) {
      const tpeiRow = event.row as TotalsPageEditItem;
      this.selectedIndex = this.totalsPageItemList.indexOf(tpeiRow);
      const command = event.menuItem;
      if (tpeiRow.totalsPageItem) {
        // We might want to prevent instead of allowing and blanking out the depenency
        // if (command === MoreKeys.Delete || command === MoreKeys.TurnOff) {
        //   const tpei = this.getDependency(event.row);
        //   if (tpei) {
        //     alert("You can't delete or deactivate that because " + tpei.totalsPageItem.name + " depends on it.");
        //     return;
        //   }
        // }

        const tpi = tpeiRow.totalsPageItem;

        // TODO: cover unit tests for duplicate block
        if (command === MoreKeys.Duplicate) {
          let index = this.totalsPageItemList.indexOf(tpeiRow);
          if (index <= 0) {
            index = 1;
          }
          const currentItem = this.totalsPageItemList[index];
          const previousItem = this.totalsPageItemList[index - 1];
          const diff = currentItem.totalsPageItem.order - previousItem.totalsPageItem.order;
          const incrementOrder = diff / (this.totalsPageItemList.length + 1);
          const order = currentItem.totalsPageItem.order + incrementOrder;

          const duplicateTotalsPageEditItem = cloneDeep(tpeiRow);
          this.moreMenuItems.clear();
          duplicateTotalsPageEditItem.totalsPageItem.id = Guid.create().toString();
          duplicateTotalsPageEditItem.totalsPageItem.order = order;
          duplicateTotalsPageEditItem.totalsPageItem.name = FieldUtils.getCopyOfName(
            tpi.name,
            this.totalsPageItemList.map((e) => e.totalsPageItem.name),
            TotalsPageItemDto.constraints.subtotalName.maxLength,
            this.translation.translate('copyOf'),
            this.translation.translate('copyCountOf')
          );
          this.totalsPageItem = duplicateTotalsPageEditItem;
          this.totalsPageItemList = [...this.totalsPageItemList, this.totalsPageItem];
          //this.totalsPageItemColumnHeadersLogic.rows = this.totalsPageItemList;

          this.totalsPageItemList.sort((tpi1, tpi2) => TotalsPageItem.sort(tpi1, tpi2));
          this.itemAdded.emit({ item: this.totalsPageItem.totalsPageItem, method: ChangeMethod.RowDuplicate });
          this.loadMemberMoreMenuItems();
        }
        if (command === MoreKeys.Delete) {
          if (tpi) {
            this.totalsPageItemToDelete = this.totalsPageItemList.find(
              (tp) => tp.totalsPageItem.id === tpi.id
            );
            const isUsed = this.checkForInuse(tpi);
            if (isUsed && isUsed.totalsPageItem.active) {
              this.deleteOrDeactivate = PopupActionTypes.Delete;
              this.showTotalsPageConfirmModal();
            } else {
              if (isUsed && !isUsed.totalsPageItem.active) {
                this.removeApplyToMark(this.totalsPageItemToDelete);
              }
              this.isSnackbarVisible = true;
              this.itemDeleted.emit(this.totalsPageItemToDelete.totalsPageItem);
              this.totalsPageItemList.remove(this.totalsPageItemToDelete);
              this.selectDeletedBottomRow();

              this.ecNotifier.itemsUpdated$.subscribe((changes) => {
                if (this.isSnackbarVisible && this.totalsPageItemToDelete) {
                  let totalsPageItemNameToDelete: string;
                  if (this.totalsPageItemToDelete.totalsPageItem.name.length > 10) {
                    totalsPageItemNameToDelete =
                      this.totalsPageItemToDelete.totalsPageItem.name.substring(0, 10) + '...';
                  } else {
                    totalsPageItemNameToDelete = this.totalsPageItemToDelete.totalsPageItem.name;
                  }

                  const localizationMessage =
                    totalsPageItemNameToDelete +
                    ' ' +
                    this.translation.translate('estimates.estimate.manageTotalsPage.deleteSuccess');
                  this.showSnackbar(
                    localizationMessage,
                    SnackbarEntryMessageType.Success,
                    SnackbarEntryActionType.Undo,
                    this.totalsPageItemToDelete,
                    this.onUndoDelete.bind(this)
                  );
                }
              });
              //added below line. Sometimes, on delete table is nt getting updated.
              //this.totalsPageItemColumnHeadersLogic.rows = [...this.totalsPageItemList];
              this.totalsPageItemList = [...this.totalsPageItemList];
            }
          }
        } else if (command === MoreKeys.TurnOn || command === MoreKeys.TurnOff) {
          const oldValue = tpi.active;
          tpi.active = command === MoreKeys.TurnOn;
          if (oldValue !== tpi.active) {
            // MEPTW-2969, If Deactivated markup which is being referenced in one of the deactive markup, and then if they still want to re-enable, showing the confirmation dialog and set the Apply To  to Default.
            const applyToInfo = this.totalsPageItemList.find(
              (tp) => tp.totalsPageItem.id === tpi.applyToMarkupsAndTotals[0]
            );

            const isUsed = this.checkForInuse(tpi);
            if (isUsed && isUsed.totalsPageItem.active && command !== MoreKeys.TurnOn) {
              this.deleteOrDeactivate = PopupActionTypes.Deactivate;
              this.totalsPageItemToActiveOrDeactive = this.totalsPageItemList.find(
                (tp) => tp.totalsPageItem.id === tpi.id
              );
              this.showTotalsPageConfirmModal();
            } else if (applyToInfo && !applyToInfo.totalsPageItem.active && command === MoreKeys.TurnOn) {
              this.deleteOrDeactivate = PopupActionTypes.Default;
              this.totalsPageItemToActiveOrDeactive = this.totalsPageItemList.find(
                (tp) => tp.totalsPageItem.id === tpi.id
              );
              this.showTotalsPageConfirmModal();
            } else {
              const fieldChangeEvent = {
                id: tpi.id,
                fieldName: FieldPath.nameof<TotalsPageItem>('active'),
                oldValue: oldValue,
                newValue: tpi.active,
              };
              this.fieldChanged.emit(fieldChangeEvent);
            }
          }
        }
      }
    }
  }

  createTypeTextMaps() {
    this.createTypeTextMap = [
      { value: 'markup', text: this.translate('dropdown.markupOption') },
      { value: 'subtotal', text: this.translate('dropdown.subtotalOption') },
      { value: 'spacer', text: this.translate('dropdown.spacerOption') },
    ];
  }

  onRowClick(event: { row: { id: string } }) {
    let totalsPageEditItem = event.row as TotalsPageEditItem;
    let totalsPageItem = totalsPageEditItem?.totalsPageItem;

    if (totalsPageItem.isSubtotal) {
      this.focusByFieldName = ''; //selectedSubtotalIsNew = false;
      this.totalsPageItem = totalsPageEditItem;
    } else if (totalsPageItem.isMarkup) {
      this.focusByFieldName = ''; //selectedMarkupIsNew = false;
      this.totalsPageItem = totalsPageEditItem;
    } else if (totalsPageEditItem.totalsPageItem.isSpacer) {
      this.focusByFieldName = ''; //selectedSpacerIsNew = false;
      this.totalsPageItem = totalsPageEditItem;
    }
  }

  languageChanged() {
    this.createTypeTextMaps();
    this.createColumnInfos();
    this.setBreadcrumbs();
    this.loadMemberMoreMenuItems();

    this.totalsPageItemList.forEach((totalsPageEditItem) => {
      totalsPageEditItem.typeDisplay = this.getTypeDisplay(totalsPageEditItem.totalsPageItem);
    });
  }

  loadMemberMoreMenuItems() {
    this.moreMenuItems.clear();

    let moreMenuItems = new DropdownItem(this.translation.translate('duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.moreMenuItems.push(moreMenuItems);

    moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  createColumnInfos() {
    this.activateColumnFieldName = FieldPath.nameof<TotalsPageEditItem>('activeColumnDisplay');
    this.totalsPageItemColumnInfos = [
      this.createColumnInfo(
        this.activateColumnFieldName,
        this.translate('columns.active'),
        10,
        DataType.Boolean,
        ''
      ),
      this.createColumnInfo(
        FieldPath.nameof<TotalsPageEditItem>('nameColumnDisplay'),
        this.translate('columns.name'),
        60,
        DataType.String,
        ''
      ),
      this.createColumnInfo(
        FieldPath.nameof<TotalsPageEditItem>('typeColumnDisplay'),
        this.translate('columns.type'),
        30,
        DataType.String
      ),
      this.createColumnInfo(
        FieldPath.nameof<TotalsPageEditItem>('valueColumnDisplay'),
        this.translate('columns.value'),
        15,
        DataType.Number,
        'V8:Z-' // variable length, hide zeros
      ),
      this.createColumnInfo(
        FieldPath.nameof<TotalsPageEditItem>('costTypeColumnDisplay'),
        this.translate('columns.restrictTo'),
        40,
        DataType.String,
        ''
        // [{ value: true, text: 'check' }],
        // true
      ),
    ];
  }

  setBreadcrumbs() {
    this.breadcrumbItems = [];
    this.breadcrumbItems.push(
      BreadcrumbItem.createClickItem(this._estimateName, { action: BreadcrumbAction.ToEstimate })
    );
    this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(this.translate('manageBreadcrumbItemLabel')));
  }

  private createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    format?: string,
    valueToTextMap?: any,
    displayAsIcon?: boolean
  ): SimpleColumnInfo {
    const align = dataType === DataType.Number ? 'right' : 'left';
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align, format);

    columnInfo.label = label;
    columnInfo.valueToTextMap = valueToTextMap;
    columnInfo.displayAsIcon = displayAsIcon;

    return columnInfo;
  }

  onChangeTotalsPageItem(event: {
    id: string;
    fieldName: string;
    oldValue: string | number | boolean | string[] | ConditionInfo[];
    newValue: string | number | boolean | string[] | ConditionInfo[];
  }) {
    // something like this
    const totalsPageEditItem = this.totalsPageItemList.find((item) => item.totalsPageItem.id === event.id);
    if (totalsPageEditItem) {
      totalsPageEditItem.totalsPageItem[event.fieldName] = event.newValue;
      if (event.fieldName === 'calcType') {
        totalsPageEditItem.typeDisplay = this.getTypeDisplay(totalsPageEditItem.totalsPageItem);
      }
      if (event.fieldName === 'restrictToCostTypes') {
        totalsPageEditItem.setupCostTypeDisplay(this.costTypes);
      }

      this.totalsPageItem.totalsPageItem[event.fieldName] = event.newValue;
      this.fieldChanged.emit(event);
    }
  }

  // this code double checks the row change and if the row change does not make sense it silently rejects
  // it.  Otherwise, the 'order' fields are updated and the changes emitted.
  rowOrderChange(event: {
    previousIndex: number;
    currentIndex: number;
    updatedTableRows: TotalsPageEditItem[];
  }): boolean {
    let orderChangeAccepted = false;
    const movedFirstItem = event.previousIndex === 0;
    const movedLastItem = event.previousIndex + 1 === this.totalsPageItemList.length;
    this.totalsPageItemList = [...event.updatedTableRows];
    if (movedFirstItem || movedLastItem) {
      // ignore moving first item or last item, undo the change
      moveItemInArray(this.totalsPageItemList, event.currentIndex, event.previousIndex);
    } else if (event.currentIndex === 0) {
      // ignore moving to first position, undo the change
      moveItemInArray(this.totalsPageItemList, event.currentIndex, event.previousIndex);
    } else if (event.currentIndex + 1 >= this.totalsPageItemList.length) {
      // ignore moving to last position, undo the change
      moveItemInArray(this.totalsPageItemList, event.currentIndex, event.previousIndex);
    } else {
      //OK, now we have to reorder.  Start at 1, not 0.  This is our standard behaviour - 0 means no order specified
      let order = 1;
      orderChangeAccepted = true;
      this.totalsPageItemList.forEach((tpei) => {
        if (!(tpei.totalsPageItem.isNetCosts || tpei.totalsPageItem.isGrandTotal)) {
          if (tpei.totalsPageItem.order !== order) {
            const oldValue = tpei.totalsPageItem.order;
            const newValue = order;

            tpei.totalsPageItem.order = order;
            this.fieldChanged.emit({
              id: tpei.totalsPageItem.id,
              fieldName: FieldPath.nameof<TotalsPageItem>('order'),
              oldValue: oldValue,
              newValue: newValue,
            });
          }

          ++order;
        }
      });
    }

    //this.totalsPageItemColumnHeadersLogic.rows = [...this.totalsPageItemList];
    this.totalsPageItemList = [...this.totalsPageItemList];
    return orderChangeAccepted;
  }

  translate(key: string): string {
    return this.translation.translate('estimates.estimate.manageTotalsPage.' + key);
  }

  loadFromCostTypes(costTypes: CostType[]) {
    costTypes.sort((a, b) => a.order - b.order);
    this._costTypes = costTypes;
    this.totalsPageItemList.forEach((tpi) => {
      tpi.setupCostTypeDisplay(costTypes);
    });
  }

  //totalsPageEditItems: TotalsPageEditItem[] = [];

  private loadFromTotalsPageItems() {
    this.totalsPageItemList = [];
    this.totalsPageItems.forEach((tpi) => {
      //this.subtotals.push(tpi);
      const typeDisplay = this.getTypeDisplay(tpi);
      const totalsPageEditItem = new TotalsPageEditItem(tpi, this.costTypes, typeDisplay);
      this.totalsPageItemList.push(totalsPageEditItem);
    });

    //this.totalsPageItemList = [...this.totalsPageEditItems];
    this.totalsPageItemList.sort((a, b) => TotalsPageItem.sort(a,b));
    this.totalsPageItem = this.totalsPageItemList[0]; // focus on the first item = there is always at least the NetCosts item

    //this.totalsPageItemColumnHeadersLogic.rows = this.totalsPageItemList;
    this.totalsPageItemList = [...this.totalsPageItemList];
  }

  breadcrumbClicked(event: { action: BreadcrumbAction }) {
    if (event.action === BreadcrumbAction.ToEstimate) {
      if (this.panelVisible) {
        this.panelVisible.emit(false);
      }
    }
    this.loadFromTotalsPageItems();
  }

  public getTypeDisplay(totalsPageItem: TotalsPageItem): string {
    let text = '';
    const key = this.getTypeDisplayKey(totalsPageItem);
    if (key) {
      text = this.translate(key);
    }

    return text;
  }

  public getTypeDisplayKey(totalsPageItem: TotalsPageItem): string {
    let text = '';
    if (totalsPageItem.isNetCosts) {
      text = 'typeLabels.netCosts';
    } else if (totalsPageItem.isGrandTotal) {
      text = 'typeLabels.grandTotal';
    } else if (totalsPageItem.isSubtotal) {
      text = 'typeLabels.subtotal';
    } else if (totalsPageItem.isSpacer) {
      text = 'typeLabels.spacer';
    } else if (totalsPageItem.isMarkup) {
      if (totalsPageItem.isPercentMarkup) {
        text = 'typeLabels.percent';
      } else if (totalsPageItem.isPerHourMarkup) {
        text = 'typeLabels.perHour';
      } else if (totalsPageItem.isMarginPercentMarkup) {
        text = 'typeLabels.margin';
      } else if (totalsPageItem.isLumpSumMarkup) {
        text = 'typeLabels.lumpSum';
      }
    }

    return text;
  }

  showTotalsPageConfirmModal() {
    if (this.totalsPageConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      if (this.deleteOrDeactivate === PopupActionTypes.Delete) {
        data.title = this.translation.translate(
          'estimates.estimate.manageTotalsPage.modalPopup.deleteConfirmationTitle'
        );
        data.paragraphs = [
          this.translation.translate(
            'estimates.estimate.manageTotalsPage.modalPopup.deleteConfirmationDescriptionInUse'
          ),
        ];
        data.confirmText = '';

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('delete');
      } else if (this.deleteOrDeactivate === PopupActionTypes.Deactivate) {
        data.title = this.translation.translate(
          'estimates.estimate.manageTotalsPage.modalPopup.deactivateConfirmationTitle'
        );
        data.paragraphs = [
          this.translation.translate(
            'estimates.estimate.manageTotalsPage.modalPopup.deactiveConfirmationDescriptionInUse'
          ),
        ];
        data.confirmText = '';

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('ok');
      } else if (this.deleteOrDeactivate === PopupActionTypes.Default) {
        data.title = this.translation.translate(
          'estimates.estimate.manageTotalsPage.modalPopup.activateConfirmationTitle'
        );
        data.paragraphs = [
          this.translation.translate(
            'estimates.estimate.manageTotalsPage.modalPopup.activateConfirmationDescriptionInUse'
          ),
        ];
        data.confirmText = '';

        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('ok');
      }

      this.totalsPageConfirmModal.init(data);
      this.totalsPageConfirmModal.show();
    }
  }

  totalsPageConfirmOk() {
    this.isSnackbarVisible = false;
    if (this.totalsPageItemToDelete && this.deleteOrDeactivate === PopupActionTypes.Delete) {
      if (this.deleteOrDeactivate === PopupActionTypes.Delete) {
        // Remove from others before actual delete
        this.removeApplyToMark(this.totalsPageItemToDelete);
        this.itemDeleted.emit(this.totalsPageItemToDelete.totalsPageItem);
        this.totalsPageItemList.remove(this.totalsPageItemToDelete);
        //this.totalsPageItemColumnHeadersLogic.rows = this.totalsPageItemList;
        this.totalsPageItemList = [...this.totalsPageItemList];
        this.selectDeletedBottomRow();
      }
    } else if (this.totalsPageItemToActiveOrDeactive && this.deleteOrDeactivate === PopupActionTypes.Deactivate) {
      const fieldChangeEvent = {
        id: this.totalsPageItemToActiveOrDeactive.totalsPageItem.id,
        fieldName: FieldPath.nameof<TotalsPageItem>('active'),
        oldValue: true,
        newValue: this.totalsPageItemToActiveOrDeactive.totalsPageItem.active,
      };
      try {
        if (this._undoRedoStack) {
          this._undoRedoStack.startBlock(undefined, ChangeType.Update, ChangeMethod.ReferencedItemDeactivated);
        }
        this.fieldChanged.emit(fieldChangeEvent);
        this.removeApplyToMark(this.totalsPageItemToActiveOrDeactive);
      } finally {
        if (this._undoRedoStack) {
          this._undoRedoStack.endBlock();
        }
      }
    } else if (this.totalsPageItemToActiveOrDeactive && this.deleteOrDeactivate === PopupActionTypes.Default) {
      const apply = this.totalsPageItemList.find(
        (tpi) => tpi.totalsPageItem.id === this.totalsPageItemToActiveOrDeactive.totalsPageItem.id
      );
      try {
        if (this._undoRedoStack) {
          this._undoRedoStack.startBlock(undefined, ChangeType.Update, ChangeMethod.ReferencedItemDeactivated);
        }
        // Emit active
        this.fieldChanged.emit({
          id: apply.totalsPageItem.id,
          fieldName: FieldPath.nameof<TotalsPageItem>('active'),
          oldValue: false,
          newValue: true,
        });

        // Then applyToMarkupsAndTotals
        const oldId = apply.totalsPageItem.applyToMarkupsAndTotals[0];
        apply.totalsPageItem.applyToMarkupsAndTotals = [''];
        this.fieldChanged.emit({
          id: apply.totalsPageItem.id,
          fieldName: FieldPath.nameof<TotalsPageItem>('applyToMarkupsAndTotals'),
          oldValue: [oldId],
          newValue: apply.totalsPageItem.applyToMarkupsAndTotals,
        });
      } finally {
        if (this._undoRedoStack) {
          this._undoRedoStack.endBlock();
        }
      }

      this.totalsPageItem = apply;
      this.totalsPageItemList = [...this.totalsPageItemList];
    }
    this.totalsPageItemToDelete = undefined;
    this.deleteOrDeactivate = PopupActionTypes.None;
  }

  removeApplyToMark(totalsPageItem: TotalsPageEditItem) {
    this.totalsPageItemList.forEach((tpi) => {
      if (tpi.totalsPageItem.applyToMarkupsAndTotals[0] === totalsPageItem.totalsPageItem.id) {
        let oldValue = tpi.totalsPageItem.applyToMarkupsAndTotals[0];
        tpi.totalsPageItem.applyToMarkupsAndTotals = [];
        const fieldChangeEvent = {
          id: tpi.totalsPageItem.id,
          fieldName: FieldPath.nameof<TotalsPageItem>('applyToMarkupsAndTotals'),
          oldValue: [oldValue],
          newValue: tpi.totalsPageItem.applyToMarkupsAndTotals,
        };
        this.fieldChanged.emit(fieldChangeEvent);
      }
    });
  }

  totalsPageConfirmCancel() {
    this.totalsPageItemToDelete = undefined;

    if (this.totalsPageItemToActiveOrDeactive && this.deleteOrDeactivate === PopupActionTypes.Deactivate) {
      this.totalsPageItemToActiveOrDeactive.totalsPageItem.active = true;
      this.totalsPageItemToActiveOrDeactive = undefined;
    }

    if (this.totalsPageItemToActiveOrDeactive && this.deleteOrDeactivate === PopupActionTypes.Default) {
      this.totalsPageItemToActiveOrDeactive.totalsPageItem.active = false;
      this.totalsPageItemToActiveOrDeactive = undefined;
    }
  }

  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('total-page-items', messageType, message, actionType, (data) => action(data), data);
    }
    this.totalsPageItemToDelete = undefined;
  }

  onUndoDelete(totalsPageEditItem: TotalsPageEditItem) {
    if (totalsPageEditItem) {
      totalsPageEditItem.totalsPageItem.isDeleted = false;
      this.restoreItem.emit(totalsPageEditItem.totalsPageItem);
      this.totalsPageItemList = [...this.totalsPageItemList, totalsPageEditItem];
      //this.totalsPageItemColumnHeadersLogic.rows = this.totalsPageItemList;
      this.totalsPageItemList.sort((tpi1, tpi2) => tpi1.totalsPageItem.order - tpi2.totalsPageItem.order);
    }
  }

  selectDeletedBottomRow() {
    //select the next row of deleted row
    if (this.selectedIndex && this.selectedIndex > 0) {
      this.totalsPageItem = this.totalsPageItemList[this.selectedIndex];
      this.selectedIndex = undefined;
    }
  }

  checkForInuse(totalsPageItem: TotalsPageItem) {
    // MEPTW-3693, First check the markup is active, then check applyto
    const activeMarkups = this.totalsPageItemList.filter(
      (tp) => tp.totalsPageItem.isMarkup && tp.totalsPageItem.active
    );
    const isUsed = activeMarkups.find(
      (tp) => tp.totalsPageItem.applyToMarkupsAndTotals[0] === totalsPageItem.id
    );
    if (isUsed) {
      return isUsed;
    }
  }
}

export enum PopupActionTypes {
  Delete = 'delete',
  Deactivate = 'deactivate',
  Default = 'default',
  None = '',
}

export class TpiUndoHelper {
  totalsPageItem: TotalsPageItem;

  constructor(public undoHandler: (fieldName: string) => void) {}

  destroy() {
    if (this.undoneSubject) {
      this.undoneSubject.unsubscribe();
      this.undoneSubject = undefined;
    }
  }

  set undoRedoStack(value: UndoRedoStack) {
    if (value) {
      this.undoneSubject = value.entryUndone.subscribe((data) => {
        if (data && this.totalsPageItem && data.id === this.totalsPageItem.id) {
          this.undoHandler(data.fieldName);
        }
      });
    }
  }

  private undoneSubject: Subscription;
}
