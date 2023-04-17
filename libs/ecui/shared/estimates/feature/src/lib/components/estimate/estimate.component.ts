// This file is getting TOO long w/ 3300+ lines!!!
import {
  Component,
  ViewChild,
  OnInit,
  OnDestroy,
  ElementRef,
  ChangeDetectorRef,
  EventEmitter,
  AfterViewChecked,
  AfterViewInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormulaResult, VariableValue, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import { CosttypeService, CostTypeDto, CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import {
  EstimateItemService,
  MEPEstimateDto,
  EstimateService,
  AddEstimateTakeoffItem,
  SharedEstimateService,
  EstimateTotalsService,
  EstimatesFacade,
  EstimateItemHistoryService,
  EstimateItemsFacade,
  BrowserListItem,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject, forkJoin, Subscription, Observable, of } from 'rxjs';
import {
  AutoCompleteCustomEditor,
  SpreadsheetComponent,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet.component';
import {
  GridOptions,
  GridOptionsPopupComponent,
  RowHeight,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/grid-options-popup.component';
import { Transition } from './view/transition';
import { TranslocoService } from '@ngneat/transloco';
import { Menu } from '@grapecity/wijmo.input';
import {
  WbsDto,
  WbsTypeClients,
  WbsTypeDto,
  WbsService,
  WbsTypeService,
  WbsEstimateIntersectDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

import { UnitCustomEditor } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/unit-editor/unit-editor.component';

import {
  ConditionCriteria,
  ConditionInfo,
  DataType,
  DisplayCategory,
  FieldPath,
  RepositoryByKey,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TranslationLanguageChanged,
  TrackableChangeUpdate,
  ValuesProvider,
  TrackableChange,
  ChangeType,
  FieldUtils,
  TwineException,
  CanvasLink,
  FieldInfoBase,
} from '@hcworkspace/ecui/utils-common';
import {
  BsSimpleModalComponent,
  ChooseBoxComponent,
  FindCommandExecuter,
  FindCommandNames,
  FindState,
  IsChoosable,
  PanelToolbarItem,
  TitleBarMode,
  TitleBarService,
} from '@hcworkspace/ecui/ui-common';
import { EstimateFilterValuesProvider } from './estimate-filtervaluesprovider/estimate-filtervaluesprovider';
import { ProjectViewService, ProjectViewDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { EstimateItemHelper } from './helpers/EstimateItemHelper';
import { FormulaEngineManager } from './view/formulaengine-manager';
import { FormulaRepository, AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AddEstimateItemComponent } from '@hcworkspace/ecui/shared/components';
import { SidePanelComponent } from 'libs/ecui/ui-common/src/lib/components/side-panel/side-panel.component';
import {
  BsConfirmModalComponent,
  ConfirmModalData,
} from 'libs/ecui/ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { SnackbarService } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service';
import {
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
} from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry';
import { BsComponentModalComponent } from 'libs/ecui/ui-common/src/lib/components/modals/bs-component-modal.component/bs-component-modal.component';
import { MoreKeys } from 'libs/ecui/ui-common/src/lib/components/more-menu/more-menu.component';
import { FormulaEngineService } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import {
  AutoCompleteComponent,
  ChangeMethod,
  CommandRouter,
  CommandState,
  ContextMenuCommand,
  KeyboardEventKey,
  PanelToolbarHelper,
  SpreadsheetRowCellCommandNames,
  ViewConditionInfo,
  ViewInfo,
  ViewInfoKeys,
  ViewInfoOperations,
  ViewInfoType,
  ViewOperationData,
  ViewRec,
  ViewRow,
  ViewState,
  ViewTableRowsChangedReason,
  UndoRedoStack,
  ViewPopupComponent,
  TextInputComponent,
} from '@hcworkspace/ecui/ui-common';
import { SpreadsheetClipboard } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard';
import { UnitsFacade, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Estimate, EstInfo } from '../../data/Estimate';
import { EstimateItem, EstimateItemParentFooter, EstimateItemParentHeader } from '../../data/EstimateItem';
import { TotalsPageItem } from '../../data/totalspageitem';
import { ViewColumnInfo, ViewSortInfo } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info';
import { ViewInfoLoader } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader';
import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totalspagerowitem';
import {
  SelectionCellRange,
  ViewSelection,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-selection';
import { EstimateFieldsLoader } from '../../data/EstimateFieldsLoader';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';
import { EstimateDataAccess } from '../../services/EstimateDataAccess';
import { EstimateItemNotifier, EstimateViewRecManager } from '../../data/EstimateViewRecManager';
import { TypeId } from '../../data/TypeId';
import { ToolbarHelper } from './helpers/ToolbarHelper';
import { UnitRepository, UnitService } from '@hcworkspace/ecui/shared/units/data-access';
import { ModalAdapter } from 'libs/ecui/ui-common/src/lib/components/modals/modal-adapter';
import { EstimateItemCommandExecuter } from './services/estimateitem-commandexecuter';
import { EstimateItemsSpreadsheetRowCellCommandExecuter } from './services/estimateitems-spreadsheetrowcell-commandexecuter';
import { TotalsPageItemsSpreadsheetRowCellCommandExecuter } from './services/totalspageitems-spreadsheetrowcell-commandexecuter';
import { WbsItemsSpreadsheetRowCellCommandExecuter } from './services/wbsitems-spreadsheetrowcell-commandexecuter';

//import { DevConfig } from 'libs/ui-common/src/lib/components/spreadsheet/util/dev-config';
import { WbsChooser } from './helpers/WbsChooser';
import { ChipHelper } from './helpers/ChipHelper';
import { HostListener } from '@angular/core';
import { EstimateViewSortOrGroup } from '../../views/EstimateViewSortOrGroup';
import { EstimateStatusBar } from './estimate-statusbar';
import {
  CostCategory,
  CostCenterDto,
  CostLibraryDto,
  CostLibraryItemService,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibrariesFacade,
  DuplicateImage,
  SystemwbsesFacade,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';
import { ManageTotalsPageItemComponent } from './manage-totalspageitem/manage-totalspageitem.component';
import { Pass, PassTable, PassType, PassValue } from '../../data/pass';
import { TrackableChangeDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
import { ItemExplorerComponent } from '../item-explorer/item-explorer.component';
import { UserAppDataViewModel } from '@hcworkspace/ecui/shared/components';
import { RepriceComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/reprice.component';
import { RepriceDetails } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceEstimateItem';
import { WbsClientInfo, WbsHierarchyNotifier, WbsItemNotifier, WbsTypeNotifier } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { WbsItem } from '../../data/WbsItem';
import { WbsType } from '../../data/WbsType';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import { SelectDialogComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/select-dialog.component';
import {
  selectionInfo,
  SourceInfo,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/selection-model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimateItemCommandNames } from './services/estimateitem-commandnames';

import { DefaultTwineViews } from '../../views/DefaultTwineViews';
import { TablePopupComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/table-popup/table-popup.component';
import { KeyQuantityType, KeyQuantityTypeDto, KeyQuantityTypeService} from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { EstimateAutoCompleteCustomEditor } from './estimate-autocomplete-custom-editor';
import { StateService } from '../../application-services/state.service';

import {
  AnnotationsChange,
  TakeoffCalculatorComponent,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffCalculatorMessageKey,
  GraphicalTakeoffUtils,
  PassesChange
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { KnownAppWindow, Message, MultiWindowService } from 'ngx-multi-window';
import {
  LabEqTradeDto,
  LabEqCrewDto,
  LabEqRateTableDto,
  LabEqType,
  LabEqDbDto,
  LabEqRateTableMemberDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ChooseCrewComponent, ChooseCrewResult, LabEqDataLoader, LabEqAllData } from "@hcworkspace/ecui/shared/labor-equip-databases/feature";
import { CostItem } from '../../data/CostItem';

export enum PtbItemNames {
  estimateInfo = "estimateInfo",
  estimateWbs = "estimateWbs",
  groupSort = "groupSort",
  filter = "filter",
  takeoffCalculator = "takeoffCalculator",
  changeHistory = "changeHistory",
  alternate = "alternate",
}

// = Old TWINE's PageComponent
@Component({
  // tslint:disable-next-line: component-selector
  selector: "twine-estimate",
  templateUrl: "./estimate.component.html",
  styleUrls: ["./estimate.component.css"],
})
export class EstimateComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {
  estimate: Estimate;
  mepEst: MEPEstimateDto;
  private unsubscribe = new Subject<void>();
  private _selectionChangedSubscription: Subscription;
  private _selectedItemChangedSubscription: Subscription;
  private _itemFieldChangedSubscription: Subscription;
  private changeSubject: Subscription;

  public customAutoCompleteEditor: EstimateAutoCompleteCustomEditor;

  // keep track of what needs to be updated
  updatesRequired = {
    refreshGrid: false,
    refreshGridReasonConditions: false,
    refreshGridReasonSorts: false,
    calculateTotalsPage: false,
    updateAlternateActivation: false,
    refreshAlternateComponent: false,
  };

  //private estimateItemBeingEdited: EstimateItem; // Can use item id instead; just find item when applied
  //estimateItemForItemExplorer: EstimateItem; // Clone

  findState: FindState;

  editingWbsInEstimateWbsTypeId: string;
  wbsCreateCaller: string;
  // WBS popup closes, so let others know and pickup any new one
  //wbsClosed = new Subject<void>();

  modalAdapters: ModalAdapter[] = [];
  costLibraries: CostLibraryDto[] = [];
  userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  selectedFields: string[];
  RepriceItemSelections = [];

  wbsTypesForWbsItemGrid: { id: string; name: string; code: string }[] = [];
  selectedWbsTypeIdForWbsItemGrid: string;

  // TWINE's, user's, a project's, and in future, a compony's views
  views: ViewInfo[] = [];
  selectedEstimateViewId: string;
  estimateIsLoading = false;
  // It's used in template but EDA may not be ready yet
  get estimateIsBatchAdding(): boolean {
    return this.estimateDataAccess?.isBusyAdding;
  }
  showAddItemScreen: boolean;

  featureEnableTakeoff2D: boolean = false;
  featureEnableWbsQuantities: boolean = false;
  featureEnableKeyQuantityTypes: boolean = false;
  featureEnableRateTables: boolean = false;

  includeWbsTableInViewManager: boolean = false;
  includeTotalsByWbsInViewManager: boolean = false;

  //commandExecuter: EstimateItemsExecuter;
  eiSpreadCmdExecuter: EstimateItemsSpreadsheetRowCellCommandExecuter;
  tpiSpreadCmdExecuter: TotalsPageItemsSpreadsheetRowCellCommandExecuter;
  wbsSpreadCmdExecuter: WbsItemsSpreadsheetRowCellCommandExecuter;

  findCmdExecuter: FindCommandExecuter;
  estimateItemCommandExecuter: EstimateItemCommandExecuter;
  showManageTotalsPage = false;
  selectedTotalsPageItemId: string;
  focusedTotalsPageFieldName: string;

  filterValuesProvider = new ValuesProvider();
  estimateItemRecTypeId = EstimateItem.typeId;
  descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");
  //removeNewRow: string = "false";
  isCreateWbsSidePanelViewMode = false;
  wbsClientInfo: WbsClientInfo;
  private translationLanguageChanged: TranslationLanguageChanged;
  private rowNumberPrefix: string;

  keyQuantityTypesExist = true;
  keyQuantityTypes: KeyQuantityType[] = [];
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>("code");
  // Deleted estimate
  deleted = false;
  estimatesUrl = "/estimates";
  formulaEngineManager: FormulaEngineManager;

  readonly value = 'value';
  readonly settings = 'settings';
  readonly settingsSection = 'Views';
  readonly settingsKey = 'PinnedViews';

  takeoffCalculatorEstimateItem: EstimateItem;
  takeoffCalculatorValues: VariableValue[] = []; // keeps track of values generated from Takeoff calc locally
  //assemblyMemberCalculationResults: FormulaResult[] = [];
  estimateItemFieldInfoDisplayCategories: DisplayCategory[] = [];

  @ViewChild('spreadsheet') spreadsheet: SpreadsheetComponent;
  @ViewChild('estimateAddItemPopup') estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem') estimateAddItem: AddEstimateItemComponent;
  @ViewChild('sidePanel') sidePanel: SidePanelComponent;
  @ViewChild('viewModal') viewModal: BsComponentModalComponent;
  @ViewChild('viewPopup') viewPopup: ViewPopupComponent;
  @ViewChild('gridDiv') gridDiv: ElementRef;
  @ViewChild('chipListRow') chipListRow: ElementRef;
  @ViewChild('confirmModal') confirmModal: BsConfirmModalComponent;
  @ViewChild('chooseModal') chooseModal: BsComponentModalComponent;
  @ViewChild('chooseBox') chooseBox: ChooseBoxComponent;
  @ViewChild('itemExplorerDialog') itemExplorerDialog: BsComponentModalComponent;
  @ViewChild('itemExplorer') itemExplorerComponent: ItemExplorerComponent;
  @ViewChild('chooseCrewDialog') chooseCrewDialog: BsComponentModalComponent;
  @ViewChild('chooseCrewComponent') chooseCrewComponent: ChooseCrewComponent;
  @ViewChild('totalsPageConfirmModal') totalsPageConfirmModal: BsConfirmModalComponent;
  @ViewChild('repriceDialog') repriceDialog: BsComponentModalComponent;
  @ViewChild('reprice') repriceComponent: RepriceComponent;
  @ViewChild('manageTotalsPageItem') manageTotalsPageItemComponent: ManageTotalsPageItemComponent;
  @ViewChild('estimateWbsTypesComponent') estimateWbsTypesComponent: EstimateWbsComponent;
  @ViewChild('selectModal') selectModal: BsComponentModalComponent;
  @ViewChild('selectDialog') selectDialogComponent: SelectDialogComponent;
  @ViewChild('findTextInput') findTextInput: TextInputComponent;
  @ViewChild('gridOptionsModal') gridOptionsModal: BsComponentModalComponent;
  @ViewChild('gridOptionsPopup') gridOptionsPopup: GridOptionsPopupComponent;
  @ViewChild('tableModal') tableModal: BsComponentModalComponent;
  @ViewChild('tablePopup') tablePopup: TablePopupComponent;
  @ViewChild('takeoffCalculator') takeoffCalculator: TakeoffCalculatorComponent;
  @ViewChild('simpleModal', { static: true }) simpleModal: BsSimpleModalComponent;

  private destroying = false;
  //private entryOnBrowser: string;
  attributeWbsTypeIds: string[] = [];
  // isClipboardDeleteDisabled: boolean = false;
  // isClipboardCutDisabled: boolean = false;
  // isClipboardCopyDisabled: boolean = false;
  // isClipboardPasteDisabled: boolean = true;

  // Views
  // TODO: Factor out as much as possible to minimize component dependency
  private viewToChangeToId: string;

  // For EstimateCanDeactivateGuard
  promptSaveSubject = new EventEmitter<boolean>();
  private deactivating = false;

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn"t select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Panel toolbar
  expandCollapseTitles: string[] = ["Expand", "Collapse"];
  sidePanelTitle: string;
  sidePanelTitlePrefixes: { [sidePanelName: string]: string } = {};
  selectedPanelToolbarName: string;

  customUnitEditor: UnitCustomEditor;

  selectedRowIsQuantifiable: boolean;
  //applyToMarkupReferencedItems : TotalsPageItem[] = [];
  //totalsPageItemList:TotalsPageItem[] = [];
  //referredItemsForCut = new Map<string, TotalsPageItem[]>();
  //commandName : string;

  repriceItemDisplayCategories: DisplayCategory[];
  //estimateItemsForRepricing: EstimateItem[] = [];
  //private estimateItemBeingRepriced: EstimateItem[] = [];

  public estimateStatusBar: EstimateStatusBar;
  public statusbarEntries: ViewColumnInfo[] = [];
  public statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => "";
  get undoRedoStack(): UndoRedoStack {
    return this.transition.undoRedoStack;
  }
  private undoRedoActiveEntryChangedSubject: Subscription;
  private wbsHierarchyChangedSubscription: Subscription;
  private wbsItemChangedSubscription: Subscription;
  private wbsTypeChangedSubscription: Subscription;
  private estimateItemsDeletedSubscription: Subscription;

  emptyRowSelected: boolean;
  knownWindowsList: KnownAppWindow[];

  readonly fieldNameForAlternateIds = Estimate.nameof("info") + "." + EstInfo.nameof("alternateWbsTypeIds");

  // Helpers
  // tslint:disable: member-ordering
  readonly chipHelper: ChipHelper = new ChipHelper(this.viewState);
  readonly panelToolbarHelper: PanelToolbarHelper = new PanelToolbarHelper(this.createPanelToolbarItems());
  readonly toolbarHelper: ToolbarHelper = new ToolbarHelper(this.translation);
  readonly wbsChooser: WbsChooser;

  private _gridOptions: GridOptions;
  get gridOptions() {
    if (!this._gridOptions) {
      const value = this.userAppData.value;
      if (value?.gridSettings?.gridOptions) {
        this._gridOptions = value.gridSettings.gridOptions;
      } else {
        this._gridOptions = new GridOptions();
      }
    }
    return this._gridOptions;
  }
  set gridOptions(options: GridOptions) {
    this._gridOptions = options;
  }

  @HostListener("window:focus", ["$event"])
  onFocus(event: FocusEvent): void {
    // Listening for focus to update clipboard has been moved to the spreadsheetClipboard
    //navigator.clipboard.readText().then((data) => {
    //  if(data?.trim().length > 0) {
    //    this.entryOnBrowser = data;
    this.gridSelectionChanged();
    this.spreadSheetSelectionChanged();
    this.queryClipboardPaste();
    //  }
    //}).catch(e => console.log(e));
  }

  // Alias so can be refereneces by angular HTML
  // tslint:disable-next-line: member-ordering
  public createGroupOrSortHeadingTotals = EstimateViewSortOrGroup.createGroupOrSortHeadingTotals;
  private changesLoaded = false;
  isCanvasTabOpening = false;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private navigationFacade: NavigationFacade,
    public viewState: ViewState,
    public changeHelper: EstimateChangeHelper,
    public viewInfoLoader: ViewInfoLoader,
    private translation: TranslocoService,
    public readonly snackbarService: SnackbarService,
    private readonly estimatesService: EstimateService,
    private readonly estimateItemsService: EstimateItemService,
    private readonly costTypeService: CosttypeService,
    private readonly keyQuantityTypeService: KeyQuantityTypeService,
    private readonly systemWbsService: WbsTypeService,
    private readonly wbsItemsService: WbsService,
    //private labEqDbsFacade: LabEqDbsFacade,
    private labEqDataLoader: LabEqDataLoader,
    private changeDetectionRef: ChangeDetectorRef,
    public transition: Transition,
    private wbsHierarchyNotifier: WbsHierarchyNotifier,
    private wbsItemNotifier: WbsItemNotifier,
    private wbsTypeNotifier: WbsTypeNotifier,
    private eiNotifier: EstimateItemNotifier,    
    private licenseFacade: LicenseFacade,
    private sharedEstimateService: SharedEstimateService,
    private titleBarService: TitleBarService,    
    private readonly formulaRepository: FormulaRepository,
    private readonly assemblyFormulaRepository: AssemblyFormulaRepository,
    public readonly clipboard: SpreadsheetClipboard,
    public readonly unitRepository: UnitRepository,
    public readonly unitService: UnitService,
    public projectViewService: ProjectViewService,
    private formulaEngineService: FormulaEngineService,
    private estimateTotalsService: EstimateTotalsService,
    private commandRouter: CommandRouter,
    private readonly estimatesFacade: EstimatesFacade,
    private itemService: CostLibraryItemService,
    private readonly systemWbsesFacade: SystemwbsesFacade,
    private readonly estimateItemHistoryService: EstimateItemHistoryService,
    private costLibraryFacade: CostLibrariesFacade,
    private stateService: StateService,
    private readonly estimateItemFacade: EstimateItemsFacade,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private multiWindowService: MultiWindowService,
    private unitsFacade: UnitsFacade,
  ) {
    // do this first
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagLoaded) => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
          if (flagLoaded && data != undefined) {
            this.panelToolbarItemAlternate.visible = data.TWINE_Alternates ?? false;
            this.featureEnableTakeoff2D = data.Twine_2DTO ?? false;
            this.featureEnableWbsQuantities = data.Twine_WBSQuantities ?? false;
            this.featureEnableKeyQuantityTypes = data.Twine_KeyQuantities ?? false;
            this.featureEnableRateTables = data.Twine_LaborRate ?? false; // TODO: is "Twine_LaborRate" the right name?  How about "Twine_RateTables"?
            this.includeWbsTableInViewManager = false; //this.featureEnableWbsQuantities;
            this.includeTotalsByWbsInViewManager = this.featureEnableWbsQuantities;

            if (this.estimate) {
              this.estimate.enableWbsQuantities = data.Twine_WBSQuantities;
              this.estimate.enableKeyQuantityTypes =
                this.featureEnableKeyQuantityTypes && this.keyQuantityTypes.length > 0;
            }
          }
        });
      });
    }

    this.customAutoCompleteEditor = new EstimateAutoCompleteCustomEditor((viewRec: ViewRec, fieldName: string, value: any, method: ChangeMethod) => { return this.viewState.applyUserChange(viewRec, fieldName, value, method); }, translation);
    this.formulaRepository.getFormulas().subscribe((data) => {
      this.customAutoCompleteEditor.setFormulas(data);
    });

    this.findState = new FindState(this.translation, this.snackbarService);
    this.viewState.loadFindState(this.findState);

    this.stateService.userSettings$.subscribe((userAppDataDto) => {
      this.userAppData.loadFromDto(userAppDataDto);
    });

    if (this.eiNotifier) {
      this.estimateItemsDeletedSubscription = this.eiNotifier.itemsDeleted.subscribe((items) => {
        this.estimateItemsDeleted(items);        
      }); 
    }  

    if (this.wbsItemNotifier) {
      this.wbsItemChangedSubscription = this.wbsItemNotifier.itemsUpdated.subscribe((data) => {
        this.wbsItemAddedUpdatedDeleted(data.wbsTypeId, data.changeType);
      });
    }

    if (wbsHierarchyNotifier) {
      this.wbsHierarchyChangedSubscription = this.wbsHierarchyNotifier.itemsUpdated.subscribe((data) => {
        if (data.changeType == ChangeType.Delete) {
          this.wbsTypeDeleted(data.wbsHierarchyId);
        } else {
          this.wbsHierarchiesChanged();
        }

        this.setupWbsTypesForWbsItemGrid();
      });
    }

    if (wbsTypeNotifier) {
      this.wbsTypeChangedSubscription = this.wbsTypeNotifier.itemsUpdated.subscribe((data) => {
        if (data.changeType == ChangeType.Update && data.fieldName == WbsType.nameof('name')) {
          const oldWbsName = data.oldValue;
          const newWbsName = data.newValue;
          if (oldWbsName != newWbsName) {
            let wbsHierarchy = this.estimate.wbsHierarchies.getById(data.wbsTypeId);
            if (wbsHierarchy) {
              wbsHierarchy.name = newWbsName;
            } else {
              let wbsType = this.estimate.wbsTypes.getById(data.wbsTypeId);
              if (wbsType) {
                wbsType.name = newWbsName;
                wbsHierarchy = wbsType.wbsHierarchy;
              }
            }

            this.wbsHierarchiesChanged();

            this.views.forEach((viewInfo) => {
              let changedSorts = false;
              let changedConditions = false;
              let changedColumns = false;
              viewInfo.sorts.forEach((sort) => {
                if (this.updateWbsFieldDisplayName(sort, data.wbsTypeId, wbsHierarchy, oldWbsName, newWbsName))
                  changedSorts = true;
              });

              viewInfo.conditions.forEach((condition) => {
                if (this.updateWbsFieldDisplayName(condition, data.wbsTypeId, wbsHierarchy, oldWbsName, newWbsName))
                  changedConditions = true;
              });
              viewInfo.columns.forEach((column) => {
                if (this.updateWbsFieldDisplayName(column, data.wbsTypeId, wbsHierarchy, oldWbsName, newWbsName))
                  changedColumns = true;
              });

              if (changedSorts || changedColumns || changedConditions) {
                if (viewInfo.type !== ViewInfoType.TrimbleSupplied) {
                  const showSnackBar = (viewInfo.id === this.selectedEstimateViewId && viewInfo.changedByUser);
                  this.saveView(viewInfo, showSnackBar);
                }

                if (viewInfo.id === this.selectedEstimateViewId) {
                  this.viewState.setViewInfo(viewInfo);
                  if (changedColumns) 
                    this.viewState.updateColumns(viewInfo.columns);
                  if (changedSorts) 
                    this.chipHelper.resetSorts();
                  if (changedConditions) 
                    this.chipHelper.resetConditions();
                }
              }
            });

            this.transition.fieldDisplayNameChanged(this.estimateViewRecManager.viewRecTypeId as TypeId);

            this.setEstimateItemFieldInfoDisplayCategories();
          }
        }
      });
    }
    
    /* Commented out to avoid adding more code. Since changeTimerId will get change notifications from time to time, this and that will result in
       duplicate rows in change UI, which requires extra code to create TrackableChange w/ id before sending to backend
    */
    this.changeSubject = this.estimateViewRecManager.trackableChangeHappened$.subscribe((change) => {
      this.trackableChangeHappened(change);
    });
    this.undoRedoActiveEntryChangedSubject = this.undoRedoStack.activeEntryChanged.subscribe(() =>
      this.refreshUndoRedoButtons()
    );
    // Now that ECH is injectable, reset changes from previous estimate
    // TODO: Remove when change backend is stable forever
    this.changeHelper.resetChanges();

    if (assemblyFormulaRepository) {
      assemblyFormulaRepository.reset(); // Reset to clear staled ones
    }
    this.customUnitEditor = new UnitCustomEditor();
    this.customUnitEditor.dataTypeId = EstimateItem.typeId;

    this.unitRepository.getUnits().subscribe(
      (units) => {
        this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();

        this.customUnitEditor.unitSearchProvider.setItems(units);
        this.customUnitEditor.unitSearchProvider.reloadSuggestions();

        this.resyncFormulaUnitsIfNeeded(this.unitByCodeRepository);
      } /*, Commented out for coverage, or write its UT
      error => {
        console.log("error: this.unitRepository.getUnits().subscribe: " + JSON.stringify(error));
      }*/
    );

    this.formulaEngineService.getHealth().subscribe(
      (health) => {
        // this is just here so we can look at the net traffic and verify
        // these services are the right version
        console.log(`formulaEngineService health: v${health.version}`);
      } /*, Ditto
      (error) => {
        console.log("formulaEngineService health ERROR: " + JSON.stringify(error));
      }*/
    );

    this.unitService.getHealth().subscribe(
      (health) => {
        // this is just here so we can look at the net traffic and verify
        // these services are the right version
        console.log(`unitService health: v${health.version}`);
      } /*,
      (error) => {
        console.log("unitService health ERROR: " + JSON.stringify(error));
      }*/
    );

    this.unitsFacade.loadAllUnitOfMeasureAndMetadata();

    this.formulaEngineManager = new FormulaEngineManager(
      formulaRepository,
      assemblyFormulaRepository,
      formulaEngineService
    );

    this.viewInfoLoader.projectViewService = projectViewService;

    this.findCmdExecuter = new FindCommandExecuter(this.findState);

    this.commandRouter.addCommandExecuter(this.findCmdExecuter);

    this.estimateItemCommandExecuter = new EstimateItemCommandExecuter(
      this.viewState,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.viewInfoLoader,
      this.modalAdapters,
      this.itemService,
      this.costTypeService,
      this.costLibraryFacade,
      this.stateService
    );

    this.commandRouter.addCommandExecuter(this.estimateItemCommandExecuter);

    this.eiSpreadCmdExecuter = new EstimateItemsSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters
    );

    this.tpiSpreadCmdExecuter = new TotalsPageItemsSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters
    );

    this.wbsSpreadCmdExecuter = new WbsItemsSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters
    );
    // assume EstimateItems to start with
    this.commandRouter.addCommandExecuter(this.eiSpreadCmdExecuter);
    this._selectionChangedSubscription = this.viewState.selectionChanged$.subscribe(() => {
      this.gridSelectionChanged();
    });

    this._selectedItemChangedSubscription = this.viewState.selectedItemChanged$.subscribe(() => {
      const row = this.viewState.getActiveRow();
      this.gridSelectedItemChanged(row);
      this.changeHistorySelectionChanged();
    });

    this._itemFieldChangedSubscription = this.viewState.itemFieldChanged$.subscribe((change) =>
      this.itemFieldChanged(change.id, change.fieldName, change.method)
    );

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.wbsChooser = new WbsChooser(this.translation, this.transition?.estimateViewRecManager);

    this.estimateStatusBar = new EstimateStatusBar(this.viewState);
    this.statusbarEntryTextGetter = this.estimateStatusBar.statusbarEntryTextGetter;
    this.statusbarEntries = this.estimateStatusBar.statusbarEntries;
    this.languageChanged();
  }

  updateWbsFieldDisplayName(fieldInfo: FieldInfoBase, wbsTypeId: string, wbsHierarchy: WbsHierarchy, oldWbsName: string, newWbsName: string): boolean {
    let changed = false;
    let parts = EstimateItem.getAndSplitWbsItemFieldName(fieldInfo.fieldName);
    if (parts) {
      const wbsTypeCode = parts[1];
      const wbsType = wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.code === wbsTypeCode);
      if (wbsType) {
        const wbsTypeChanged = (wbsType.id === wbsTypeId);
        const wbsHierarchyChanged = (wbsType.wbsHierarchy.id === wbsTypeId);
        if (wbsTypeChanged || wbsHierarchyChanged) {
          const oldWbsHierarchyName = wbsHierarchyChanged ? oldWbsName : wbsHierarchy.name;
          const newWbsHierarchyName = wbsHierarchyChanged ? newWbsName : wbsHierarchy.name;
          const oldWbsTypeName = wbsTypeChanged ? oldWbsName: wbsType.name;
          const newWbsTypeName = wbsTypeChanged ? newWbsName : wbsType.name;

          const transLocoKey = "fieldDisplayNames.estimateItem.wbsItem_" + parts[2];
          const fieldDisplayName = this.translation.translate(transLocoKey);
          const oldFieldDisplayName = WbsType.defaultFieldDisplayName(oldWbsHierarchyName, fieldDisplayName.replace("[[wbsTypeName]]", oldWbsTypeName));
          const newFieldDisplayName = WbsType.defaultFieldDisplayName(newWbsHierarchyName, fieldDisplayName.replace("[[wbsTypeName]]", newWbsTypeName));
          if (fieldInfo.fieldDisplayName === oldFieldDisplayName) {
            fieldInfo.fieldDisplayName = newFieldDisplayName;
            changed = true;
          }
          if (fieldInfo instanceof ViewColumnInfo && fieldInfo.label === oldFieldDisplayName) {
            fieldInfo.label = newFieldDisplayName;
            changed = true;
          }
        }
      }

      return changed;
    }
  }


  get displayingSpreadsheetAndToolbarAndSidePanel() {
    return !this.deleted && !this.showManageTotalsPage && !this.editingWbsInEstimateWbsTypeId;
  }

  get displayingManageTotalsPagePanel() {
    return !this.deleted && this.showManageTotalsPage && !this.editingWbsInEstimateWbsTypeId;
  }

  get displayingEditWbsPanel() {
    return !this.deleted && !this.showManageTotalsPage && this.editingWbsInEstimateWbsTypeId;
  }

  get displayingDeletedEstimatePanel() {
    return this.deleted;
  }

  /* See note in ctor */
  // Once we have Signal R working, we will likely want trackable changes applied for history viewing when they return via Signal R
  // but for now I prefer to handle things locally until the history service is 100% stable and Signal R implemented.
  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(
        localStorage.getItem("userId"),
        localStorage.getItem("userName"),
        change
      );
      this.changeHelper.receiveChange(cm);
    }
  }

  private resyncFormulaUnitsIfNeeded(units: RepositoryByKey<UnitWithCode>): void {
    this.formulaEngineService.getUnitOfMeasures().subscribe((formulaUoms) => {
      let formulaRep = UnitRepository.createUnitRepositoryByKey(formulaUoms);
      let unitsOutOfSync = FormulaTools.formulaEngineUnitsNotInSync(formulaRep, units);
      if (unitsOutOfSync)
        this.unitService.resetKafkaListeners().subscribe((done) => {
          // this will cause the formula units to get reloaded
        });
    });
  }

  static getIsActiveCondition(): ViewConditionInfo {
    const cond = new ViewConditionInfo(
      EstimateItem.typeId,
      EstimateItem.nameof("isActive"),
      "Is Active",
      DataType.Boolean,
      ConditionCriteria.EqualTo
    );

    cond.value = true;
    return cond;
  }

  static getIsAssemblyHeaderOrFooterCondition(): ViewConditionInfo {
    const cond = new ViewConditionInfo(
      EstimateItem.typeId,
      EstimateItem.nameof("isAssemblyHeaderOrFooter"),
      "Is Assembly Header or Footer",
      DataType.Boolean,
      ConditionCriteria.EqualTo
    );

    cond.value = true;
    return cond;
  }

  get uiContext(): { components: { component: any; data: any }[] } {
    return {
      components: [
        { component: this, data: this.viewState.getViewInfo()?.id },
        { component: this.spreadsheet, data: undefined },
      ],
    };
  }

  changeHistorySelectionChanged(newSelection?: ViewSelection) {
    let fieldName = "";
    let typeId = "";

    if (!newSelection) newSelection = this.viewState.getSelection();

    if (this.viewTypeIsTotalsPageItem) {
      fieldName = TotalsPageItem.nameof("name");
      typeId = TotalsPageItem.typeId;
    } else if (this.viewTypeIsEstimateItem) {
      fieldName = EstimateItem.nameof("description");
      typeId = EstimateItem.typeId;
    } else if (this.viewTypeIsWbsItem) {
      fieldName = WbsItem.nameof("name");
      typeId = WbsItem.typeId;
    }

    // if (fieldName && (newSelection.isSingleCell || newSelection.isBlockSelection || newSelection.isRowSelection)) {
    if (fieldName) {
      const rows = this.viewState.getSelectedCellRows().filter((row) => row && !ViewRow.isDummyRow(row));
      const selectedItems =
        rows.length > 1
          ? rows.map((row) => {
              return {
                id: row.dataItem?.id,
                label: this.rowNumberPrefix.replace("[[value]]", (row.index + 1).toString()) + row.dataItem[fieldName],
              };
            })
          : rows.map((row) => {
              return { id: row.dataItem?.id, label: undefined };
            });
      this.changeHelper.selectItems(selectedItems, typeId);
    } else {
      this.changeHelper.selectItems([], "");
    }
  }

  gridSelectedItemChanged(row?: ViewRow) {
    let entity = row?.dataItem as ViewRec;
    let typeId = "";

    if (!row) {
      this.selectedRowIsQuantifiable = false;
    }
    if (entity instanceof EstimateItem) {
      let estimateItem = entity;
      typeId = estimateItem.typeId;
      this.selectedRowIsQuantifiable = estimateItem.isAssemblyHeader || estimateItem.isNormalItem;
      //if the application refresh, Takeoff calculator will not be visible. But drawings tab might be open.
      //if (this.activeTakeoffPanel) {
        if (
          !this.takeoffCalculatorEstimateItem ||
          estimateItem.id !== this.takeoffCalculatorEstimateItem.id ||
          estimateItem.formulaId !== this.takeoffCalculatorEstimateItem.formulaId
        ) {
          this.estimateItemFacade.clearEstimateItemsState(); 
          this.setTakeoffCalculatorEstimateItem(estimateItem);
          this.sendMessage('estimateItemSelected', estimateItem ? estimateItem.toDto() : undefined);
        }
      //}
      //this.changeHelper.selectItem(estimateItem.id, EstimateItem.typeId);
    } else if (entity instanceof TotalsPageRowItem) {
      let tpri = entity;
      typeId = tpri.typeId;
      // for change helper we reference TotalsPageItem, not TotalsPageRowItem
      //this.changeHelper.selectItem(tpri.id, TotalsPageItem.typeId);
    } else {
      //this.changeHelper.selectItem("", "");
    }

    this.selectedTotalsPageItemId = undefined;
    this.focusedTotalsPageFieldName = undefined;
    if (entity instanceof TotalsPageRowItem) {
      this.selectedTotalsPageItemId = entity.isCostTypeTotal ? entity.estimate.totalsPageItemNetCostId : entity.id;
    }

    if (!this.selectedRowIsQuantifiable) {
      this.setTakeoffCalculatorEstimateItem(undefined);
    }
  }

  itemFieldChanged(id: string, fieldName: string, method: ChangeMethod) {
    
    if (this.takeoffCalculator) {
      if (
        fieldName == FieldPath.nameof<EstimateItem>("formulaId") ||
        fieldName == FieldPath.nameof<EstimateItem>("formulaName")
      ) {
        this.takeoffCalculator.setupTakeoffCalculatorOnEstmateItem(this.takeoffCalculatorEstimateItem);
      } else if (fieldName == FieldPath.nameof<EstimateItem>("takeoffUnit") && this.takeoffCalculatorEstimateItem) {
        if (this.takeoffCalculatorEstimateItem.id === id) {
          if (this.takeoffCalculator.isAutoFormulaLoaded()) {
            this.takeoffCalculator.setupTakeoffCalculatorOnEstmateItem(this.takeoffCalculatorEstimateItem);
          }
        }
      }
    }

    if (!fieldName.startsWith(FieldPath.nameof<EstimateItem>("costItemsByCode")) && !fieldName.startsWith(FieldPath.nameof<EstimateItem>("wbsItemsByCode"))) {
      this.estimateItemFacade.selectEstimateItem(this.takeoffCalculatorEstimateItem);
      this.sendMessage('estimateItemSelected', this.takeoffCalculatorEstimateItem ? this.takeoffCalculatorEstimateItem.toDto() : undefined);
    }
  }

  updateToolbarButtonTooltips(selection: ViewSelection) {
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack); //, this.clipboard.entryOnBrowser);
  }

  get gridOptionsModalStyle(): { [key: string]: string } {
    let width = 464;
    let height = 272;
    return {
      width: width + "px",
      left: "calc(50% - " + width / 2 + "px)",
      height: height + "px",
      top: "calc(50% - " + height / 2 + "px)",
    };
  }

  get tableModalStyle(): { [key: string]: string } {
    let width = 976;
    let height = 396;
    return {
      width: width + "px",
      left: "calc(50% - " + width / 2 + "px)",
      height: height + "px",
      top: "calc(50% - " + height / 2 + "px)",
    };
  }
  //nothing I tried, including this, works to set focus inside a modal dialog box
  // private tries = 0;
  // setFocusOnElement(id: string) {
  //   const elem = document.getElementById(id);
  //   const display = elem ? window.getComputedStyle(elem).display : "";

  //   ++this.tries;
  //   if (this.tries > 3)
  //     return;

  //   console.log("try", this.tries, "focused element id", document.activeElement.id);

  //   //if (elem && elem.offsetWidth > 0 && elem.offsetHeight > 0) {
  //   if (elem && display !== "none") {
  //     elem.focus();
  //     elem.click();
  //     console.log("after focused element id", document.activeElement.id);
  //     if (document.activeElement.id != id) {
  //       setTimeout(() => {
  //         this.setFocusOnElement(id);
  //       }, 500);
  //     }
  //   } else {
  //     setTimeout(() => {
  //       this.setFocusOnElement(id);
  //     }, 500);
  //   }
  // }

  onToolbarButton(buttonId: string) {
    switch (buttonId) {
      case "refresh":
        this.executeRefresh();
        break;
      case "delete":
        this.executeDelete();
        break;
      case "cut":
        this.executeClipboardCut();
        break;
      case "copy":
        this.executeClipboardCopy();
        this.setFocusOnItem();
        break;
      case "paste":
        this.executeClipboardPaste();
        break;
      case "undo":
        this.executeUndo();
        break;
      case "redo":
        this.executeRedo();
        break;
      case "reprice":
        this.executeReprice();
        break;
      case "print":
        this.spreadsheet.print(this.estimate.name, this.printExportFunctors);
        break;
      case "export":
        this.spreadsheet.helper.export(this.estimate.name, this.printExportFunctors);
        break;
      // case "find":
      //   this.toggleFind();
      //   break;
      case "settings":
        this.showGridOptions();
        break;
      case "expandAllRows":
        this.commandRouter.execute(SpreadsheetRowCellCommandNames.ExpandAllRows);
        break;
      case "collapseAllRows":
        this.commandRouter.execute(SpreadsheetRowCellCommandNames.CollapseAllRows);
        break;
      case "expandRow":
        this.commandRouter.execute(SpreadsheetRowCellCommandNames.ExpandRow);
        break;
      case "collapseRow":
        this.commandRouter.execute(SpreadsheetRowCellCommandNames.CollapseRow);
        break;
    }
  }

  private refreshUndoRedoButtons() {
    this.queryUndo(true);
    this.queryRedo(true);
    this.updateToolbarButtonTooltips(undefined);
  }

  gridSelectionChanged() {
    const selection = this.viewState.getSelection();
    this.updateToolbarButtonTooltips(selection);
    this.spreadsheet.updateMenuForSelection(selection);
    const row = this.viewState.getActiveRow();
    this.gridSelectedItemChanged(row);
    this.changeHistorySelectionChanged(selection);
  }

  setFocusOnItem() {
    const element = document.activeElement as HTMLElement;
    if (element)
      element.blur();
      
    this.viewState.setFocusOnGrid();
  }

  // Public for UT
  languageChanged() {
    EstimateFieldsLoader.translation = this.translation;

    this.rowNumberPrefix = this.translation.translate("changeHistory.rowNumberPrefix");

    //MEPTW-1781 -added to refresh the grid whenever the language gets changed
    // getEstimateData below is overkill and causing problems
    // No need to call below since it skips null est
    //this.transition.setupFieldInfos(this.estimate);//this.getEstimateData();
    // At this time, TWINE views are created w/ fewer columns since cost types aren't loaded
    this.initialize();
    this.updatePanelToolbarTexts();
    this.updateToolbarButtonTooltips(undefined);

    const unitEditor = this.customUnitEditor;
    if (unitEditor) {
      unitEditor.translations["placeHolder"] = ""; // no placeholder is needed here   //this.translation.translate('itemsContainer.placeHolders.TakeoffUnit');
    }
    this.changeHelper.languageChanged();
  }

  initialize() {
    const projectId = this.mepEst ? this.mepEst.projectId : undefined;
    if (projectId === undefined || projectId === null) {
      this.doInitialize(undefined);
    } else {
      this.viewInfoLoader.projectViewService.getForProject(projectId).subscribe(
        (data) => this.doInitialize(data),
        (error) => console.log("Error getting PVs", error)
      );
    }
  }

  loadItemTotalsByWbsViews() {
    // remove existing
    this.views = this.views.filter((vi) => vi.key != ViewInfoKeys.ItemTotalsByWbs);
    if (this.estimate) {
      this.estimate.wbsHierarchies.forEach((wbsHierarchy) => {
        const viewInfo = this.transition.defaultTwineViews.createTotalsByWbsView(
          this.estimate.enableKeyQuantityTypes,
          wbsHierarchy
        );
        this.views.push(viewInfo);
      });
    }
  }

  private doInitialize(dtos: ProjectViewDto[]) {
    //added below line since the method gets called in two more places and records get inserted which leads to multiple entries of same record.
    this.views = this.viewInfoLoader.getViewInfoList(dtos);

    this.loadItemTotalsByWbsViews();

    // Double check defaultViewId
    this.checkDefaultViewId();    

    //console.log("------------------------------- this.selectedEstimateView:",   this.selectedEstimateViewId);

    // simulate user change of the view
    //MEPTW-1823 Commented the below lines- the grid is getting loaded with no records before reloading the grid header on Language change
    // if (this.selectedEstimateView)
    //   this.changeView(this.selectedEstimateView);
  }

  checkDefaultViewId() {
    this.selectedEstimateViewId = this.viewInfoLoader.getDefaultViewId();
    const found = this.views.firstOrDefault((vi) => vi.id === this.selectedEstimateViewId);
    if (!found) {
      this.selectedEstimateViewId = ViewInfoKeys.Takeoff;
      this.viewInfoLoader.setDefaultViewId(this.selectedEstimateViewId);
    }
  }

  ngOnInit() {
    this.costLibraryFacade.allCostlibraries$.pipe(takeUntil(this.unsubscribe)).subscribe((costLibraries) => {
      this.costLibraries = costLibraries
        .filter((costLibrary) => costLibrary.isOnline === true)
        .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((wbsTypeId: string) => {
      if (wbsTypeId) {
        this.estimate.wbsTypes.forEach((wt) => {
          if (wt && wt.wbsHierarchyId === wbsTypeId) {
            this.estimate.wbsTypes.removeById(wt.id);
            if(wt.wbsHierarchy?.code === this.selectedEstimateViewId) {
              this.checkDefaultViewId(); 
              this.changeView(this.selectedEstimateViewId);
            }
          }
        });
        this.systemWbsesFacade.clearDeletedWbsType();
      }
    });

    this.estimatesFacade.allEstimates$.pipe(takeUntil(this.unsubscribe)).subscribe((estimates) => {
      if (estimates && estimates.length > 0 && this.estimate && this.estimate.projectId) {
        const projectEstimates = estimates.filter((item) => item.projectId === this.estimate.projectId);
        /*
        this.sharedEstimateService.setMepEstimates(projectEstimates);
        */
        if (this.titleBarService.titleBarMode === TitleBarMode.Estimate)
          this.titleBarService.setAllTitleBarItems(projectEstimates);
      }
    });

    this.titleBarService.selectedId$.subscribe((id) => {
      if (id) {
        if (this.sidePanel && this.sidePanel.isVisible) {
          this.selectedEstimateLoading = true;
          this.onCloseSidePanel();
        }
        this.getEstimateData();
      }
    });

    this.sharedEstimateService.selectedEstimateId$.subscribe((id) => {
      if (id) {
        if (this.sidePanel && this.sidePanel.isVisible) {
          this.selectedEstimateLoading = true;
          this.onCloseSidePanel();
        }
        this.getEstimateData();
      }
    });
    //removed the below call and added in a new function since the same code is called to refresh the grid on chenging language
    this.getEstimateData();
    this.navigationFacade.setIsSidebarExpanded(false);

    this.takeoffCalculatorService.changes$.subscribe((change) => {
      this.processTakeoffCalculatorServiceChanges(change.key, change.value);
    });

    // Clear undo/redo stack
    // TODO: Revisit for navitation between EC and its WBS edit/create
    this.undoRedoStack.clear();

    this.knownWindowsList = this.multiWindowService.getKnownWindows().filter((window) => window.id !== this.multiWindowService.id);

    this.multiWindowService.onWindows().subscribe(knownWindows => {
      this.knownWindowsList = knownWindows.filter((window) => window.id !== this.multiWindowService.id);
    });

    this.multiWindowService.onMessage().pipe().subscribe((value: Message) => {
      if (value.event === "AddNewEstimateItem") {
        this.itemService.getItemsByIds([value.data.costLibraryItemId]).subscribe((item) => {
          let browserItem = BrowserListItem.createFromItemDto(item[0], value.data.costCenterId);
          const addEstimateTakeoffItem: AddEstimateTakeoffItem = AddEstimateTakeoffItem.createFromBrowserListItem(
            browserItem,
            value.data.costLibraryId,
            (id: string, itemGotDeleted: boolean) => this.estimateAddItem.lookupItemByIdAndClone(id, itemGotDeleted)
          );
          addEstimateTakeoffItem.code = browserItem.code;
          addEstimateTakeoffItem.descriptionLogic.setInitialValue(addEstimateTakeoffItem.description);
          //this.linkVariablePending = true;
          this.closeEstimateAddItemPopup([[addEstimateTakeoffItem], []], true);
        });
      }
    });

    this.estimatesFacade.isCanvasTabOpening$
      .pipe(
        filter((isCanvasTabOpening) => isCanvasTabOpening !== undefined),
        takeUntil(this.unsubscribe)
      )
      .subscribe((isCanvasTabOpening) => {
        this.isCanvasTabOpening = isCanvasTabOpening;
        if (this.isCanvasTabOpening) {
          setTimeout(() => {
            this.estimatesFacade.openingCanvasTab(false);
          }, 5000);
        }
      });
  }

  private selectedEstimateLoading = false;

  /*
    public unLinkAnnotationToVariable(change: { key: string; value: any }) {
    const value = JSON.parse(change.value.value);
    const unlinkTakeoffId: string = value.unlinkItemId.split('_', 2)[0];
    const deletedAnnotationGroupId = value.deletedAnnotationGroupId;
    let oldCanvasLink: CanvasLink;
    let oldValue: string;

    this.estimate.estimateItems.forEach((estimateItem) => {
      if (estimateItem.takeoffId === unlinkTakeoffId) {
        if (Object.keys(estimateItem.canvasLinks).length >= 1) {
          Object.keys(estimateItem.canvasLinks).forEach((key) => {
            oldCanvasLink = new CanvasLink();
            oldCanvasLink = estimateItem.canvasLinks[key];

            if (oldCanvasLink.annotationId === deletedAnnotationGroupId) {
              oldValue = JSON.stringify({ [oldCanvasLink.variableName]: oldCanvasLink });

              let newCanvasLink = new CanvasLink();
              newCanvasLink.annotationId = null;
              newCanvasLink.drawingId = null;
              newCanvasLink.variableId = oldCanvasLink.variableId;
              newCanvasLink.variableName = oldCanvasLink.variableName;

              this.updateCanvasLinks(newCanvasLink, estimateItem, oldValue, true);
            }
          });
        }
      }
    });
  }
*/

  public estItemIsLinkedToAnnotationId(estimateItem: EstimateItem, annotationId: string) {
    const passes = Object.values(estimateItem.passesByNumber);
    for (let pass of passes) {
      for (let passValue of pass.values) {
        if (passValue.annotationId === annotationId) {
            return true;
        }        
      }
    }

  return false;
  }

  resetForEstimate() {
    if (this.titleBarService.titleBarMode === TitleBarMode.Estimate)
      this.titleBarService.setTitleBarItem(undefined);    

    this.sharedEstimateService.setEstimate(undefined);
    this.transition.setCostTypes(undefined);
    this.transition.setKeyQuantityTypes(undefined);
    this.transition.setWbsTypes(undefined, "");
    this.transition.setWbsItems(undefined);
    this.transition.setEstimateItems(undefined);
    this.transition.setEstimates(undefined, undefined);
  }

  /* Uncomment if needed
  getProjectId(): string {
    let projectId: string;
    this.route.params.pipe().subscribe((params) => {
      projectId = params["projectId"];
    });
    return projectId;
  }*/

  parseEstimateIdFromRouter(): string {
    let eid: string;
    // url could be: /projects/$pid/estimates/$eid/wbs
    const tokens = this.router.url.substring(1).split("/");

    if (this.routerUrlIncludes("projects")) {
      this.estimatesUrl = `/projects/${tokens[1]}/estimates`;
      eid = tokens[3];
    } else {
      this.estimatesUrl = "/estimates";
      eid = tokens[1];
    }
    return eid;
  }

  getEstimateData() {
    const eid = this.parseEstimateIdFromRouter();
    this.estimateIsLoading = true;
    this.viewState.clearGridRows();
    this.resetForEstimate();
    this.gotEstimate(eid);
  }

 /*
  loadLabEq() {

      forkJoin([
        this.labEqDatabaseService.getRateTableDbs(),
        this.labEqTradeService.getAllTrades(),
        this.labEqCrewService.getAllCrews(),
        this.labEqRateTableService.getAllRateTables(),
        this.labEqRateTableService.getAllRateTableMembers(),
      ]).subscribe(([
        labEqDatabases, 
        labEqTrades, 
        labEqCrews, 
        labEqRateTables, 
        labEqRateTableMembers
      ]) => {
        this.loadLabEqIntoEstimate(
          labEqDatabases, 
          labEqTrades, 
          labEqCrews, 
          labEqRateTables,
          labEqRateTableMembers);
      },
      error => {
        console.log(JSON.stringify(error));
      });
  }
*/

  loadLabEqIntoEstimate(labEqDatabases: LabEqDbDto[], labEqTrades: LabEqTradeDto[], labEqCrews: LabEqCrewDto[], labEqRateTables: LabEqRateTableDto[], labEqRateTableMembers: LabEqRateTableMemberDto[]) {
    this.customAutoCompleteEditor.setCrews(labEqCrews);

    const laborDatabases = labEqDatabases.filter(db => db.type == LabEqType.Labor);
    const laborRateTables = labEqRateTables.filter(rt => laborDatabases.firstOrDefault(db => db.id === rt.databaseId));
    const equipmentDatabases = labEqDatabases.filter(db => db.type == LabEqType.Equipment);
    const equipmentRateTables = labEqRateTables.filter(rt => equipmentDatabases.firstOrDefault(db => db.id === rt.databaseId));

    this.customAutoCompleteEditor.setLaborDatabases(laborDatabases);
    this.customAutoCompleteEditor.setLaborRateTables(laborRateTables);
    this.customAutoCompleteEditor.setEquipmentDatabases(equipmentDatabases);
    this.customAutoCompleteEditor.setEquipmentRateTables(equipmentRateTables);

    this.estimate.labEqTrades.load(labEqTrades);
    this.estimate.labEqCrews.load(labEqCrews);
    this.estimate.labEqDatabases.load(labEqDatabases); 
    this.estimate.labEqLaborRateTables.load(laborRateTables);
    this.estimate.labEqEquipmentRateTables.load(equipmentRateTables);
    this.estimate.labEqRateTableMembers.load(labEqRateTableMembers);

    if (this.chooseCrewComponent) {
      this.chooseCrewComponent.loadData(
        laborDatabases, 
        labEqTrades, 
        labEqCrews, 
        laborRateTables, 
        labEqRateTableMembers);
    }
  }

  gotEstimate(estimateId: string) {
    //this.labEqDbsFacade.loadAllLabEqDbs();    
    // Somehow, combineLatest doesn't work for facades corresponding to below services, hence using forkJoin w/ services
    forkJoin([
      this.costTypeService.getAllCostTypes(),
      this.keyQuantityTypeService.getAllKeyQuantityTypes(),
      this.systemWbsService.get<WbsTypeDto[]>(),
      this.wbsItemsService.get<WbsDto[]>(),
      this.wbsItemsService.getAllWbsEstimateIntersects(estimateId),
      this.estimatesService.getById(estimateId),
      // this.estimateItemsService.getById(estimateId), /*** Construct Estimate Item Service***/
      this.estimateItemsService.getByEstimateId(estimateId) /*** Construct Estimate Item Service***/,
      this.estimateTotalsService.getEstimateTotalsByEstimateId(estimateId),
      this.labEqDataLoader.loadAll()
    ])
      .subscribe(([ct, kqt, wt, wi, wei, es, ei, et, le]) => {
        // this.estimateIsLoading = false;
        // es is null for deleted one
        this.deleted = (es == undefined);

        if (!this.deleted) {
          CostType.cleanupCostTypes(ct);
          this.gotEstimateData(ct, kqt, wt, wi, wei, es, ei, et, le);
        }
        setTimeout(() => {
          this.estimateIsLoading = false;
        }, 1000);
      });
  }

  private loadHistoryFromService(estimate: Estimate) {
    // TODO: Since EihSvc below is just a service, we need a way to get notifications of change history from the server,
    // possibly using SignalR/etc (since Kafka doesn't allow connection from UI). Until then, just use a timer to do it

    // DVR: for now I have changed this to get the data once on estimate Open. Once we have Signal R working,  and the history service is 100% stable,
    // then we can let signal R returns get added to the panel correctly
    //this.changeTimerId = window.setInterval(() => {
    this.changeHelper.resetChanges();
    this.changeHelper.isLoading = true;

    window.setTimeout(() => this.doLoadHistoryFromService(estimate), 5000);
  }

  doLoadHistoryFromService(estimate: Estimate) {
    this.estimateItemHistoryService.getForEstimate(estimate.id).subscribe(
      (dtos: TrackableChangeDto[]) => {
        this.changeHelper.isLoading = false;
        dtos.forEach((dto) => {
          if (!this.changeHelper.changes.any((ch) => ch.id === dto.id)) {
            const cm = this.changeHelper.toChangeModelFromDto(this.estimate, dto);
            this.changeHelper.receiveChange(cm);
          }
        });
      },
      (error) => {
        this.changeHelper.isLoading = false;
        console.log("Error getting estimate items histories", error)
      }
    );
  }

  private gotEstimateData(
    costTypes: CostTypeDto[],
    keyQuantityTypeDtos: KeyQuantityTypeDto[],
    wbsTypes: WbsTypeDto[],
    wbsItems: WbsDto[],
    wbsEstimateIntersectDtos: WbsEstimateIntersectDto[],
    mepEstDto: MEPEstimateDto,
    takeoffServiceResults: any,
    totalsPageItemDtos: TotalsPageItemDto[],
    labEqAllData: LabEqAllData
  ) {
    // this has to be done before LabEq stuff!
    this.customAutoCompleteEditor.setCostTypes(costTypes);
    
    this.keyQuantityTypes = keyQuantityTypeDtos
      .filter((dto) => !dto.isDeleted)
      .map((dto) => KeyQuantityType.fromDto(dto));
    this.customAutoCompleteEditor.setKeyQuantityTypes(this.keyQuantityTypes);

    this.mepEst = mepEstDto;
    if (this.mepEst.modifiedDate == undefined) {
      // New ones have null modifiedDate, so copy createdDate
      this.mepEst.modifiedDate = this.mepEst.createdDate;
    }
    // Uncomment to trace est dup
    /*const estWts = data[1].filter(wt => wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === data[3].id);
    console.log("DW est wt:", estWts.length)
    estWts.forEach(wt => {
      let str = wt.code + ':';
      const wbses = this.wbses.filter(wbs => wbs.workBreakDownTypeId === wt.id);
      //wbses.forEach(wbs => str += " " + wbs.code + '|' + wbs.workBreakDownTypeId)
      console.log(str, wbses)
    })*/

    this.estimate = new Estimate(this.mepEst.id, this.mepEst.name);

    //this.loadLabEq();
    this.loadLabEqIntoEstimate(labEqAllData.databases, labEqAllData.trades, labEqAllData.crews, labEqAllData.rateTables, labEqAllData.rateTableMembers);

    this.estimate.enableWbsQuantities = this.featureEnableWbsQuantities;
    this.estimate.enableKeyQuantityTypes = this.featureEnableKeyQuantityTypes && this.keyQuantityTypes.length > 0;
    this.estimate.enableRateTables = this.featureEnableRateTables;

    this.estimateStatusBar.estimate = this.estimate;
    this.estimateStatusBar.costTypes = costTypes;

    this.sharedEstimateService.setEstimate(this.estimate);
    this.titleBarService.titleBarMode = TitleBarMode.Estimate;
    this.titleBarService.setTitleBarItem(this.estimate);
    this.transition.setEstimates(this.estimate, this.mepEst);
    this.wbsChooser.estimate = this.estimate;

    if (this.mepEst.projectId) {
      this.estimatesFacade.loadAll();
    }

    this.estimate.units = this.unitByCodeRepository;

    this.transition.setCostTypes(costTypes);
    this.transition.setKeyQuantityTypes(this.keyQuantityTypes);

    //need mepEst.id for filtering wbsTypes
    this.transition.setWbsTypes(wbsTypes, this.mepEst.id);
    this.transition.setWbsItems(wbsItems);
    this.transition.setWbsEstimateIntersects(wbsEstimateIntersectDtos);
    this.transition.setTotalsPageItems(totalsPageItemDtos);

    // Copy some props for others like est info
    this.estimate.copyModified(this.mepEst);

    // Check against UT w/ null
    if (takeoffServiceResults) {
      // this.estimateItemsLoaded(takeoffServiceResults.auditList); /*** Construct Estimate Item Service***/
      this.estimateItemsLoaded(takeoffServiceResults); /*** Construct Estimate Item Service***/
    }

    this.repriceItemDisplayCategories = this.transition.getRepriceFieldDisplayCategories(
      this.estimate.costTypes.getAll(),
      this.estimate.wbsTypes.getAll()
    );
    // At this time, TWINE views can be created properly since cost types are loaded
    this.initialize();

    //MEPTW-1823 Added the below lines- the grid is getting loaded with no records before reloading the grid header on Language change.
    //So loading the grid after fetching data.
    if (this.selectedEstimateViewId)
      this.changeView(this.selectedEstimateViewId);

    if (this.routerUrlIncludes("wbs")) {
      this.selectPanelTooblarItem(PtbItemNames.estimateWbs);
    }

    if (this.selectedEstimateLoading) {
      this.onOpenSidePanel();
      this.selectedEstimateLoading = false;
    }
    this.changeHelper.estimate = this.estimate;
    this.wbsHierarchiesChanged();

    this.setupWbsTypesForWbsItemGrid();

    //const sel = {row: 0, col: 0};
    //this.getSpreadSelection(sel);
    //this.setFocusOnCell(sel.row, sel.col);
    this.viewState.setFocusOnGrid();
  }

  setupWbsTypesForWbsItemGrid() {
    const levelText = this.translation.translate("wbsCreationWizard.defaultWbsTypeName", { value: ""});
    this.wbsTypesForWbsItemGrid = [];
    this.estimate.wbsHierarchies.forEach((wh) => {
      this.wbsTypesForWbsItemGrid.push({ id: wh.id, name: wh.name, code: wh.code });
      wh.wbsTypes.forEach((wt) => {
        let name = wh.name + ": " + wt.name;
        name = FieldUtils.shortenWbsFieldDisplayName(name, levelText);
        this.wbsTypesForWbsItemGrid.push({ id: wt.id, name: name, code: wt.code });
      });
    });

    this.selectedWbsTypeIdForWbsItemGrid = this.wbsTypesForWbsItemGrid?.length ? this.wbsTypesForWbsItemGrid[0].id : "";
  }

  private get estimateDataAccess(): EstimateDataAccess {
    let estimateDataAccess: EstimateDataAccess;
    if (this.estimateViewRecManager) 
      estimateDataAccess = this.estimateViewRecManager.estimateDataAccess;

    return estimateDataAccess;
  }

  private get estimateViewRecManager(): EstimateViewRecManager {
    return this.transition?.estimateViewRecManager;
  }

  private estimateItemsLoaded(dtos: EstimateItem[]) {
    /*** Construct Estimate Item Service***/
    //private estimateItemsLoaded(dtos: TakeoffServiceEstimateItemDto[]) {
    // Check against UT w/ null
    if (dtos) {
      const estimateItems = [];
      EstimateItemHelper.endAssembly = this.translation.translate("estimates.estimate.endAssembly");
      EstimateItemHelper.parseEstimateItems(this.estimate, dtos, estimateItems);

      this.transition.setEstimateItems(estimateItems);
      this.filterValuesProvider = new EstimateFilterValuesProvider(this.estimate, this.unitByCodeRepository.getAll());
      // TODO: Fix deleted unit???
    }
  }

  displayCreateWbsPanelView(data: { caller: string; wbsType: WbsTypeClients }) {
    this.isCreateWbsSidePanelViewMode = true;
    this.sidePanel.focusCloseButton();
    this.wbsClientInfo = new WbsClientInfo(data.wbsType, this.estimate.id, data.caller);
    this.sidePanelTitle = this.translation.translate(
      `estimates.estimate.${data.caller === "estimate-wbs" ? "estimateWbs" : "alternate"}.createPanelTitle`
    );
  }

  onOpenSidePanel() {
    if (this.sidePanel) {
      if (this.selectedPanelToolbarName === PtbItemNames.changeHistory && !this.changesLoaded) {
        this.changesLoaded = true;
        this.loadHistoryFromService(this.estimate);
      }

      this.isCreateWbsSidePanelViewMode = false;
      this.sidePanel.show();
    }
  }

  //removeEmptyRow() {
  //   this.removeNewRow = 'true';
  //}

  onCloseSidePanel() {
    if (this.sidePanel) {
      this.isCreateWbsSidePanelViewMode = false;
      this.sidePanel.isVisible = false;
      this.editingWbsInEstimateWbsTypeId = undefined;
    }
  }

  createPanelToolbarItems(): PanelToolbarItem[] {
    const items: PanelToolbarItem[] = [];
    let item = new PanelToolbarItem();
    item.name = PtbItemNames.estimateInfo;
    item.caption = "Estimate Info";
    item.icon = "info";
    items.push(item);

    // Hide it later
    item = new PanelToolbarItem();
    item.name = PtbItemNames.estimateWbs;
    item.caption = "Estimate WBS";
    item.icon = "wbs_type";
    // item.disabled = this.selectedEstimateView == ViewInfoKeys.Takeoff;
    items.push(item);
    //item.visible = this.attributeFeatureEnabled;

    item = new PanelToolbarItem();
    item.name = PtbItemNames.groupSort;
    item.caption = 'Group / Sort';
    item.icon = 'grouping.svg';
    item.isSvgIcon = true;
    items.push(item);

    item = new PanelToolbarItem();
    item.name = PtbItemNames.filter;
    item.caption = "Filter";
    item.icon = "filter";
    items.push(item);

    item = new PanelToolbarItem();
    item.name = PtbItemNames.takeoffCalculator;
    item.caption = "Takeoff Calculator";
    // TODO: The template is a bit clunky to display .svg icons, so fix it
    item.icon = "takeoff-calculator.svg";
    item.isSvgIcon = true;
    items.push(item);

    item = new PanelToolbarItem();
    item.name = PtbItemNames.changeHistory;
    item.caption = "History of Changes";
    item.icon = "activity";
    items.push(item);

    item = new PanelToolbarItem();
    item.name = PtbItemNames.alternate;
    item.caption = 'Alternate';
    item.icon = 'alternate.svg';
    item.isSvgIcon = true;
    items.push(item);

    return items;
  }

  get panelToolbarItemGroupSort(): PanelToolbarItem {
    return this.panelToolbarHelper.items.firstOrDefault((pti) => pti.name === PtbItemNames.groupSort);
  }
  get panelToolbarItemFilter(): PanelToolbarItem {
    return this.panelToolbarHelper.items.firstOrDefault((pti) => pti.name === PtbItemNames.filter);
  }
  get panelToolbarItemTakeoffCalc(): PanelToolbarItem {
    return this.panelToolbarHelper.items.firstOrDefault((pti) => pti.name === PtbItemNames.takeoffCalculator);
  }
  get panelToolbarItemAlternate(): PanelToolbarItem {
    return this.panelToolbarHelper.items.firstOrDefault((pti) => pti.name === PtbItemNames.alternate);
  }

  get activeTakeoffPanel(): boolean {
    return (
      this.panelToolbarItemTakeoffCalc.visible &&
      this.panelToolbarItemTakeoffCalc.selected &&
      !this.panelToolbarItemTakeoffCalc.disabled
    );
  }

  panelToolbarChangeView(isEstimateItemView: boolean, isTakeoffView: boolean, isTotalsView: boolean) {
    this.panelToolbarItemFilter.disabled = !(isEstimateItemView && !isTakeoffView);
    this.panelToolbarItemGroupSort.disabled = !(isEstimateItemView && !isTakeoffView);
    this.panelToolbarItemTakeoffCalc.disabled = !(isEstimateItemView && !isTotalsView);
  }

  onCloseWbsItemsTable(wbsTypes: { id: string; code: string; name: string; isOnline: boolean }[]) {
    const wbsTypeId = this.editingWbsInEstimateWbsTypeId;
    let isOnline = false;

    // in case something changed in the wbs settings panel (name or Online setting), we should copy data
    wbsTypes.forEach((wt) => {
      isOnline = wt.isOnline;
      const wbsTypeEst = this.estimate.wbsTypes.getById(wt.id);
      if (wbsTypeEst) {
        wbsTypeEst.name = wt.name;
        wbsTypeEst.isOnline = wt.isOnline;
      }
    });

    this.editingWbsInEstimateWbsTypeId = undefined;
    //this.systemWbsesFacade.clearSelectedWbsTypes();

    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(
      (wh) =>
        wh.id === wbsTypeId ||
        /*wh.rootWorkBreakDownTypeId === wbsTypeId ||*/ wh.wbsTypes.any((wt) => wt.id === wbsTypeId)
    );
    if (wbsHierarchy) {
      if (wbsHierarchy.isOnline != isOnline) wbsHierarchy.isOnline = isOnline;
      //in case something changed in the wbs settings panel (name or Online setting), we should update name also
      if (wbsHierarchy.name != wbsTypes[0].name) wbsHierarchy.name = wbsTypes[0].name;
    }

    if (this.displayingSpreadsheetAndToolbarAndSidePanel) {
      this.applyRequiredUpdates();
    }
  }

  onWBSCancel() {
    this.sidePanel.focusCloseButton();
    this.isCreateWbsSidePanelViewMode = false;
  }

  onWBSCreate(data: { wbsTypeId: string; caller: string }) {
    // Calling getWbsTypesByRootWorkBreakDownTypeId is better than get then filter
    this.systemWbsService.getWbsTypesByRootWorkBreakDownTypeId(data.wbsTypeId).subscribe((wbsTypeDtos) => {
      this.transition.loadNewWbsTypes(wbsTypeDtos);
      this.setEstimateItemFieldInfoDisplayCategories();

      if (wbsTypeDtos.length) {
        this.wbsHierarchiesChanged();

        if (data.caller === "alternate") {
          let wbsHierarchyId = wbsTypeDtos[0].id;
          this.alternateTypeIdsChanged([wbsHierarchyId]);
        }

        this.displayWbsItemsEditPane(data.wbsTypeId, data.caller);
      }

      this.wbsCreateCaller = data.caller;
    });

    this.isCreateWbsSidePanelViewMode = false;
  }

  wbsTypeForWbsItemGridChanged(id: string) {
    this.updateWbsItemGridByWbsType(this.viewState.getViewInfo(), id);
  }

  updateWbsItemGridByWbsType(viewInfo: ViewInfo, wbsTypeId: string) {
    const wbsHierarchy = this.estimate.wbsHierarchies.getById(wbsTypeId) as WbsHierarchy;
    let wbsType = this.estimate.wbsTypes.getById(wbsTypeId) as WbsType;
    let wbsViewExists = false;

    this.selectedWbsTypeIdForWbsItemGrid = wbsTypeId;
    this.viewState.nonViewInfoConditions = [];
    if (wbsType) {
      const conds = DefaultTwineViews.getIsWbsTypeConditions(wbsType);
      this.viewState.nonViewInfoConditions = conds;
      this.viewState.itemsHaveLevels = false;
      wbsViewExists = this.views.any((viewInfo) =>
        this.transition.defaultTwineViews.isTotalsByWbsView(viewInfo, wbsType.wbsHierarchy, wbsType)
      );
    } else if (wbsHierarchy) {
      const conds = DefaultTwineViews.getIsWbsHierarchyConditions(wbsHierarchy);
      this.viewState.nonViewInfoConditions = conds;
      this.viewState.itemsHaveLevels = true;
      wbsType = wbsHierarchy.wbsTypes.last();
      wbsViewExists = this.views.any((viewInfo) =>
        this.transition.defaultTwineViews.isTotalsByWbsView(viewInfo, wbsHierarchy)
      );
    }

    // let buttonKey = "estimates.views.createWbsTotalEstItemViewLabel";
    // if (wbsViewExists)
    //   buttonKey = "estimates.views.showWbsTotalEstItemViewLabel";

    // this.createEstItemViewFromWbsLabel = this.translation.translate(buttonKey);

    this.updateGridGolumnsForWbsType(viewInfo, wbsHierarchy, wbsType);

    this.viewState.refreshGrid(ViewTableRowsChangedReason.conditions);
  }

  updateGridGolumnsForWbsType(viewInfo: ViewInfo, wbsHierarchy: WbsHierarchy, wbsType: WbsType) {
    const isHierarchy = wbsHierarchy != undefined;
    const isAlternate = this.estimate.isAlternateWbsTypeOrHierarchy(wbsType);
    let columnsChanged = false;
    if (viewInfo.viewRecTypeId === TypeId.WbsItem) {
      viewInfo.columns.forEach((column) => {
        if (column.fieldName === WbsItem.nameof("isAlternateActive")) {
          if (column.visible !== isAlternate) {
            column.visible = isAlternate;
            columnsChanged = true;
          }
        } else if (column.fieldName === WbsItem.nameof("isAlternateChildrenExclusive")) {
          let visible = isAlternate && (isHierarchy || !wbsType.isLowestLevel);
          if (column.visible !== visible) {
            column.visible = visible;
            columnsChanged = true;
          }
        } else if (column.fieldName === FieldPath.makeObjectPath(WbsItem.nameof("wbsType"), WbsItem.nameof("name"))) {
          const isVisible = isHierarchy;
          if (column.visible !== isVisible) {
            column.visible = isVisible;
            columnsChanged = true;
          }
        }
      });

      if (columnsChanged) this.viewState.columnsChanged(false);
    }
  }

  ngAfterViewChecked() {
    this.calculateHeight();
    this.changeDetectionRef.detectChanges();
  }

  calculateHeight() {
    if (!this.gridDiv) return;
    if (!this.chipHelper.isChipRow) {
      // 65=title bar height (131=66+65)
      // 102=62 + 40 (statusbar height)
      // TODO: Adjust height when statusbar is hidden?
      this.gridDiv.nativeElement.style.height = `calc(100% - 102px)`;
    } else {
      if (this.chipHelper.isChipRow && this.chipListRow) {
        this.gridDiv.nativeElement.style.height = `calc(100% - ${this.chipListRow.nativeElement.offsetHeight + 102}px)`;
      }
    }
  }

  ngOnDestroy() {
    if (this.titleBarService.titleBarMode === TitleBarMode.Estimate)
      this.titleBarService.clear();

    this.stateService.clearSelectedAnnotationGroup();
    this.estimateItemFacade.clearEstimateItemsState();
    this.estimatesFacade.openingCanvasTab(false);

    this.destroying = true;
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.translationLanguageChanged.destroy();

    // It's a singleton hence no need to undef
    /* if (this.transition) {
      this.transition.ngOnDestroy();
      this.transition = undefined;
    } */

    if (this._selectionChangedSubscription) {
      this._selectionChangedSubscription.unsubscribe();
      this._selectionChangedSubscription = undefined;
    }

    if (this._selectedItemChangedSubscription) {
      this._selectedItemChangedSubscription.unsubscribe();
      this._selectedItemChangedSubscription = undefined;
    }

    if (this._itemFieldChangedSubscription) {
      this._itemFieldChangedSubscription.unsubscribe();
      this._itemFieldChangedSubscription = undefined;
    }

    if (this.estimateItemsDeletedSubscription) {
      this.estimateItemsDeletedSubscription.unsubscribe();
      this.estimateItemsDeletedSubscription = undefined;
    }

    if (this.wbsItemChangedSubscription) {
      this.wbsItemChangedSubscription.unsubscribe();
      this.wbsItemChangedSubscription = undefined;
    }

    if (this.wbsHierarchyChangedSubscription) {
      this.wbsHierarchyChangedSubscription.unsubscribe();
      this.wbsHierarchyChangedSubscription = undefined;
    }

    if (this.wbsTypeChangedSubscription) {
      this.wbsTypeChangedSubscription.unsubscribe();
      this.wbsTypeChangedSubscription = undefined;
    }

    if (this.changeSubject) {
      this.changeSubject.unsubscribe();
      this.changeSubject = undefined;
    }
    // if (this.changeTimerId) {
    //   clearInterval(this.changeTimerId);
    //   this.changeTimerId = 0;
    // }

    if (this.undoRedoActiveEntryChangedSubject) {
      this.undoRedoActiveEntryChangedSubject.unsubscribe();
      this.undoRedoActiveEntryChangedSubject = undefined;
    }
  }

  ngAfterViewInit(): void {
    this.modalAdapters.push(new ModalAdapter("totalsPage", this.totalsPageConfirmModal));
    this.modalAdapters.push(new ModalAdapter("repriceModal", this.repriceDialog, this.repriceComponent));
    this.modalAdapters.push(
      new ModalAdapter("estimateItemExplorer", this.itemExplorerDialog, this.itemExplorerComponent)
    );
    this.modalAdapters.push(new ModalAdapter("selectModal", this.selectModal, this.selectDialogComponent));
    this.modalAdapters.push(new ModalAdapter("tableModal", this.tableModal, this.tablePopup));
    this.modalAdapters.push(new ModalAdapter("simpleModal", this.simpleModal));

    if (this.spreadsheet)
      this.viewState.showInsertColumnModal = this.spreadsheet.showInsertColumnModal.bind(this.spreadsheet);

    // this.viewState.showColumnLabelModal = (columnIndex: number) => this.editColumnLabel(columnIndex);

    // this.viewState.showColumnFormatModal = (columnIndex: number) => this.editColumnFormat(columnIndex);
    // commented below lines since they are added on contructors- for translation

    //this._commandInfo.createEntries();
    //this.menu.createItems();
    //this.menu.filter = this.viewStatePreMep.columnFilter.bind(this.viewStatePreMep);
    // setTimeout(() => {
    //   this.menuItems = this.getMenuItems();
    // }, 1);
  }

  simplePopupOk() {
    const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "simpleModal");
    if (modalAdapter) {
      modalAdapter.confirmClicked();
    }
    this.simpleModal.hide();
  }

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      //Commented the below line and added next line to prevent add Estimate component from loading before clicking Add estimate button.
      //this.estimateAddItem.initialize();
      this.showAddItemScreen = true;

      if (this.estimate.info.attributeWbsTypeIds) {
        this.attributeWbsTypeIds = [...this.estimate.info.attributeWbsTypeIds];
      } else {
        this.attributeWbsTypeIds = [];
      }

      this.estimateAddItemPopup.show();

      setTimeout(() => {
        const button = document.getElementById("addEstimateItemBrowseButton");
        if (button) {
          button.focus();
        }
      }, 0);
    }
  }

  get viewTypeIsEstimateItem(): boolean {
    const viewInfo = this.viewState.getViewInfo();
    return viewInfo && viewInfo.viewRecTypeId === TypeId.EstimateItem;
  }

  get viewTypeIsTotalsPageItem(): boolean {
    const viewInfo = this.viewState.getViewInfo();
    return viewInfo && viewInfo.viewRecTypeId === TypeId.TotalsPageRowItem;
  }

  get viewTypeIsWbsItem(): boolean {
    const viewInfo = this.viewState.getViewInfo();
    return viewInfo && viewInfo.viewRecTypeId === TypeId.WbsItem;
  }

  get showSidePanel(): boolean {
    return true;
  }

  closeEstimateAddItemPopup(event: [AddEstimateTakeoffItem[], string[]], confirmClicked: boolean) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }

    if (confirmClicked && event[0]) {
      const takeoffItems = event[0] as AddEstimateTakeoffItem[];
      if (takeoffItems.length) {
        this.estimateIsLoading = true;

        // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
        takeoffItems.map((item) => {
          // item.code is string, empty or not, but not null/undefined
          const tokens = item.code.split(":");
          if (tokens.length > 1) {
            item.code = tokens[1].trim();
          }
        });
        // convert the items to real estimateitems and process that
        this.doProcessAddedEstimateItems(takeoffItems.map((i) => i.toEstimateItem(this.estimate)));
      }
    }

    //save selected wbs attributes even if cancel the dialog
    this.estimate.info.attributeWbsTypeIds = event[1];
    this.transition.updateEstimate();
  }

  doProcessAddedEstimateItems(estimateItems: EstimateItem[]) {
    const estItems: EstimateItem[] = [];
    let isAssembly: string;
    let imageIdUpdated: boolean;
    const duplicateImageItems: DuplicateImage[] = [];
    const assemblyItems: EstimateItem[] = [];
    const clItems: EstimateItem[] = [];

    estimateItems.forEach((ei) => {
      isAssembly = ei.assemblyHeaderId;

      if (isAssembly) {
        let estimateItemAssemblyHeaderId: string;
        const estimateItemParentHeader = ei as EstimateItemParentHeader;
        //const estimateItemParentHeader = new EstimateItemParentHeader(this.estimate, this.estimate.getNewRecordId());
        //estimateItemParentHeader.fromDto(ei);
        //estimateItemParentHeader.description = ei.description;
        //estimateItemParentHeader.TakeoffUnit = ei.TakeoffUnit;
        //estimateItemParentHeader.assemblyHeaderId = ei.assemblyHeaderId;
        estimateItemAssemblyHeaderId = ei.assemblyHeaderId;
        estimateItemParentHeader.order = this.estimate.getNextEstimateItemOrder();
        //estimateItemParentHeader.formulaUnit = ei.formulaUnit;
        //estimateItemParentHeader.formulaDefinition = ei.formulaDefinition;
        //estimateItemParentHeader.formulaVariables = ei.formulaVariables;

        estimateItemParentHeader.afterIdsLoaded();

        assemblyItems.push(estimateItemParentHeader);

        // update the order field (this really should be the job of the service with the result coming back from signalR, but we don't have that yet.)
        ei.childItems.forEach((eim) => {
          //eim.parentItemId = estimateItemAssemblyHeaderId;
          eim.order = this.estimate.getNextEstimateItemOrder();
          eim.completeCostItems();
          assemblyItems.push(eim);
        });

        const estimateItemParentFooter = new EstimateItemParentFooter(this.estimate, this.estimate.getNewRecordId());

        // let each other know about the other
        estimateItemParentHeader.estimateItemParentFooter = estimateItemParentFooter;
        estimateItemParentFooter.estimateItemParentHeader = estimateItemParentHeader;

        estimateItemParentFooter.description = `(${this.translation.translate("estimates.estimate.endAssembly")}: ${
          ei.description
        })`;

        estimateItemParentFooter.assemblyHeaderId = estimateItemAssemblyHeaderId;
        estimateItemParentHeader.afterIdsLoaded();        
        estimateItemParentFooter.order = this.estimate.getNextEstimateItemOrder();
        assemblyItems.push(estimateItemParentFooter);
      } else {
        // update the order field (this really should be the job of the service with the result coming back from signalR, but we don't have that yet.)
        ei.order = this.estimate.getNextEstimateItemOrder();
        ei.completeCostItems();
        clItems.push(ei);
      }
    });

    if (clItems.length || assemblyItems.length) {
      const items = clItems.filter((i) => i.imageId !== "" || null || undefined);
      if (items.length > 0) {
        items.forEach((item) => {
          const dupItem = new DuplicateImage();
          dupItem.id = item.id;
          dupItem.existingImageId = item.imageId;
          dupItem.imageName = item.imageName;
          duplicateImageItems.push(dupItem);
        });
        imageIdUpdated = true;
        this.itemService.duplicateImage(duplicateImageItems).subscribe(
          (result) => {
            if (result.length > 0) {
              imageIdUpdated = false;
              result.forEach((item) => {
                clItems.find((i) => i.id === item.id).imageId = item.newImageId;
              });
              estItems.push(...clItems, ...assemblyItems);
              this.transition.addEstimateItems(this.estimate, estItems);
              this.processEstItems(estItems);
            }
          },
          (error) => {
            // stop spinner on error and process further
            if (error) {
              clItems.forEach((i) => {
                i.imageId = "";
                i.imageName = "";
              });
              estItems.push(...clItems, ...assemblyItems);
              this.transition.addEstimateItems(this.estimate, estItems);
              this.processEstItems(estItems);
            }
          }
        );
      } else {
        estItems.push(...clItems, ...assemblyItems);
        this.transition.addEstimateItems(this.estimate, estItems);
        estItems.forEach((ei) => ei.ensureUnassignedWbsItems());
        this.processEstItems(estItems);
      }
    }

    // persist the items *after* we have added them to the estimate
  }

  processEstItems(estItems: EstimateItem[]) {
    let calculateTotalsPage = false;
    if (this.estimateDataAccess) {
      try {
        const changeMethod = ChangeMethod.AddItemFromBrowser;
        this.estimateDataAccess.batchAddBegin();
        this.undoRedoStack.startBlock(this.uiContext, ChangeType.Add, changeMethod);

        estItems.forEach((estimateItem) => {
          if (!estimateItem.isAssemblyFooter) {
            this.estimateDataAccess.addItem(EstimateItem.typeId, estimateItem, changeMethod);
          }
          const trackableChange = new TrackableChangeAddRecord(estimateItem, changeMethod);
          this.undoRedoStack.addChange(trackableChange, this.uiContext);
          this.trackableChangeHappened(trackableChange);
        });
      } finally {
        this.undoRedoStack.endBlock();
        this.estimateDataAccess.batchAddEnd((count: number) => this.addedItemsCompleted(count));
      }
    } else {
      // Still needed? If yes, why w/o EDA?
      estItems.forEach((estimateItem) => {
        if (!estimateItem.isAssemblyFooter) {
          if (estimateItem.hasTotalsPageTotalingValues) {
            calculateTotalsPage = true;
          }
        }
      });
    }

    if (calculateTotalsPage) 
      this.estimateViewRecManager.calculateTotalsPage();

    if (estItems.length) {
      // Give it time to add (to server AND grid)
      setTimeout(() => {
        if (this.transition) 
          this.transition.refreshGridAfterAddingItems(estItems[0].id);

        this.estimateIsLoading = false;
        // if (this.linkVariablePending) {
        //   let variableDetails = localStorage.getItem(this.variableKey);
        //   if (variableDetails) {
        //     this.onLinkingAnnotationToVariable(JSON.parse(variableDetails));
        //   }
        //   this.linkVariablePending = false;
        //   this.emptyRowSelected = false;
        //   this.sendMessage("estimateItemAddedSuccessfully");
        // }
      }, 1000);
    }
  }

  addedItemsCompleted(count: number) {
    if (this.snackbarService) {
      const message = this.translation.translate<string>("estimates.snackbar.estimateItemAddedSuccess", {
        value: count,
      });
      this.snackbarService.show(
        "twineworkspace-estimates",
        SnackbarEntryMessageType.Success,
        message,
        SnackbarEntryActionType.None
      );
    }
  }

  public get viewHasBeenEdited(): boolean {
    return this.viewState.viewHasBeenEdited;
  }

  /*public filterClicked() {
    //this.viewState.filterClicked();
  }*/

  changeView(viewId: string, synchronous = false) {
    //this.isClipboardDeleteDisabled = false;
    this.viewToChangeToId = viewId;
    this.doChangeView(synchronous);
    this.viewToChangeToId = undefined;

    const row = this.viewState.getActiveRow();
    this.gridSelectedItemChanged(row);
    this.changeHistorySelectionChanged();
  }

  onPromptSaveView(viewId: string) {
    this.viewToChangeToId = viewId;

    const data = new ConfirmModalData();
    data.width = "460px";

    data.title = this.translation.translate("estimates.estimate.saveViewTitle");
    data.paragraphs = [
      this.translation.translate("estimates.estimate.saveViewPara", { name: this.viewState.getViewInfo().name }),
    ];
    data.cancelText = this.translation.translate("no");
    data.okText = this.translation.translate("yes");
    data.confirmText = "";

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  totalsPageConfirmOk() {
    const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "totalsPage");
    if (modalAdapter)
      modalAdapter.confirmClicked();
  }

  totalsPageConfirmCancel() {
    const modalAdapter = this.modalAdapters.firstOrDefault(mw => mw.id == "totalsPage");
    if (modalAdapter)
      modalAdapter.cancelClicked();
    //this.applyToMarkupReferencedItems = [];
  }

  canDeactivate() {
    if (!this.viewHasBeenEdited) 
      return true;

    this.deactivating = true;
    this.onPromptSaveView(undefined);
    return this.promptSaveSubject;
  }

  menuItemClicked(sender: Menu) {
    if (sender) {
      const command = sender.selectedItem as ContextMenuCommand;
      if (command && !command.disabled) {
        command.execute();
        if (
          command.name == SpreadsheetRowCellCommandNames.ClipboardCopy ||
          command.name == SpreadsheetRowCellCommandNames.ClipboardCut
        )
          this.spreadSheetClipboardChanged();
      }
      this.spreadSheetSelectionChanged();
    }
  }

  // Item exclusion for print/export
  // tslint:disable-next-line: member-ordering
  private readonly totalFunctors = {
    itemExcludedFunc: (dataItem: TotalsPageRowItem): boolean => dataItem.excludeFromReports,
    beforePrintFunc: (dataItem: TotalsPageRowItem): void => {
      if (dataItem.type === TotalsPageRowItemType.Spacer) dataItem.name = "&nbsp;";
    },
    afterPrintFunc: (dataItem: TotalsPageRowItem): void => {
      if (dataItem.type === TotalsPageRowItemType.Spacer) dataItem.name = "";
    },
  };

  get printExportFunctors() {
    return this.selectedEstimateViewId === ViewInfoKeys.TotalsPage ? this.totalFunctors : undefined;
  }

  private isTakeoffView(view: ViewInfo) {
    let isTakeoffView = false;
    if (view && view.key === ViewInfoKeys.Takeoff) {
      isTakeoffView = true;
    }

    return isTakeoffView;
  }

  private doChangeView(synchronousRefresh = false) {
    const viewToChangeToId = this.viewToChangeToId; // get red of this class-level variable at some point
    const oldViewInfo = this.viewState.getViewInfo();
    const oldViewInfoViewRecTypeId = oldViewInfo.viewRecTypeId;
    let viewRecTypeIdChanged = false

    if (this.selectedEstimateViewId !== viewToChangeToId) {
      //const flexGrid = this.spreadsheet.flexGrid;
      //flexGrid.select(0, 0);
      this.viewState.setSelectionToCell(0, 0);
    }
    //On selecting the active view option, the chips are getting removed so added the below condition
    if (
      viewToChangeToId === this.viewInfoLoader.getDefaultViewId() ||
      this.selectedEstimateViewId !== viewToChangeToId
    ) {
      /* TODO
      let selection = this.viewState.getSelection();

      // convert to a single cell seclection
      selection.ranges = [selection.ranges[0]];
      if (! selection.isSingleCell) {
        let row = selection.ranges[0].row1 == SelectionCellRange.UnsetValue ? 0 : selection.ranges[0].row1;
        let column = selection.ranges[0].column1 == SelectionCellRange.UnsetValue ? 0 : selection.ranges[0].column1;
        selection.ranges[0].setCellSelection(row, column);
      }
      */

      this.selectedEstimateViewId = viewToChangeToId;

      if (viewToChangeToId) {
        const view = this.views.firstOrDefault((ev) => ev.id === viewToChangeToId);
        if (view) {
          viewRecTypeIdChanged = view.viewRecTypeId != oldViewInfoViewRecTypeId;

          this.viewState.nonViewInfoConditions = [];
          this.viewState.itemsHaveLevels = false;

          if (view.viewRecTypeId == TypeId.EstimateItem) {
            const isTakeoffView = this.isTakeoffView(view);
            if (isTakeoffView) {
              // anything special to do?
            } else {
              const condAssembly = EstimateComponent.getIsAssemblyHeaderOrFooterCondition();
              condAssembly.not = true; // for assembly, we want the inverse, actully
              condAssembly.hidden = true; // don't show in UI

              const condActive = EstimateComponent.getIsActiveCondition();
              condActive.hidden = true; // don't show in UI
              condActive.booleanOr = false; // both have to be true

              this.viewState.nonViewInfoConditions = [condAssembly, condActive];
            }
          } else if (view.viewRecTypeId === TypeId.WbsItem) {
            this.updateWbsItemGridByWbsType(view, this.selectedWbsTypeIdForWbsItemGrid);
          }

          if (viewRecTypeIdChanged)
            this.transition.setUpViewManagerForEstimate(this.estimate, view.viewRecTypeId as TypeId);

          if (view.viewRecTypeId == TypeId.TotalsPageItem || view.viewRecTypeId == TypeId.TotalsPageRowItem) {
            this.commandRouter.addCommandExecuter(this.tpiSpreadCmdExecuter);
          } else if (view.viewRecTypeId == TypeId.WbsItem) {
            this.commandRouter.addCommandExecuter(this.wbsSpreadCmdExecuter);
          } else {
            this.commandRouter.addCommandExecuter(this.eiSpreadCmdExecuter);
          }

          this.viewState.setViewInfo(
            view,
            synchronousRefresh ? ViewTableRowsChangedReason.synchronous : ViewTableRowsChangedReason.view
          );
          this.estimateViewRecManager.uiContext = this.uiContext;

          this.chipHelper.changeView();
          this.toolbarHelper.changeView(this.viewTypeIsEstimateItem || this.viewTypeIsTotalsPageItem);
          this.panelToolbarChangeView(view.viewRecTypeId === TypeId.EstimateItem, view.key === ViewInfoKeys.Takeoff, view.key === ViewInfoKeys.TotalsPage);
          this.changeHelper.changeView(view.viewRecTypeId);

          // For MEPTW-1824, uncomment to see the difference
          /*if (view.name != "empty") {
            console.log("EC.Footers for view: " + view.name);
            view.columns.forEach(column => {
              let row = this.flexGrid.columnFooters.rows[0];
              let displayText = this.viewStatePreMep.getFormattedGridFooterText(row, column, (fieldName: string) => this.includeFieldOnTotalsBar(fieldName));
              if (displayText && displayText.length) console.log(column.fieldDisplayName + ": " + displayText)
            });
          }*/

          // MEPTW-2135: Refresh if applicable
          const hasGroupBy = view.sorts && view.sorts.any((sort) => sort.groupHeadDescripOrName !== undefined);
          if (hasGroupBy) {
            setTimeout(() => {
              if (!this.destroying)
                this.viewState.refreshGrid(ViewTableRowsChangedReason.refresh);
            }, 250);
          }
          //   if (this.spreadsheet.flexGrid.columnFooters.rows.length > 0) {
          //     this.updateStatusbar(view, this.spreadsheet.flexGrid.columnFooters.rows[0].dataItem);
          //   }
          if (view.viewRecTypeId === TypeId.EstimateItem)
            this.statusbarEntries = this.estimateStatusBar.statusbarEntries;
          else
            this.statusbarEntries = this.estimateStatusBar.statusbarEntriesWithoutItem;
        }
      }
    }

    //this.setEstimateItemFieldInfoDisplayCategories();
    this.validateSidePanelData();
    this.spreadSheetSelectionChanged();
  }

  confirmSaveViewOk() {
    const view = this.viewState.getViewInfo();
    if (view.type === ViewInfoType.TrimbleSupplied) {
      this.viewPopup.init(ViewInfoOperations.SaveAs, view, this.views);
      this.viewModal.show();
    } else {
      this.saveView(view);
      this.changeViewOrDeactivate();
    }
  }

  confirmSaveViewCancel() {
    this.restoreView(this.viewState.getViewInfo());
    this.changeViewOrDeactivate();
  }

  // editColumnLabel(columnIndex: number) {
  //   const view = this.viewState.getViewInfo();
  //   if (columnIndex >= 0 && columnIndex < view.columns.length) {
  //     this.viewPopup.init(ViewInfoOperations.EditColumnLabel, view, [], columnIndex);
  //     this.viewModal.show();
  //   }
  // }

  // editColumnFormat(columnIndex: number) {
  //   const view = this.viewState.getViewInfo();
  //   if (columnIndex >= 0 && columnIndex < view.columns.length) {
  //     this.viewPopup.init(ViewInfoOperations.EditColumnFormat, view, [], columnIndex);
  //     this.viewModal.show();
  //   }
  // }

  private changeViewOrDeactivate() {
    if (!this.deactivating) {
      this.doChangeView();
      this.viewToChangeToId = undefined;
    } else {
      this.doneDeactivating();
    }
  }

  private doneDeactivating() {
    this.deactivating = false;
    return this.promptSaveSubject.emit(true);
  }

  private restoreView(view: ViewInfo): ViewInfo {
    let found: ViewInfo;
    if (view.key == ViewInfoKeys.ItemTotalsByWbs) {
      this.loadItemTotalsByWbsViews();
      found = this.views.firstOrDefault((uv) => uv.id === view.id);
    } else {
      const index = this.views.indexOf(this.views.mustFind((uv) => uv.id === view.id));
      found = this.viewState.restoreView(view, this.viewInfoLoader);
      this.views[index] = found;
    }

    return found;
  }

  get viewModalStyle(): { [key: string]: string } {
    let width = 464;
    let height = 384;
    return {
      width: width + "px",
      left: "calc(50% - " + width / 2 + "px)",
      height: height + "px",
      top: "calc(50% - " + height / 2 + "px)",
    };
  }

  // Handler for view menu cmds
  onViewMenu(op: string) {
    const view = this.viewState.getViewInfo();

    let pinned = {type: view.type, name: view.name};
    let pinnedViews = [];

    switch (op) {
      case ViewInfoOperations.Save:
        this.saveView(view);
        break;
      case ViewInfoOperations.Default:
        this.viewInfoLoader.setDefaultViewId(view.id);
        break;
      case MoreKeys.Pin:
        if (this.userAppData.value.settings.Views.PinnedViews) {
          pinnedViews = this.userAppData.value.settings.Views.PinnedViews;
        } 
         pinnedViews.push(pinned);
         this.viewInfoLoader.savePinnedViews(pinnedViews);
        break;
      case MoreKeys.UnPin:
        if (this.userAppData?.value?.settings?.Views?.PinnedViews.length > 0) {
          let pinnedView = this.userAppData.value.settings.Views.PinnedViews.find(p => p.name === view.name && p.type === view.type);
          pinnedViews = this.userAppData.value.settings.Views.PinnedViews;
          pinnedViews.remove(pinnedView);
        }
        this.viewInfoLoader.savePinnedViews(pinnedViews);
        break;
      default:
        this.viewPopup.init(op, view, this.views);
        this.viewModal.show();
        break;
    }
  }

  private saveView(view: ViewInfo, showSnackbar = true) {
    this.viewInfoLoader.updateViewInfo(view);

    if (showSnackbar)
      this.showSnackbar(this.translation.translate("view.snackbar.viewUpdateSuccess"));
  }

  onKeyUpGridOptions(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        this.gridOptions = this.gridOptionsPopup.gridOptions;
        this.spreadsheet.setGridOptions(this.gridOptions);
        this.gridOptionsModal.hide();
        break;
      case KeyboardEventKey.Escape:
        this.gridOptionsModal.hide();
        break;
    }
  }

  showGridOptions() {
    this.gridOptionsPopup.gridOptions = GridOptionsPopupComponent.deepCopy(this.gridOptions);
    this.gridOptionsModal.show();
    // this.tries = 0;
    // this.setFocusOnElement("grid-options");
  }

  closeGridOptionsModal(options: GridOptions) {
    if (options) {
      this.gridOptions = options;
      this.spreadsheet.setGridOptions(this.gridOptions);
    }

    this.gridOptionsModal.hide();
  }

  closeTableModal(event) {
    if (event) {
      const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "tableModal");
      if (modalAdapter) {
        modalAdapter.confirmClicked();
      }
    }
    this.tableModal.hide();
  }

  closeViewModal(data: ViewOperationData) {
    if (!data) {
      // View modal is cancelled
      this.viewModal.hide();
      const view = this.viewState.getViewInfo();

      if (this.deactivating) {
        // For TakeoffView Save As
        this.restoreView(view);
        this.doneDeactivating();
      } else {
        // SaveAs cancelled, so undo view if changed
        if (view.changedByUser) {
          // MEPTW-3034, Clicking on the cancel button in the save current view as prompt should not save/restore the changes
          // MEPTW-4429
          if (this.viewToChangeToId && this.selectedEstimateViewId !== this.viewToChangeToId) {
              this.restoreView(view);
          }
          // Edited view is restored, so reset its conditions
          this.chipHelper.resetConditions();
        }
        if (this.viewToChangeToId) {
          this.doChangeView();
          this.viewToChangeToId = undefined;
        }
      }

      return;
    }

    const op = data.operation;

    // May use command pattern
    switch (op) {
      // case ViewInfoOperations.EditColumnFormat:
      // case ViewInfoOperations.EditColumnLabel:
      //   this.viewState.updateColumns(data.view.columns);
      //   break;

      case MoreKeys.Delete:
        this.viewInfoLoader.deleteViewInfo(data.view);
        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate("view.snackbar.viewDeleteSuccess"));
        // Just pick Takeoff as next
        this.changeView(ViewInfoKeys.Takeoff);
        break;
      case ViewInfoOperations.Rename:
        // Edited view won't have Rename
        this.viewInfoLoader.updateViewInfo(this.viewState.getViewInfo());
        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate("view.snackbar.viewUpdateSuccess"));
        break;
      case MoreKeys.Duplicate:
        this.viewInfoLoader.addViewInfo(data.clone);
        this.viewMenuResult = data;
        // Also switch view to duplicated
        this.changeView(data.clone.id);
        this.showSnackbar(this.translation.translate("view.snackbar.viewDuplicateSuccess"));
        break;
      case ViewInfoOperations.SaveAs:
        // Saving as itself?
        if (data.view.id !== data.clone.id) {
          // No, restore from backup, or changed UV may be saved along.
          data.view = this.restoreView(data.view);
        } else {
          // Yes, clear this
          data.view.changedByUser = false;
        }

        if (!this.viewInfoLoader.getById(data.clone.id, data.clone.type)) {
          // Add cloned
          this.viewInfoLoader.addViewInfo(data.clone);
        } else {
          // Update copied
          this.viewInfoLoader.updateViewInfo(data.clone);
        }

        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate("view.snackbar.viewUpdateSuccess"));

        if (!this.deactivating) {
          if (!this.viewToChangeToId) {
            this.changeView(data.clone.id);
          } else {
            this.doChangeView();
          }
        } else {
          this.doneDeactivating();
        }

        break;
    }

    this.viewModal.hide();
  }

  // Snackbar stuff
  showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    this.snackbarService.show("twineworkspace-estimates", messageType, message, actionType);
  }

  get activeSidePanelIsGroupSort(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.groupSort && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsFilter(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.filter && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsTakeoffCalc(): boolean {
    return (
      this.selectedPanelToolbarName === PtbItemNames.takeoffCalculator && this.sidePanel && this.sidePanel.isVisible
    );
  }
  // and so on, as needed

  onPanelTooblarItem(name: string) {
    const prefix = "estimates.estimate.panelToolbar." + name;
    this.sidePanelTitle = this.translation.translate(prefix + ".panelTitle");

    switch (name) {
      case PtbItemNames.groupSort:
        //this.removeEmptyRow();
        break;
      case PtbItemNames.takeoffCalculator:
        const estimateItem: EstimateItem = this.viewState.getActiveViewRec() as EstimateItem;
        this.setTakeoffCalculatorEstimateItem(estimateItem);
        break;
    }
    this.selectedPanelToolbarName = this.panelToolbarHelper.items.mustFind((it) => it.selected).name;
    if (this.sidePanelTitlePrefixes[this.selectedPanelToolbarName])
      this.sidePanelTitle = this.sidePanelTitlePrefixes[this.selectedPanelToolbarName] + " - " + this.sidePanelTitle;

    this.onOpenSidePanel();
  }

  onEditWbsItems(data: { wbsTypeId: string; caller: string }) {
    this.displayWbsItemsEditPane(data.wbsTypeId, data.caller);
  }

  displayWbsItemsEditPane(wbsHierarchyOrRootId: string, caller: string) {
    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(
      (wh) =>
        wh.id === wbsHierarchyOrRootId ||
        /*wh.rootWorkBreakDownTypeId === wbsHierarchyOrRootId ||*/ wh.wbsTypes.any(
          (wt) => wt.id === wbsHierarchyOrRootId
        )
    );

    // TODO: get rid of root here, just use hierarchyid
    this.editingWbsInEstimateWbsTypeId = wbsHierarchy?.id; //rootWorkBreakDownTypeId;
    this.wbsCreateCaller = caller;
  }

  routerUrlIncludes(value: string): boolean {
    return this.router && this.router.url.includes(value);
  }

  selectPanelTooblarItem(name: string) {
    if (this.panelToolbarHelper.selectItem(name)) {
      this.onPanelTooblarItem(name);
    }
  }

  private showSettingsPanel() {
    /*
    MEPTW-2597 The side panel switches to the first panel that is not disabled (in this case, it would be the Estimate Info panel).
    If all panels are disabled, side panel gets unpinned. t
    */

    if (this.routerUrlIncludes("wbs")) {
      // For MEPTW-2656
      this.selectPanelTooblarItem(PtbItemNames.estimateWbs);
    } else {
      const name = this.panelToolbarHelper.findAndEnableItem();
      if (name) {
        this.onPanelTooblarItem(name);
      }
    }
  }

  // TODO: Remove if not needed
  validateSidePanelData() {
    this.panelToolbarHelper.items.forEach((pt) => {
      if (pt.selected && pt.disabled) {
        pt.selected = false;
        this.showSettingsPanel();
      }
    });
  }

  private updatePanelToolbarTexts() {
    const prefix = "estimates.estimate.panelToolbar.";
    this.panelToolbarHelper.updateItemTexts(prefix, this.translation);
    this.expandCollapseTitles[0] = this.translation.translate(prefix + "expand");
    this.expandCollapseTitles[1] = this.translation.translate(prefix + "collapse");

    if (this.selectedPanelToolbarName) {
      this.sidePanelTitle = this.translation.translate(prefix + this.selectedPanelToolbarName + ".panelTitle");
      if (this.sidePanelTitlePrefixes[this.selectedPanelToolbarName])
        this.sidePanelTitle = this.sidePanelTitlePrefixes[this.selectedPanelToolbarName] + " - " + this.sidePanelTitle;
    }
  }

  get alternateWbsTypeIds() {
    return this.estimate?.info?.alternateWbsTypeIds ?? [];
  }

  get estimateHierarchies(): WbsHierarchy[] {
    return [
      ...this.estimate.wbsHierarchies.filter(
        (wh) => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId == this.estimate.id
      ),
    ];
  }

  wbsHierarchyAlternateCandidates: WbsHierarchy[] = [];

  private wbsHierarchiesChanged() {
    this.loadItemTotalsByWbsViews();
    this.reloadAlternateComponent();
  }

  // works with wbsHierarchyId or any of the member wbsTypeIds
  private alternateUsesWbsType(wbsTypeId: string): boolean {
    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(
      (wh) =>
        wh.id === wbsTypeId ||
        /*wh.rootWorkBreakDownTypeId === wbsTypeId ||*/ wh.wbsTypes.any((wt) => wt.id === wbsTypeId)
    );
    return wbsHierarchy != undefined && this.estimate.info.alternateWbsTypeIds.indexOf(wbsHierarchy.id) >= 0;
  }

  private reloadAlternateComponent() {
    // Dan: We don't include offline system WBSes, right? This is to be consistent w/ logics of column insertion and item explorer (IE).
    // Otherwise, IE has no way to select an offline one. If you still have different opinion, please comment it and let the team know!
    const wbsHierarchies = this.estimate.wbsHierarchies
      .getAll()
      .filter(
        (wh) =>
          (wh.wbsTypeClient === WbsTypeClients.system && wh.isOnline) || wh.wbsTypeClient === WbsTypeClients.estimate
      );
    this.wbsHierarchyAlternateCandidates = [...wbsHierarchies];
  }

  // works with wbsHierarchyId or any of the member wbsTypeIds
  wbsItemAddedUpdatedDeleted(wbsTypeId: string, changeType: ChangeType) {
    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(
      (wh) =>
        wh.id === wbsTypeId ||
        /*wh.rootWorkBreakDownTypeId === wbsTypeId ||*/ wh.wbsTypes.any((wt) => wt.id === wbsTypeId)
    );

    // in case the WbsHierarchy has been deleted, assume we need to do a full refresh
    let needy = { needsRefresh: true, reason: ViewTableRowsChangedReason.conditions };
    if (wbsHierarchy) {
      needy = this.gridNeedsRefreshForWbsChange(wbsHierarchy.wbsTypes, changeType);
    } else if (changeType === ChangeType.Delete) {
      this.transition.refreshFieldInfoOnWbsDelete();
    }
    if (needy.needsRefresh) {
      this.updatesRequired.refreshGrid = true;
      if (needy.reason === ViewTableRowsChangedReason.conditions)
        this.updatesRequired.refreshGridReasonConditions = true;
      else if (needy.reason === ViewTableRowsChangedReason.sorts)
        this.updatesRequired.refreshGridReasonSorts = true;
    }

    if (this.alternateUsesWbsType(wbsTypeId) && changeType == ChangeType.Delete) {
      this.updatesRequired.calculateTotalsPage = true;
      this.updatesRequired.updateAlternateActivation = true;
    }

    if (this.displayingSpreadsheetAndToolbarAndSidePanel) {
      this.applyRequiredUpdates();
    }
  }

  applyRequiredUpdates() {
    if (this.updatesRequired.updateAlternateActivation) {
      this.estimate.updateAlternateActivation();
      this.updatesRequired.updateAlternateActivation = false;
    }

    if (this.updatesRequired.refreshGrid) {
      let reason = ViewTableRowsChangedReason.view;
      if (this.updatesRequired.refreshGridReasonConditions)
        reason = ViewTableRowsChangedReason.conditions;
      else if (this.updatesRequired.refreshGridReasonSorts)
        reason = ViewTableRowsChangedReason.sorts;

      this.viewState.refreshGrid(reason);

      this.updatesRequired.refreshGrid = false;
      this.updatesRequired.refreshGridReasonConditions = false;
      this.updatesRequired.refreshGridReasonSorts = false;
    }

    if (this.updatesRequired.calculateTotalsPage) {
      this.estimateViewRecManager.calculateTotalsPage();
      this.updatesRequired.calculateTotalsPage = false;
    }
  }

  gridNeedsRefreshForWbsChange(
    wbsTypesOpt?: WbsType[],
    changeType?: ChangeType
  ): { needsRefresh: boolean; reason: ViewTableRowsChangedReason } {
    const result = { needsRefresh: false, reason: ViewTableRowsChangedReason.view };
    if (this.viewTypeIsEstimateItem) {
      if (changeType === ChangeType.Delete || changeType === ChangeType.Update) {
        const view = this.viewState.getViewInfo();
        let sortsAffected = false;
        let conditionsAffected = false;
        if (wbsTypesOpt && wbsTypesOpt.length) {
          wbsTypesOpt.forEach((wbsType) => {
            const fieldNamePrefix = EstimateItem.composeWbsItemFieldName(wbsType) + ".";
            if (view.conditions.any((condition) => condition.fieldName.startsWith(fieldNamePrefix)))
              conditionsAffected = true;
            else if (view.sorts.any((sort) => sort.fieldName.startsWith(fieldNamePrefix))) sortsAffected = true;
          });
        } else {
          const fieldNamePrefix = EstimateItem.nameof("wbsItemsByCode") + ".";
          if (view.conditions.any((condition) => condition.fieldName.startsWith(fieldNamePrefix)))
            conditionsAffected = true;
          else if (view.sorts.any(sort => sort.fieldName.startsWith(fieldNamePrefix)))
            sortsAffected = true;
        }

        if (conditionsAffected) {
          result.needsRefresh = true;
          result.reason = ViewTableRowsChangedReason.conditions;
          //this.viewState.refreshGrid(ViewTableRowsChangedReason.conditions);
        } else if (sortsAffected) {
          result.needsRefresh = true;
          result.reason = ViewTableRowsChangedReason.sorts;
          //this.viewState.refreshGrid(ViewTableRowsChangedReason.sorts);
        }
      }
    }

    return result;
  }

  // works with wbsHierarchyId or any of the member wbsTypeIds
  wbsTypeDeleted(wbsTypeId: string) {
    this.loadItemTotalsByWbsViews();

    if (this.estimate.info.alternateWbsTypeIds.indexOf(wbsTypeId) >= 0) {
      const oldValue = [...this.estimate.info.alternateWbsTypeIds];
      this.estimate.info.alternateWbsTypeIds.remove(wbsTypeId);
      this.updateEstimate({ fieldName: this.fieldNameForAlternateIds, oldValue: oldValue });
      this.reloadAlternateComponent();
      this.updateAlternateAndRefresh();
    } else {
      this.reloadAlternateComponent();
    }
  }

  alternateTypeIdsChanged(ids: string[]) {
    const oldValue = this.estimate.info.alternateWbsTypeIds;
    this.estimate.info.alternateWbsTypeIds = ids;
    this.updateEstimate({ fieldName: this.fieldNameForAlternateIds, oldValue: oldValue });
    this.updateAlternateAndRefresh();
  }

  private updateAlternateAndRefresh(wbsItemSingle?: WbsItem) {
    this.estimate.updateAlternateActivation(wbsItemSingle);
    this.estimateViewRecManager.calculateTotalsPage();

    if (this.viewTypeIsEstimateItem) {
      // in case there are items visible whose isActive state has changed
      this.viewState.invalidateGrid();

      const view = this.viewState.getViewInfo();
      if (!this.isTakeoffView(view))
        this.executeRefresh();
    }
  }

  onAlternateItemChecked(changed: { id: string; checked: boolean }[]) {
    const eda = this.estimateDataAccess;
    const updatedWbsItems: WbsItem[] = [];
    try {
      eda.batchUpdateBegin();
      changed.forEach((change) => {
        let wbsItem = this.estimate.wbsItems.getById(change.id);
        if (wbsItem) {
          let isLowest = wbsItem.wbsType.wbsHierarchy.wbsTypes.last() === wbsItem.wbsType;
          if (wbsItem.isUnassignedWbsItem) {
            wbsItem = wbsItem.wbsType.wbsHierarchy.wbsTypes.last().unassignedWbsItem;
            isLowest = true;
          }

          if (isLowest && wbsItem.isAlternateActive !== change.checked) {
            updatedWbsItems.push(wbsItem);
            const tcu = new TrackableChangeUpdate(
              wbsItem.id,
              wbsItem.id,
              wbsItem.typeId,
              WbsItem.nameof("isAlternateActive"),
              wbsItem.isAlternateActive,
              change.checked
            );
            wbsItem.isAlternateActive = change.checked;
            eda.updateItem(TypeId.WbsItem, wbsItem, tcu.baseChangeFieldName, tcu, ChangeMethod.CellEdit);
          }
        }
      });
    } finally {
      eda.batchUpdateEnd();
    }

    this.alternateActivationChanged(updatedWbsItems);
  }

  private alternateActivationChanged(updatedWbsItems: WbsItem[]) {
    let wbsItemSingle: WbsItem;
    // if we have only one we can test faster
    if (updatedWbsItems.length === 1) {
      wbsItemSingle = updatedWbsItems[0];
    }
    this.updateAlternateAndRefresh(wbsItemSingle);
  }

  updateEstimate(data: { fieldName: string; oldValue: any }) {
    if (data.fieldName === "name") {
      if (this.titleBarService.titleBarMode === TitleBarMode.Estimate)
        this.titleBarService.updateTitleBarItemName(this.estimate.id, this.estimate.name);    

      this.mepEst.name = this.estimate.name;

      // For 2D takeoff pages
      this.sendMessage('updateEstimate', {estimate: this.mepEst});
      
      this.sharedEstimateService.updateEstimateName(this.mepEst.id, this.mepEst.name);
      this.transition.updateEstimate();
    } else if (data.fieldName === this.fieldNameForAlternateIds) {
      const alternateIds = this.estimate.info.alternateWbsTypeIds ?? [];
      this.estimate.alternateWbsTypeCodes = [];
      alternateIds.forEach((id) => {
        let wbsType: WbsType;
        const wbsHierarchy = this.estimate.wbsHierarchies.getById(id);
        if (wbsHierarchy)
          wbsType = wbsHierarchy.wbsTypes.last();
        else
          wbsType = this.estimate.wbsTypes.getById(id);

        if (wbsType)
          this.estimate.alternateWbsTypeCodes.push(wbsType.code);
      });

      this.transition.updateEstimate();
    } else {
      this.viewState.viewTableRowsChanged(ViewTableRowsChangedReason.estimate);
      this.transition.updateEstimate();
    }

    this.estimatesFacade.updateEstimate(this.mepEst);

    // For CM UI RAD only
    // TODO: Delete when Est CM is ready
    const tcu = new TrackableChangeUpdate(
      this.mepEst.id,
      this.mepEst.id,
      Estimate.typeId,
      data.fieldName,
      data.oldValue,
      this.estimate.getFieldValue(data.fieldName)
    );
    tcu.changeMethod = ChangeMethod.CellEdit;
    const cm = this.changeHelper.toChangeModel(localStorage.getItem("userId"), localStorage.getItem("userName"), tcu);
    this.changeHelper.receiveChange(cm);
  }

  //callbacks from choose box
  isChoosable: IsChoosable = (
    item: object,
    fieldName: string
  ): { isChoosableColumn: boolean; canOpenChooser: boolean; isReadOnly: boolean } => {
    const obj = { isChoosableColumn: false, canOpenChooser: false, isReadOnly: false };

    if (item instanceof EstimateItem) {
      const wifn = item.getWbsItemAndFieldName(fieldName);
      if (wifn) {
        obj.isChoosableColumn = true;
        obj.canOpenChooser = wifn.wbsItem != undefined && !(item instanceof EstimateItemParentFooter);
        obj.isReadOnly = item.fieldChangeAllowed(fieldName, ChangeMethod.SelectFromList);
      } else if (EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("code")) || EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqCrewName"))) {
        const cit = item.getCostItemAndTypeFromFieldName(fieldName);
        
        if (cit.costType.costCategory == CostCategory.Labor || cit.costType.costCategory == CostCategory.Equipment) {
          obj.isChoosableColumn = true;
          obj.canOpenChooser = true;
          obj.isReadOnly = false;
        }
      }
    }

    /* Units are handled by unit-editor
    else if (fieldName.toLowerCase().endsWith("unit"))
        return true;*/

    return obj;
  };

  restoreTotalsPageItem(tpi: TotalsPageItem) {
    this.estimate.totalsPageItems.add(tpi);
    const fieldChangeEvent = {
      id: tpi.id,
      fieldName: FieldPath.nameof<TotalsPageItem>("isDeleted"),
      oldValue: true,
      newValue: false,
    };
    this.totalsPageItemFieldChanged(fieldChangeEvent);
  }

  totalsPageItemFieldChanged(event: {
    id: string;
    fieldName: string;
    oldValue: string | number | boolean | string[] | ConditionInfo[];
    newValue: string | number | boolean | string[] | ConditionInfo[];
  }) {
    const totalsPageItem = this.estimate.totalsPageItems.getById(event.id);
    if (totalsPageItem) {
      // this.estimateViewRecManager.fieldWasChanged(totalsPageItem, event.fieldName, event.newValue, ChangeMethod.RowUpdate);
      const trackableChangeUpdate = new TrackableChangeUpdate(
        event.id,
        event.id,
        TotalsPageItem.typeId,
        event.fieldName
      );
      trackableChangeUpdate.changeMethod = ChangeMethod.RowUpdate;
      trackableChangeUpdate.fromValues[event.fieldName] = event.oldValue;
      trackableChangeUpdate.toValues[event.fieldName] = event.newValue;
      trackableChangeUpdate.baseItemId = this.estimate.id;

      this.changeHelper.handleTotalsPageChange(event.fieldName, trackableChangeUpdate, totalsPageItem);

      this.estimateViewRecManager.fieldWasChangedTrackableChange(totalsPageItem, trackableChangeUpdate, {
        components: [
          { component: this, data: this.viewState.getViewInfo()?.id },
          //{ component: this.spreadsheet, data: undefined},
          { component: this.manageTotalsPageItemComponent, data: event.id },
        ],
      });
    }
  }

  totalsPageItemDeleted(totalsPageItem: TotalsPageItem) {
    const changeMethod = ChangeMethod.RowDelete;
    this.estimateDataAccess.deleteItem(TypeId.TotalsPageItem, totalsPageItem, changeMethod);
    const tcd = new TrackableChangeDeleteRecord(totalsPageItem, changeMethod);
    const uiContext = {
      components: [
        { component: this, data: this.viewState.getViewInfo()?.id },
        { component: this.manageTotalsPageItemComponent, data: totalsPageItem.id },
      ],
    };

    this.undoRedoStack.addChange(tcd, uiContext);
    this.trackableChangeHappened(tcd);

    if (!totalsPageItem.isSpacer)
      this.estimateViewRecManager.calculateTotalsPage();
  }

  totalsPageItemAdded(data: { item: TotalsPageItem; method: ChangeMethod }) {
    const totalsPageItem = data.item;
    totalsPageItem.estimate = this.estimate;
    totalsPageItem.estimateId = this.estimate.id;
    totalsPageItem.initFromEstimate();

    const changeMethod = data.method;
    this.estimateDataAccess.addItem(TypeId.TotalsPageItem, totalsPageItem, changeMethod);

    const tca = new TrackableChangeAddRecord(totalsPageItem, changeMethod);
    this.undoRedoStack.addChange(tca, {
      components: [
        { component: this, data: this.viewState.getViewInfo()?.id },
        { component: this.manageTotalsPageItemComponent, data: totalsPageItem.id },
      ],
    });
    
    this.trackableChangeHappened(tca);

    if (!totalsPageItem.isSpacer)
      this.estimateViewRecManager.calculateTotalsPage();
  }

  setTakeoffCalculatorEstimateItem(estimateItem: EstimateItem) {
    if (estimateItem && (estimateItem.isAssemblyHeader || estimateItem.isNormalItem)) {
      this.estimateItemFacade.selectEstimateItem(estimateItem);
      localStorage.setItem("emptyItemSelected", "false");
      this.emptyRowSelected = false;
    }
    else if(!this.emptyRowSelected && this.estimate){
      this.sendMessage('emptyItemSelected', this.estimate);
      localStorage.setItem("emptyItemSelected", "true");
      localStorage.setItem("estimate", JSON.stringify(this.estimate));
      this.emptyRowSelected = true;
    }
    this.takeoffCalculatorEstimateItem = estimateItem;
  }


  public estimateItemsDeleted(estimateItems: EstimateItem[]) {
    const changes: {takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]}[] = [];
    estimateItems.forEach(estimateItem => {
      const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);

      if (annotationsBefore.length) {
        const otherWithSameTakeoffId = this.estimate.estimateItems.firstOrDefault(ei => ei.takeoffId === estimateItem.takeoffId && ei.id !== estimateItem.id);
        if ( ! otherWithSameTakeoffId)
          changes.push({ takeoffId: estimateItem.takeoffId, annotationsBefore: annotationsBefore, annotationsAfter: []})
      }
    });

    if (changes.length) {

      // send to graphical takeoff window so it can update
      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.AnnotationsChanged, changes);      

      // report changes directly in case graphical takeoff window is not open
      GraphicalTakeoffUtils.annotationsChanged(this.stateService, changes);
    }
  }
 
  // tell the takeoff calcultor service about these changes
  public annotationsChanged(takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]) {
    if (annotationsBefore.length !== 0 || annotationsAfter.length !== 0) {
      const changes = [new AnnotationsChange(takeoffId, annotationsBefore, annotationsAfter)];
    
      // send to graphical takeoff window so it can update
      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.AnnotationsChanged, changes);

      // report changes directly in case graphical takeoff window is not open
      GraphicalTakeoffUtils.annotationsChanged(this.stateService, changes);
    }
  }

  public getLinkedAnnotationsFromPasses(estimateItem: EstimateItem): string[] {
    const passes = PassTable.loadPassesByNumber(estimateItem.passesByNumber);
    const annotations: { [annotation: string]: boolean } = {};
    passes.forEach(pass => { 
      pass.values.forEach(pv => {
        if (pv.annotationId) {
          annotations[pv.annotationId] = true;
        }
      });
    });

    return Object.keys(annotations);
  }

  onReviewPass(pass: Pass) {
    if (pass && pass.type !== PassType.New) {
      //const key = "passes.passNumberTitle" + FieldUtils.toCapitalized(pass.type);
      //const prefix = this.translation.translate(key).replace("[[value]]", pass.passNumber.toString());
      const key = "passes.passReviewPrefix";      
      const prefix = this.translation.translate(key);
      this.sidePanelTitlePrefixes[PtbItemNames.takeoffCalculator] = prefix;
    } else if (this.sidePanelTitlePrefixes[PtbItemNames.takeoffCalculator])
      delete(this.sidePanelTitlePrefixes[PtbItemNames.takeoffCalculator]);

    if (this.selectedPanelToolbarName === PtbItemNames.takeoffCalculator) {
      const prefix = "estimates.estimate.panelToolbar." + PtbItemNames.takeoffCalculator;
      this.sidePanelTitle = this.translation.translate(prefix + ".panelTitle");
      if (this.sidePanelTitlePrefixes[this.selectedPanelToolbarName])
        this.sidePanelTitle = this.sidePanelTitlePrefixes[this.selectedPanelToolbarName] + " - " + this.sidePanelTitle;            
    }
  }

  public replaceItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    variableValues: VariableValue[],
    passRemark: string,
    passNumberReplaced: number
  ) {
    const passKey = Pass.composePassNumberFieldName(passNumberReplaced);
    const replacedPass = estimateItem.passesByNumber[passKey];

    if (replacedPass) {
      const fieldName = EstimateItem.nameof("takeoffQuantity");
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";
      const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);
      const oldValue = takeoffQuantity;
      const passValues: PassValue[] = [];
      const passResult = new PassValue(
        "",
        resultUnit,
        resultValue
      );

      if (variableValues) {
        variableValues.forEach((value) => {
          const passValue = new PassValue(value.name, value.unit, value.value, value.valueName, value.drawingId, value.annotationId);
          passValues.push(passValue);
        });
      }

      let passTable = new PassTable(estimateItem.passesByNumber);

      const newPass = passTable.replacePass(passNumberReplaced, replacedPass.type, passRemark, passValues, passResult);

      const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));

      if (newValue === undefined) {
        this.showSnackbar(this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
      } else {
        estimateItem.takeoffQuantity = newValue;
        estimateItem.passesByNumber = passTable.passesByNumber;

        const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);

        // special case when the takeoff qty did not chamge (maybe other fields did change)
        if (oldValue == estimateItem.takeoffQuantity) {
          FieldPath.setValueFromPropertyPath(trackableChangeUpdate.fromValues, fieldName, oldValue);
          FieldPath.setValueFromPropertyPath(trackableChangeUpdate.toValues, fieldName, estimateItem.takeoffQuantity);
        }

        trackableChangeUpdate.changeMethod = ChangeMethod.ReplacePass;

        trackableChangeUpdate.fromValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: replacedPass };
        trackableChangeUpdate.toValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: newPass };

        const annotationsAfter = this.getLinkedAnnotationsFromPasses(estimateItem);
        if (! estimateItem.takeoffId) {
          if (annotationsAfter.length) {
            estimateItem.takeoffId = FieldUtils.createGuidString();
            trackableChangeUpdate.fromValues[EstimateItem.nameof("takeoffId")] = "";
            trackableChangeUpdate.toValues[EstimateItem.nameof("takeoffId")] = estimateItem.takeoffId;
          }
        }

        this.viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, this.uiContext);

        this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);
      }
    }
  }

  public removeItemTakeoffQty(
    estimateItem: EstimateItem,
    passNumberToRemove: number
  ) {
    const passKey = Pass.composePassNumberFieldName(passNumberToRemove);
    const removedPass = estimateItem.passesByNumber[passKey];

    if (removedPass) {
      const fieldName = EstimateItem.nameof("takeoffQuantity");
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";
      const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);
      const oldValue = takeoffQuantity;
      
      let passTable = new PassTable(estimateItem.passesByNumber);

      passTable.removePass(passNumberToRemove);

      let newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));
      if (newValue === undefined) {
          this.showSnackbar(this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
      } else {      
          estimateItem.takeoffQuantity = newValue;      
          estimateItem.passesByNumber = passTable.passesByNumber;

          const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
          trackableChangeUpdate.changeMethod = ChangeMethod.RemovePass;

          trackableChangeUpdate.fromValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: removedPass };
          
          this.viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, this.uiContext);

          const annotationsAfter = this.getLinkedAnnotationsFromPasses(estimateItem);
          this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);    
      }  
    }
  }

  onRemovePass(results: TakeoffCalculatorResult) {
      const changeMethod = ChangeMethod.RemovePass;
      const estimateItem = this.takeoffCalculatorEstimateItem;
      if (!estimateItem) {
        return;
      }
  
      if (!results) {
        return;
      }
  
      try {
        this.estimateDataAccess.batchUpdateBegin();
        this.undoRedoStack.startBlock(
          this.uiContext,
          ChangeType.Update,
          changeMethod
        );
  
        this.updateItemTakeoffQty(estimateItem, 0, "", results.values, results.passRemark, results.passNumber, changeMethod);
  
        if (estimateItem.isAssemblyHeader) {
          const memberResults = results.results.slice(1);
          const numberOfResults = Math.min(estimateItem.childItems.length, memberResults.length);
          for (let index = 0; index < numberOfResults; ++index) {
            this.updateItemTakeoffQty(estimateItem.childItems[index], 0, "", results.values, results.passRemark, results.passNumber, changeMethod);
          }
        }
      } catch (error) {
        TwineException.logException(error);
      } finally {
        this.undoRedoStack.endBlock();
        this.estimateDataAccess.batchUpdateEnd(() => {});
        
        this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.PassesChanged, new PassesChange(estimateItem.id, estimateItem.passesByNumber));              
        //this.sendMessage("estimateItemSelected", estimateItem.toDto());
      }
    }


  onReplacePass(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.ReplacePass);
  }

/*
  onAdd(result: number) {
    this.takeoffCalculatorService.clear(this.takeoffQuantityResultKey);
    let value = JSON.stringify({ resultValue: result, subtract: false });
    this.takeoffCalculatorService.store(this.takeoffQuantityResultKey, { value });
  }

  onSubtract(result: number) {
    this.takeoffCalculatorService.clear(this.takeoffQuantityResultKey);
    let value = JSON.stringify({ resultValue: result, subtract: true });
    this.takeoffCalculatorService.store(this.takeoffQuantityResultKey, { value });
  }
*/

  onAdd(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.AddQuantity);
  }

  onSubtract(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.SubtractQuantity);
  }

  onUpdatePass(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.UpdateQuantity);
  }

  /*
  onAddOrSubtract(resultValue: number, subtract: boolean) {
  */

  applyTakeoffCalculatorResult(results: TakeoffCalculatorResult, changeMethod: ChangeMethod) {
    const estimateItem = this.takeoffCalculatorEstimateItem;
    if (!estimateItem) {
      return;
    }

    if (!results || !results.results || results.results.length < 1) {
      return;
    }

    const result: FormulaResult = results.results[0];

    try {
      this.estimateDataAccess.batchUpdateBegin();
      this.undoRedoStack.startBlock(
        this.uiContext,
        ChangeType.Update,
        changeMethod
      );

      let value = result.value;
      let unit = result.unit;

      this.updateItemTakeoffQty(estimateItem, value, unit, results.values, results.passRemark, results.passNumber, changeMethod);

      if (estimateItem.isAssemblyHeader) {
        const memberResults = results.results.slice(1);
        const numberOfResults = Math.min(estimateItem.childItems.length, memberResults.length);
        for (let index = 0; index < numberOfResults; ++index) {
          value = memberResults[index].value;
          unit = memberResults[index].unit;
          this.updateItemTakeoffQty(estimateItem.childItems[index], value, unit, results.values, results.passRemark, results.passNumber, changeMethod);
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      this.undoRedoStack.endBlock();
      this.estimateDataAccess.batchUpdateEnd(() => {});

      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.PassesChanged, new PassesChange(estimateItem.id, estimateItem.passesByNumber));              
      //this.sendMessage('estimateItemSelected', estimateItem.toDto());
    }
  }

  updateItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    variableValues: VariableValue[],
    passRemark: string,
    passNumberReplaced: number,
    changeMethod: ChangeMethod
  ) {
    if (changeMethod === ChangeMethod.ReplacePass) {
      this.replaceItemTakeoffQty(estimateItem, resultValue, resultUnit, variableValues, passRemark, passNumberReplaced);
    } else if (changeMethod === ChangeMethod.RemovePass) {
      this.removeItemTakeoffQty(estimateItem, passNumberReplaced);
    } else if (resultValue && (changeMethod === ChangeMethod.AddQuantity || changeMethod === ChangeMethod.SubtractQuantity || changeMethod === ChangeMethod.UpdateQuantity)) {
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";
      const convertedValue = this.unitRepository.doUnitConversion(resultValue, resultUnit, takeoffUnit);
      let passType = PassType.Add;
      
      if (changeMethod === ChangeMethod.SubtractQuantity)
        passType = PassType.Subtract;
      else if (changeMethod === ChangeMethod.UpdateQuantity)
        passType = PassType.Update;

      //on clicking ADD/Sub on assembly header level, a member can have conversion error, so skip add/sub opertaion for the member
      if (convertedValue) {
        const fieldName = EstimateItem.nameof("takeoffQuantity");
        const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);
        const oldValue = takeoffQuantity;

        const passValues: PassValue[] = [];
        const passResult = new PassValue(
          "",
          resultUnit,
          resultValue
        );

        if (variableValues) {
          variableValues.forEach((value) => {
            passValues.push(new PassValue(value.name, value.unit, value.value, value.valueName, value.drawingId, value.annotationId));
          });
        }
        
        let passTable = new PassTable(estimateItem.passesByNumber);

        const pass = passTable.addPass(passType, passRemark, passValues, passResult);
        
        const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));
        if (newValue === undefined) {
          this.showSnackbar(this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
        } else {        
          estimateItem.takeoffQuantity = newValue;
          estimateItem.passesByNumber = passTable.passesByNumber;

          const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
          trackableChangeUpdate.changeMethod = changeMethod;

          const passKey = Pass.composePassNumberFieldName(pass.passNumber);
          trackableChangeUpdate.toValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: pass };
          
          const annotationsAfter = this.getLinkedAnnotationsFromPasses(estimateItem);
          if (! estimateItem.takeoffId) {
            if (annotationsAfter.length) {
              estimateItem.takeoffId = FieldUtils.createGuidString();
              trackableChangeUpdate.fromValues[EstimateItem.nameof("takeoffId")] = "";
              trackableChangeUpdate.toValues[EstimateItem.nameof("takeoffId")] = estimateItem.takeoffId;
            }
          }
    
          this.viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, this.uiContext);

          this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);
        }
      }
    }
  }

  processTakeoffCalculatorServiceChanges(key: string, value: any) {
    if (value) {
      if (key === TakeoffCalculatorMessageKey.Add || 
          key === TakeoffCalculatorMessageKey.Subtract ||
          key === TakeoffCalculatorMessageKey.UpdatePass ||
          key === TakeoffCalculatorMessageKey.ReplacePass || 
          key === TakeoffCalculatorMessageKey.RemovePass) {
        
        let result: TakeoffCalculatorResult;
        if (typeof value === "string")
            result = JSON.parse(value) as TakeoffCalculatorResult;
        else
            result = value;

        if (key === TakeoffCalculatorMessageKey.Add)
            this.onAdd(result);  
        else if (key === TakeoffCalculatorMessageKey.Subtract)
            this.onSubtract(result);  
        else if (key === TakeoffCalculatorMessageKey.UpdatePass)
            this.onUpdatePass(result);         
        else if (key === TakeoffCalculatorMessageKey.ReplacePass)
            this.onReplacePass(result);  
        else if (key === TakeoffCalculatorMessageKey.RemovePass)              
            this.onRemovePass(result);  
      } 
    }
  }

  setEstimateItemFieldInfoDisplayCategories() {
    if (this.transition) {
      this.estimateItemFieldInfoDisplayCategories = [...this.transition.loadFieldDisplayCategories(TypeId.EstimateItem)];
    }
  }

  //public refreshSpreadsheetNextTime = false;
  setManageTotalsPagePanelVisibilty(visible: boolean) {
    this.setEstimateItemFieldInfoDisplayCategories();
    this.panelToolbarHelper.deselectSelected();

    this.showManageTotalsPage = visible;
    //this.showEstimateMainPanel = ! visible;
    if (!this.showManageTotalsPage) {
      // this.estimateTotalsService.getEstimateTotalsByEstimateId(this.estimate.id).subscribe(data=>{
      //   data.forEach(item=>
      //     this.estimate.totalsPageItems.add(TotalsPageItem.fromDto(item))
      //    );
      // });
      //this.refreshSpreadsheetNextTime = true;
      setTimeout(() => {
        this.viewState.refreshGrid(ViewTableRowsChangedReason.refresh);
        if (!visible) {
          this.changeHistorySelectionChanged();
        }
      }, 250);
    }
  }

  //method should be 'k' for keyboard, or 'm' for mouse
  openChooseBox(rowIndex: number, columnIndex: number /*, event*/, method: string) {
    /*
    if (this.flexGrid.selection.col != this.flexGrid.selection.col2 ||
        this.flexGrid.selection.row != this.flexGrid.selection.row2) {
      return;
    }

    let row = this.flexGrid.selection.row;

    if (ViewRow.isDummyRow(this.flexGrid.rows[row]))
       return;


    let col = this.flexGrid.selection.col;
    let column = this.gridColumns[col];
    let fieldName = column.fieldName;
    let item = this.flexGrid.rows[row].dataItem;
    //let value = this.valueAtPath(item, fieldName);
    */
    const columns = this.viewState.getColumns();
    if (columnIndex >= columns.length)
      return;

    const column = columns[columnIndex];
    const fieldName = column.fieldName;

    const row = this.viewState.getRowAtIndex(rowIndex);
    if (ViewRow.isEmptyBottomRow(row))
      return;

    const item = row.dataItem;
    const value = this.viewState.getFieldValue(item, fieldName);

    /*Units are handled by unit-editor
    if (fieldName.toLowerCase().endsWith("unit") && method === 'm')
      return;*/

    //if callback functions are provided and the column is choosable
    if (this.isChoosable && this.wbsChooser.getChooseBoxData && this.isChoosable(item, fieldName).canOpenChooser) {
      //event.preventDefault();
      //event.stopPropagation();

      //get data to display in the choose box from the spreadsheet owner
      const chooseBoxData = this.wbsChooser.getChooseBoxData(item, fieldName, value);

      //initialize the choose box
      if (this.chooseBox && this.chooseBox.initialize)
        this.chooseBox.initialize(chooseBoxData, true);

      this.chooseModal.show();
    }
  }

  chooserClose(confirmClicked: boolean = false) {
    this.chooseModal.hide();
    this.viewState.setFocusOnGrid();
    if (
      confirmClicked &&
      this.wbsChooser.wbsTypeChoosing &&
      this.alternateUsesWbsType(this.wbsChooser.wbsTypeChoosing.id)
    ) {
      this.updateAlternateAndRefresh();
    }
  }

  //Item Explorer
  openItemExplorer(rowIndexUnused?: number) {
    const modalAdapter = this.modalAdapters.firstOrDefault(ma => ma.id == "estimateItemExplorer");

    if (modalAdapter) {
      let canExecute = this.commandRouter.query(EstimateItemCommandNames.EstimateItemExplorer);
      if (canExecute) {
        this.commandRouter.execute(EstimateItemCommandNames.EstimateItemExplorer);
      }
    }
  }

  hideItemExplorer(estimateItem: EstimateItem) {
    const modalAdapter = this.modalAdapters.firstOrDefault(mw => mw.id == "estimateItemExplorer");
    if (modalAdapter) {
      if (estimateItem)
        modalAdapter.confirmClicked(estimateItem);
      else
        modalAdapter.cancelClicked();
    }
  }

  hideRepriceDialog(event: { repriceDetails: RepriceDetails }) {
    const modalAdapter = this.modalAdapters.firstOrDefault(mw => mw.id == "repriceModal");
    if (modalAdapter) {
      if (event) {
        this.estimateIsLoading = true;
        modalAdapter.confirmClicked(event);
        setTimeout(() => {
          this.estimateIsLoading = false;
        }, 1);
      } else {
        modalAdapter.cancelClicked();
        this.repriceItemDisplayCategories = [...this.repriceItemDisplayCategories];
      }
    }
  }

  hideSelectDialog() {
    const modalAdapter = this.modalAdapters.firstOrDefault(mw => mw.id == "selectModal");
    if (modalAdapter) {
      modalAdapter.hide();
      modalAdapter.cancelClicked();
    }
  }

  get editEstimateDialogStyle(): { [key: string]: string } {
    return { width: "1277px", left: "calc(50% - 649px)", height: "760px", top: "calc(50% - 380px)" }; //576
  }

  get chooseCrewDialogStyle(): { [key: string]: string } {
    return { width: '800px', left: 'calc(50% - 400px)', height: '500px', top: 'calc(50% - 250px)' };
  }

  get repriceModalStyle(): { [key: string]: string } {
    const style = { width: "600px", left: "calc(50% - 300px)" };
    return style;
  }

  get chooseModalStyle(): { [key: string]: string } {
    //let style = { width: "500px", left: "calc(50% - 250px)", height: "50%" };
    const style = { width: "500px", left: "calc(50% - 250px)", height: "auto" };

    // if(this.flexGrid && this.flexGrid.hostElement){
    //   let element = this.flexGrid.hostElement;
    //   style['height'] = Math.round(element.clientHeight) + 'px';
    //   style['top'] = Math.round(element.getBoundingClientRect().top) + 'px';
    // }

    return style;
  }

  spreadSheetSelectionChanged() {
    setTimeout(() => {
      this.queryDelete(true);
      this.queryClipboardCut(true);
      this.queryClipboardCopy(true);
      this.queryClipboardPaste(true);
      this.queryReprice(true);
    }, 1);
  }

  spreadSheetClipboardChanged() {
    setTimeout(() => {
      //this.spreadsheet.updateMenuForSelection();
      this.queryClipboardPaste(true);
    }, 1);
  }

  hideChooseCrew() {
    this.chooseCrewDialog.hide();
  }

  assignChosenCrew(event: ChooseCrewResult) {
    const cellIndexes = this.viewState.getSelectedCellIndexes();
    const selectedCellIndex = cellIndexes[0];
    const row = this.viewState.getRowAtIndex(selectedCellIndex.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(selectedCellIndex.colIndex);
    const estItem = row.dataItem as EstimateItem;
    const cit = estItem.getCostItemAndTypeFromFieldName(columnInfo.fieldName);

    // snapshot of estItem before changes
    const estItemBefore = estItem.clone(undefined, true);

    if (!cit.costItem) {
      cit.costItem = estItem.createCostItem(cit.costType);
    }

    // update the crew and rate and recalc
    if (event.crewCode) {
      cit.costItem.code = event.crewCode;

      // update the labor rate and recalc
      const rateFieldName = EstimateItem.composeCostItemFieldName(cit.costItem, FieldPath.nameof<CostItem>("rate"));
      const oldValue = cit.costItem.rate;
      const newValue = event.rate;
      cit.costItem.rate = newValue;
      estItem.recalcOnFieldChange(rateFieldName, oldValue, newValue);
    } else {
      //blank out the crew code, but leave the existing rate
      cit.costItem.code = "";
    }

    cit.costItem.labEqDatabaseId = event.databaseId;
    cit.costItem.labEqRateTableName = event.rateTableName;
    cit.costItem.labEqRateTableColumnName = event.rateTableColumnName;

    // create history and save changes
    const calculateTotalsPage = this.estimateItemCommandExecuter.processChangedEstimateItem(
      estItem,
      estItemBefore,
      ChangeMethod.Edit
    );

    if (calculateTotalsPage) {
      this.estimateViewRecManager.calculateTotalsPage();
    }

    this.chooseCrewDialog.hide();
  }

  gridCellClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) { }

  gridCellDblClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) {
    const row = this.viewState.getRowAtIndex(event.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(event.columnIndex);
    const estItem = row.dataItem as EstimateItem;
    
    if (row && columnInfo && estItem) {
      const isCostCodeField = EstimateItem.isCostItemFieldName(columnInfo.fieldName, FieldPath.nameof<CostItem>("code"));
      const isCostCodeByNameField = EstimateItem.isCostItemFieldName(columnInfo.fieldName, FieldPath.nameof<CostItem>("labEqCrewName"));

      if ( ! (isCostCodeField || isCostCodeByNameField)) {
        if (this.isChoosable && this.isChoosable(row.dataItem, columnInfo.fieldName).canOpenChooser) {
          this.openChooseBox(event.rowIndex, event.columnIndex, 'm'); // currently this is only for assigning a wbs to an estimate item
        }
      } else {
        const cit = estItem.getCostItemAndTypeFromFieldName(columnInfo.fieldName);
        const isLaborCrewField = cit && cit.costType.costCategory === CostCategory.Labor;

        if (isLaborCrewField) {
          if (this.chooseCrewComponent && this.chooseCrewComponent.select) {
            this.chooseCrewComponent.select(cit.costItem?.code, cit.costItem?.labEqDatabaseId, cit.costItem?.labEqRateTableName, cit.costItem?.labEqRateTableColumnName);
          }
          this.chooseCrewDialog.show();
        }
      }
    }
  }

  gridRowHeaderDblClicked(event: { event: MouseEvent; rowIndex: number }) {
    if (this.viewTypeIsEstimateItem) {
      this.openItemExplorer(event.rowIndex);
    }
    // Due to MEPTW-3229 commented this
    //else this.setManageTotalsPagePanelVisibilty(true);
  }

  gridRowHeaderClicked(event: boolean) {
    // if (event) {
    //   this.isClipboardDeleteDisabled = false;
    // } else {
    //   this.isClipboardDeleteDisabled = true;
    // }
  }

  gridClipboardChanged() {
    this.spreadSheetClipboardChanged();
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    if (event.key.length === 1) {
      const keyCharacter = event.key.toUpperCase();
      switch (keyCharacter) {
        case "C":
          event.preventDefault();
          this.executeClipboardCopy();
          break;

        case "V":
          event.preventDefault();
          this.executeClipboardPaste();
          break;

        case "X":
          event.preventDefault();
          this.executeClipboardCut();
          break;

        case "D":
          event.preventDefault();
          this.executeFilldown();
          break;

        case "Z":
          event.preventDefault();
          this.executeUndo();
          break;

        case "Y":
          event.preventDefault();
          this.executeRedo();
          break;

        case "F":
          event.preventDefault();
          this.executeCommand(FindCommandNames.ToggleFind);
          break;
      }
    } else {
      switch (event.key) {
        case KeyboardEventKey.Delete:
          this.executeDelete();
          break;
        case KeyboardEventKey.F3:
          event.preventDefault();
          if (event.shiftKey) {
            this.executeCommand(FindCommandNames.FindPrevious);
          } else {
            this.executeCommand(FindCommandNames.FindNext);
          }
          break;
        case KeyboardEventKey.F2:
          const selection = this.viewState.getSelection();
          if (selection.isSingleCell)
            this.openChooseBox(selection.range.row1, selection.range.column1, "k");
          break;
      }
    }
  }

  queryRefresh(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Refresh, reloadFromCommandState);
  }

  executeRefresh() {
    //let tp = new TestPlace();
    //tp.testMe(this.spreadsheet);
    //TestPlace.testMe();
    let executed = false;
    if (this.queryRefresh()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Refresh);
    }

    return executed;
  }

  executeCommand(cmdName: string) {
    this.commandRouter.execute(cmdName);
  }

  // This is a generic querier that also handles toolbar tooltip updates if refreshToolTip is not false
  // More refactoring must be done before this can be rolled out
  queryCommand(cmdName: string, reloadFromCommandState = false): boolean {
    const commandState = reloadFromCommandState ? new CommandState() : undefined;
    const canDo = this.commandRouter.query(cmdName, commandState);

    if (commandState) {
      commandState.isDisabled = !canDo; // should not actually bneed this, but in case someone is sloppy in a query handler
      this.toolbarHelper.updateFromCommandState(cmdName, commandState);
    }

    return canDo;
  }

  queryClipboardCopy(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCopy, reloadFromCommandState);
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.ClipboardCopy);
  }

  executeClipboardCopy() {
    let executed = false;
    const clipBoardText = this.clipboard.clipboardAsText;
    //this.referredItemsForCut.clear();
    if (this.queryClipboardCopy()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.ClipboardCopy);
    } else {
      //Cost type/NetCost/Grand total rows cannot be copied, but using ctrl + V if user copies the row,
      //the browser clipboard data is getting overwritten with a blank space. A work around to fix that.
      this.clipboard.clipboardAsText = clipBoardText;
      this.clipboard.endClipboardChange();
    }

    this.spreadSheetSelectionChanged();
    this.spreadSheetClipboardChanged();
    return executed;
  }

  executeUndo() {
    let executed = false;
    if (this.queryUndo())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Undo);

    this.gridSelectionChanged();

    return executed;
  }

  queryUndo(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Undo, reloadFromCommandState);
  }

  executeRedo() {
    let executed = false;
    if (this.queryRedo())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Redo);

    this.gridSelectionChanged();

    return executed;
  }

  queryRedo(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Redo, reloadFromCommandState);
  }

  queryReprice(reloadFromCommandState = false): boolean {
    return this.queryCommand(EstimateItemCommandNames.RepriceEstimateItem, reloadFromCommandState);
  }

  executeReprice() {
    // const selectetdRows = this.viewState.getSelectedRows();
    //       for (let ix = 0; ix < selectetdRows.length; ix++) {
    //         let rowData = selectetdRows[ix].dataItem as EstimateItem;
    //         this.estimateItemsForRepricing.push(rowData);
    //         this.estimateItemBeingRepriced.push(rowData.clone(undefined, true));
    //       }
    // this.repriceDialog.show()

    return this.commandRouter.execute(EstimateItemCommandNames.RepriceEstimateItem);
  }

  queryClipboardPaste(reloadFromCommandState = false): boolean {
    //this.clipboard.readFromWebClipboardAPI();
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.ClipboardPaste);
    return this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardPaste, reloadFromCommandState);
  }

  executeClipboardPaste() {
    let executed = false;
    if (this.queryClipboardPaste())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.ClipboardPaste);

    this.spreadSheetSelectionChanged();

    return executed;
  }

  queryClipboardCut(reloadFromCommandState = false): boolean {
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.ClipboardCut);
    return this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCut, reloadFromCommandState);
  }

  executeClipboardCut() {
    let executed = false;

    if (this.queryClipboardCut()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.ClipboardCut);
    }

    this.spreadSheetSelectionChanged();
    this.spreadSheetClipboardChanged();

    return executed;
  }

  queryFilldown(reloadFromCommandState = false): boolean {
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.Filldown);
    return this.queryCommand(SpreadsheetRowCellCommandNames.Filldown, reloadFromCommandState);
  }

  executeFilldown() {
    let executed = false;

    if (this.queryFilldown())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Filldown);

    this.spreadSheetSelectionChanged();

    return executed;
  }

  queryDelete(reloadFromCommandState = false): boolean {
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.Delete);
    return this.queryCommand(SpreadsheetRowCellCommandNames.Delete, reloadFromCommandState);
  }

  executeDelete() {
    let executed = false;
    //To make sure delete key is not working when delete icon is in disabled state
    //if (this.isClipboardDeleteEnabled) {
    if (this.queryDelete()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Delete);
    }
    //}

    this.spreadSheetSelectionChanged();
    return executed;
  }

  findTextOnKeyDown(event: KeyboardEvent) {
    const key = event.key;
    const shift = event.shiftKey;

    switch (key) {
      case KeyboardEventKey.F3:
      case KeyboardEventKey.Enter:
        if (shift) {
          this.executeCommand(FindCommandNames.FindPrevious);
        } else {
          this.executeCommand(FindCommandNames.FindNext);
        }
        event.stopPropagation();
        event.preventDefault();
        break;
    }
  }

  //findTextInputCompleted() {
  //this.executeCommand(FindCommandNames.FindNext);
  //}

  findTextInputEscaped() {
    //this.executeCommand(FindCommandNames.Find);
    this.findState.findIsExpanded = false;
    this.setFocusOnItem();
  }

  navigateToDrawingsPage() {
    this.onOpeningCanvasTab();

    let tabPresentForCurrentEstimate = this.knownWindowsList.filter((tab) => tab.name === this.estimate.id);

    if (this.knownWindowsList.length === 0 || tabPresentForCurrentEstimate.length === 0) {
      localStorage.setItem("estimateId",this.estimate.id);
      localStorage.setItem(this.estimate.id+"-parentTabId", this.multiWindowService.id);
      const url = this.router.serializeUrl(this.router.createUrlTree(['/drawings'], { queryParams: { estimateId: this.estimate.id } }));
      window.open(url, "_blank");
    }
  }

  get selectModalStyle(): { [key: string]: string } {
    return { width: "600px", left: "calc(50% - 305px)", minheight: "484px", height: "auto", top: "calc(50% - 245px)" };
  }

  selectPopupApplyClicked(event: selectionInfo) {
    const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "selectModal");
    if (modalAdapter) {
      modalAdapter.confirmClicked(event);
    }
  }
/*
  onLinkingAnnotationToVariable(value: any) {
    let oldValue: string;
    let oldCanvasLink: CanvasLink;
    let newCanvasLink: CanvasLink;
    const estimateItem: EstimateItem = this.viewState.getActiveViewRec() as EstimateItem;
    const changedValue = JSON.parse(value.value);
    const newChange: TakeoffVariable = changedValue.variable;

    if (estimateItem) {
      if (Object.keys(estimateItem.canvasLinks).length >= 1) {
        Object.keys(estimateItem.canvasLinks).forEach((key) => {
          if (newChange.variable.name == key) {
            oldCanvasLink = new CanvasLink();
            oldCanvasLink = estimateItem.canvasLinks[key];
          }
        });
      }

      if (!oldCanvasLink) {
        oldValue = null;
      } else {
        oldValue = JSON.stringify({ [oldCanvasLink.variableName]: oldCanvasLink });
      }

      newCanvasLink = new CanvasLink();
      newCanvasLink.annotationId = newChange.annotationId;
      newCanvasLink.drawingId = newChange.drawingId;
      newCanvasLink.variableId = newChange.variable.id;
      newCanvasLink.variableName = newChange.variable.name;

      if (newCanvasLink.annotationId === null) {
        //TODO: Redux
        this.estimateItemsService.canUnlinkAnnotation(this.estimate.id, oldCanvasLink.annotationId).subscribe((canUnlink: boolean) => {
          if (canUnlink) {
            this.stateService.unlinkTakeoffs([{ takeoffId: estimateItem.takeoffId, groupId: oldCanvasLink.annotationId }]);
          }

          this.updateSelectedItem(newCanvasLink, estimateItem, oldValue);
        });
      } else {
        this.updateSelectedItem(newCanvasLink, estimateItem, oldValue);
      }

      if (estimateItem.takeoffId !== changedValue.takeoffId) {
        let trackableChangeUpdate = new TrackableChangeUpdate(
          estimateItem.id,
          estimateItem.id,
          EstimateItem.typeId,
          EstimateItem.nameof('takeoffId'),
          estimateItem.takeoffId,
          changedValue.takeoffId
        );

        trackableChangeUpdate.changeMethod = ChangeMethod.TakeoffId;

        this.estimateViewRecManager.fieldWasChangedTrackableChange(estimateItem, trackableChangeUpdate, undefined);

        estimateItem.setFieldValue(EstimateItem.nameof('takeoffId'), changedValue.takeoffId);
      }

    }
  }

  private updateSelectedItem(newCanvasLink: CanvasLink, estimateItem: EstimateItem, oldValue: string) {
    this.updateCanvasLinks(newCanvasLink, estimateItem, oldValue);

    this.estimateItemFacade.selectEstimateItem(estimateItem);

    this.sendMessage('estimateItemSelected', estimateItem.toDto());
  }

  private updateCanvasLinks(newCanvasLink: CanvasLink, estimateItem: EstimateItem, oldValue: string, isLinkedAnnotationDeleted: boolean = false) {
    let newValue = JSON.stringify({ [newCanvasLink.variableName]: newCanvasLink });

    let trackableChangeUpdate = new TrackableChangeUpdate(
      estimateItem.id,
      estimateItem.id,
      EstimateItem.typeId,
      EstimateItem.nameof('canvasLinks'),
      oldValue,
      newValue
    );
    trackableChangeUpdate.changeMethod = ChangeMethod.CanvasLink;

    if (trackableChangeUpdate.fromValues.canvasLinks == null) {
      trackableChangeUpdate.fromValues = {};
    }

    // if (isLinkedAnnotationDeleted) {
    //   this.variablesLinks = {...this.variablesLinks, ...{ [newCanvasLink.variableName]: newCanvasLink }};
    // } else {
    //   this.variablesLinks = { [newCanvasLink.variableName]: newCanvasLink };
    // }

    const value = { ...estimateItem.canvasLinks, [newCanvasLink.variableName]: newCanvasLink };
    estimateItem.setFieldValue(EstimateItem.nameof('canvasLinks'), value);

    this.estimateViewRecManager.fieldWasChangedTrackableChange(estimateItem, trackableChangeUpdate, undefined);
  }
*/
  sendMessage(event: string, data?: any){
    this.knownWindowsList.forEach( tab =>{
      this.multiWindowService.sendMessage(tab.id , event, data);
    });
  }

  getCopyOfViewName(name: string): string {
    return FieldUtils.getCopyOfName(name, this.views.map(v => v.name), ViewInfo.constraints.name.maxLength,
      this.translation.translate("copyOf"), this.translation.translate("copyCountOf"));
  }

  estimateHasChildWindow(estimateId: string): boolean {
    let childWindow = this.multiWindowService.getKnownWindows().find((window) => window.name === estimateId);
    return !!childWindow;
  }

  onOpeningCanvasTab() {
    if (!this.estimateHasChildWindow(this.estimate.id)) {
      this.estimatesFacade.openingCanvasTab(true);
    }
  }
}
