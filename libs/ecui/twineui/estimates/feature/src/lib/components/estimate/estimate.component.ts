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
import {
  Formula,
  FormulaResult,
  Variable,
  VariableValue,
} from '@hcworkspace/ecui/twine-persist';
import { CosttypeService, CostTypeDto, CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import {
  EstimateItemService,
  MEPEstimateDto,
  EstimateService,
  AddEstimateTakeoffItem,
  SharedEstimateService,
  EstimateTotalsService,
  EstimatesFacade,
  EstimateItemHistoryService
} from '@hcworkspace/ecui/estimates/data-access';
import { takeUntil } from 'rxjs/operators';
import { Subject, forkJoin, Subscription, Observable, of } from 'rxjs';
import { SpreadsheetComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet.component';
import { GridOptions, GridOptionsPopupComponent, RowHeight } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/grid-options-popup.component';
//import { EstimateItemsExecuter } from './services/EstimateItemsCommandExecuter';
import { Transition } from './view/transition';
import { TranslocoService } from '@ngneat/transloco';
import { Menu } from '@grapecity/wijmo.input';
import { CellType } from '@grapecity/wijmo.grid';
import {
  WbsDto,
  WbsTypeClients,
  WbsTypeDto,
  WbsService,
  WbsTypeService,
  WbsEstimateIntersectDto
} from '@hcworkspace/ecui/work-breakdown-structures/data-access';

import { UnitCustomEditor } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/unit-editor/unit-editor.component';
import { IsChoosable, ChooseBoxComponent } from './choose-box/choose-box.component';

import {
  ConditionCriteria,
  ConditionInfo,
  DataEntryMode,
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
  TwineException
} from '@hcworkspace/ecui/utils-common';
import { FindCommandExecuter, FindCommandNames, FindState, ViewGroupRow } from '@hcworkspace/ecui/ui-common';
import { EstimateFilterValuesProvider } from './estimate-filtervaluesprovider/estimate-filtervaluesprovider';
import { ProjectViewService, ProjectViewDto } from '@hcworkspace/ecui/projects/data-access';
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
import { FormulaEngineService } from '@hcworkspace/ecui/formula-engine/data-access';
import {
  AutoCompleteComponent,
  ChangeMethod,
  CommandRouter,
  CommandState,
  ContextMenuCommand,
  KeyboardEventKey,
  PtbItemNames,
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
  WbsItemNotifier,
  WbsHierarchyNotifier,
  TextInputComponent,
} from '@hcworkspace/ecui/ui-common';
import { TakeoffCalculatorStatus } from './takeoff-calculator/takeoff-calculator.component';
import { FormulaTools } from '@hcworkspace/ecui/twine-persist';
import { TakeoffCalculatorState } from './takeoff-calculator/takeoff-calculator-state';
import { SpreadsheetClipboard } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Estimate, EstInfo } from '../../data/Estimate';
import {
  EstimateItem,
  EstimateItemParentFooter,
  EstimateItemParentHeader,
} from '../../data/EstimateItem';
import { TotalsPageItem } from '../../data/totalspageitem';
import { ViewColumnInfo } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info';
import { ViewInfoLoader } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader';
import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totalspagerowitem';
import { SelectionCellRange, ViewSelection } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-selection';
import { EstimateFieldsLoader } from '../../data/EstimateFieldsLoader';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';
import { EstimateDataAccess } from '../../services/EstimateDataAccess';
import { EstimateViewRecManager } from '../../data/EstimateViewRecManager';
import { TypeId } from '../../data/TypeId';
import { ToolbarHelper } from './helpers/ToolbarHelper';
import { UnitRepository, UnitService } from '@hcworkspace/ecui/units/data-access';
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
import { CostCenterDto, CostLibraryDto, CostLibraryItemService, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibrariesFacade,
  DuplicateImage,
  SystemwbsesFacade,
} from '@hcworkspace/ecui/cost-library/data-access';
import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';
import { ManageTotalsPageItemComponent } from './manage-totalspageitem/manage-totalspageitem.component';
import { Pass, PassType, PassValue } from '../../data/pass';
import { TrackableChangeDto } from '@hcworkspace/ecui/estimates/data-access';
import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
import { ItemExplorerComponent } from "../item-explorer/item-explorer.component";
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { UserAppDataViewModel } from '@hcworkspace/ecui/shared/components';
import { RepriceComponent } from "libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/reprice.component";
import { RepriceDetails } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceEstimateItem';
import { WbsClientInfo } from '@hcworkspace/ecui/work-breakdown-structures/feature';
import { WbsItem } from "../../data/WbsItem";
import { WbsType } from "../../data/WbsType";
import { WbsHierarchy } from "../../data/WbsHierarchy";
import { SelectDialogComponent } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/select-dialog.component';
import { selectionInfo, SourceInfo } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/selection-model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { EstimateItemCommandNames } from "./services/estimateitem-commandnames";
import { Key } from 'ts-key-enum';

import { Guid } from 'guid-typescript';
import { DefaultTwineViews } from "../../views/DefaultTwineViews";
// = Old TWINE's PageComponent
@Component({
  // tslint:disable-next-line: component-selector
  selector: 'twine-estimate',
  templateUrl: './estimate.component.html',
  styleUrls: ['./estimate.component.css'],
})
export class EstimateComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {
  estimate: Estimate;
  mepEst: MEPEstimateDto;
  private unsubscribe = new Subject<void>();
  private _selectionChangedSubscription: Subscription;
  private _selectedItemChangedSubscription: Subscription;
  private _itemFieldChangedSubscription: Subscription;

  // keep track of what needs to be updated
  updatesRequired = { refreshGrid: false, refreshGridReasonConditions: false, refreshGridReasonSorts: false, calculateTotalsPage: false, updateAlternateActivation: false, refreshAlternateComponent: false };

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

  wbsTypesForWbsItemGrid: {id: string, name: string; code: string}[] = [];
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
  enable2DTakeOff: boolean;
  featureEnableWbsQuantities: boolean = false;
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
  descriptionOrNameField = FieldPath.nameof<EstimateItem>('description');
  //removeNewRow: string = 'false';
  isCreateWbsSidePanelViewMode = false;
  wbsClientInfo: WbsClientInfo;
  isTakeoffCalcValueChanged = false;
  private translationLanguageChanged: TranslationLanguageChanged;
  private rowNumberPrefix: string;

  unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
  // Deleted estimate
  deleted = false;
  estimatesUrl = '/estimates';
  formulaEngineManager: FormulaEngineManager;

  takeoffCalculatorEstimateItem: EstimateItem;
  takeoffCalculatorValues: VariableValue[] = []; // keeps track of values generated from Takeoff calc locally
  takeoffCalculatorState: TakeoffCalculatorState;
  assemblyMemberCalculationResults: FormulaResult[] = [];
  estimateItemFieldInfoDisplayCategories: DisplayCategory[] = [];

  @ViewChild('spreadsheet') spreadsheet: SpreadsheetComponent;
  @ViewChild('estimateAddItemPopup') estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem') estimateAddItem: AddEstimateItemComponent;
  @ViewChild('sidePanel') sidePanel: SidePanelComponent;
  @ViewChild('viewModal') viewModal: BsComponentModalComponent;
  @ViewChild('viewPopup') viewPopup: ViewPopupComponent;
  @ViewChild('estimateGrid') estimateGrid: ElementRef;
  @ViewChild('chipListRow') chipListRow: ElementRef;
  @ViewChild('confirmModal') confirmModal: BsConfirmModalComponent;
  @ViewChild('chooseModal') chooseModal: BsComponentModalComponent;
  @ViewChild('chooseBox') chooseBox: ChooseBoxComponent;
  @ViewChild('itemExplorerDialog') itemExplorerDialog: BsComponentModalComponent;
  @ViewChild('itemExplorer') itemExplorerComponent: ItemExplorerComponent;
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

  private destroying = false;
  //private entryOnBrowser: string;
  attributeWbsTypeIds: string[] = [];
  // isClipboardDeleteDisabled: boolean = false;
  // isClipboardCutDisabled: boolean = false;
  // isClipboardCopyDisabled: boolean = false;
  // isClipboardPasteDisabled: boolean = true;

  // Views
  // TODO: Factor out as much as possible to minimize component dependency
  private viewToChange: string;

  // For EstimateCanDeactivateGuard
  promptSaveSubject = new EventEmitter<boolean>();
  private deactivating = false;

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn't select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Panel toolbar
  expandCollapseTitles: string[] = ['Expand', 'Collapse'];
  sidePanelTitle: string;
  selectedPanelToolbarName: string;

  // Custom editors by dataEntryMode
  customEditors: { [key: number]: any } = {};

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

  readonly fieldNameForAlternateIds = Estimate.nameof("info") + "." + EstInfo.nameof("alternateWbsTypeIds");

  // Helpers
  // tslint:disable: member-ordering
  readonly chipHelper: ChipHelper = new ChipHelper(this.viewState);
  readonly panelToolbarHelper: PanelToolbarHelper = new PanelToolbarHelper();
  readonly toolbarHelper: ToolbarHelper = new ToolbarHelper(this.translation);
  readonly wbsChooser: WbsChooser;

  _gridOptions: GridOptions;
  get gridOptions () {
    if (! this._gridOptions) {
      const value = this.userAppData.value;
      if (value?.gridSettings?.gridOptions) {
        this._gridOptions = value.gridSettings.gridOptions;
      } else {
        this._gridOptions = new GridOptions();
      }
    }
    return this._gridOptions;
  }
  set gridOptions (options: GridOptions) {
    this._gridOptions = options;
  }

  @HostListener('window:focus', ['$event'])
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
    private readonly systemWbsService: WbsTypeService,
    private readonly wbsItemsService: WbsService,
    private changeDetectionRef: ChangeDetectorRef,
    public transition: Transition,
    private wbsHierarchyNotifier: WbsHierarchyNotifier,
    private wbsItemNotifier: WbsItemNotifier,
    private licenseFacade: LicenseFacade,
    private sharedEstimateService: SharedEstimateService,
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
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {

    this.findState = new FindState(this.viewState);

    this.applicationSettingsFacade.userAppData$.subscribe(userAppDataDto => {
      this.userAppData.loadFromDto(userAppDataDto);
    });

    if (this.wbsItemNotifier) {
      this.wbsItemChangedSubscription = this.wbsItemNotifier.itemsUpdated.subscribe(data => {
        this.wbsItemAddedUpdatedDeleted(data.wbsTypeId, data.changeType);
      });
    }

    if (wbsHierarchyNotifier) {
      this.wbsHierarchyChangedSubscription = this.wbsHierarchyNotifier.itemsUpdated.subscribe(data => {
        if (data.changeType == ChangeType.Delete) {
          this.wbsTypeDeleted(data.wbsHierarchyId);
        } else {
          this.wbsHierarchiesChanged();
        }

          this.setupWbsTypesForWbsItemGrid();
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
    const unitEditor = new UnitCustomEditor();
    unitEditor.dataTypeId = EstimateItem.typeId;

    this.unitRepository.getUnits().subscribe(
      units => {
        this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();

        unitEditor.unitSearchProvider.setItems(units);
        unitEditor.unitSearchProvider.reloadSuggestions();

        this.resyncFormulaUnitsIfNeeded(this.unitByCodeRepository);
      }/*, Commented out for coverage, or write its UT
      error => {
        console.log("error: this.unitRepository.getUnits().subscribe: " + JSON.stringify(error));
      }*/
    );

    this.formulaEngineService.getHealth().subscribe(
      (health) => {
        // this is just here so we can look at the net traffic and verify
        // these services are the right version
        console.log(`formulaEngineService health: v${health.version}`);
      }/*, Ditto
      (error) => {
        console.log('formulaEngineService health ERROR: ' + JSON.stringify(error));
      }*/
    );

    this.unitService.getHealth().subscribe(
      (health) => {
        // this is just here so we can look at the net traffic and verify
        // these services are the right version
        console.log(`unitService health: v${health.version}`);
      }/*,
      (error) => {
        console.log('unitService health ERROR: ' + JSON.stringify(error));
      }*/
    );

    this.formulaEngineManager = new FormulaEngineManager(
      formulaRepository,
      assemblyFormulaRepository,
      formulaEngineService
    );

    this.takeoffCalculatorState = new TakeoffCalculatorState(translation, this.formulaEngineManager, (unit1, unit2) =>
      this.canConvertUnits(unit1, unit2)
    );

    this.viewInfoLoader.projectViewService = projectViewService;

    this.findCmdExecuter = new FindCommandExecuter(
      this.findState,
      //this.viewState,
      this.snackbarService,
      this.translation
    );

    this.commandRouter.addCommandExecuter(this.findCmdExecuter);

    this.estimateItemCommandExecuter = new EstimateItemCommandExecuter(
      this.viewState,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters,
      this.itemService,
      this.costTypeService,
      this.costLibraryFacade,
      this.applicationSettingsFacade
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

    this._itemFieldChangedSubscription = this.viewState.itemFieldChanged$.subscribe(change => this.itemFieldChanged(change.id, change.fieldName, change.method));

    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.panelToolbarHelper.panelToolbarItemAlternate.visible = data.TWINE_Alternates;
            this.enable2DTakeOff = data.Twine_2DTO;
            this.featureEnableWbsQuantities = data.Twine_WBSQuantities;
            this.includeWbsTableInViewManager = false;//this.featureEnableWbsQuantities;
            this.includeTotalsByWbsInViewManager = this.featureEnableWbsQuantities;

            if (this.estimate)
              this.estimate.enableWbsQuantities = data.Twine_WBSQuantities;
          }
        });
      });
    }

    this.customEditors[DataEntryMode.UnitComboBox] = unitEditor;

    const autoComplete = new AutoCompleteComponent();
    this.customEditors[DataEntryMode.AutoComplete] = autoComplete;

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.wbsChooser = new WbsChooser(this.translation, this.transition?.estimateViewRecManager);

    this.estimateStatusBar = new EstimateStatusBar(this.viewState);
    this.statusbarEntryTextGetter = this.estimateStatusBar.statusbarEntryTextGetter;
    this.statusbarEntries = this.estimateStatusBar.statusbarEntries;
    this.languageChanged();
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
    this.formulaEngineService.getUnitOfMeasures().subscribe(formulaUoms => {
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
      EstimateItem.nameof('isAssemblyHeaderOrFooter'),
      'Is Assembly Header or Footer',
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

    if (!newSelection)
      newSelection = this.viewState.getSelection();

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
      const rows = this.viewState.getSelectedCellRows().filter(row => !ViewRow.isDummyRow(row));
      const selectedItems = rows.length > 1 ?
        rows.map(row => { return { id: row.dataItem.id, label: this.rowNumberPrefix.replace("[[value]]", (row.index + 1).toString()) + row.dataItem[fieldName] } }) :
        rows.map(row => { return { id: row.dataItem.id, label: undefined } });
      this.changeHelper.selectItems(selectedItems, typeId);
    } else {
      this.changeHelper.selectItems([], "");
    }
  }

  gridSelectedItemChanged(row?: ViewRow) {
    let entity = row?.dataItem as ViewRec;
    let typeId = "";

    if(!row) {
    this.selectedRowIsQuantifiable = false;
    }
    if (entity instanceof EstimateItem) {
      let estimateItem = entity;
      typeId = estimateItem.typeId;
      this.selectedRowIsQuantifiable = estimateItem.isAssemblyHeader || estimateItem.isNormalItem;
      if (this.panelToolbarHelper.activeTakeoffPanel) {
        if (
          !this.takeoffCalculatorEstimateItem ||
          estimateItem.id !== this.takeoffCalculatorEstimateItem.id ||
          estimateItem.formulaId !== this.takeoffCalculatorEstimateItem.formulaId
        ) {
          this.takeoffCalculatorState.clear();
          this.setupTakeoffCalculatorOnEstmateItem(estimateItem);
        }
      }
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
      this.takeoffCalculatorState.clear();
      this.setupTakeoffCalculatorOnEstmateItem(undefined);
    }
  }

  itemFieldChanged(id: string, fieldName: string, method: ChangeMethod) {
    if (fieldName == FieldPath.nameof<EstimateItem>('formulaId')) {
      this.setupTakeoffCalculatorOnEstmateItem(this.takeoffCalculatorEstimateItem);
    } else if (fieldName == FieldPath.nameof<EstimateItem>('takeoffUnit') && this.takeoffCalculatorEstimateItem) {
      if (this.takeoffCalculatorEstimateItem.id === id) {
        this.takeoffCalculatorState.itemUnitChanged(this.takeoffCalculatorEstimateItem.takeoffUnit);
      }
    }
  }

  updateToolbarButtonTooltips(selection: ViewSelection) {
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack); //, this.clipboard.entryOnBrowser);
    // if (this.spreadsheet){
    //   this.spreadsheet.updateMenuForSelection(selection);//, this.clipboard.entryOnBrowser);
    // }
  }
  /*
  isToolbarButtonDisabled(buttonId: string) {
    switch (buttonId) {
      case "delete":
        return this.isClipboardDeleteDisabled;
      case "cut":
        return this.isClipboardCutDisabled;
      case "copy":
        return this.isClipboardCopyDisabled;
      case "paste":
        return this.isClipboardPasteDisabled;
      default:
        return false;
    }
  }
  */

  get gridOptionsModalStyle(): { [key: string]: string } {
    let width = 464;
    let height = 272;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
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
    element.blur();
    this.spreadsheet.flexGrid.focus();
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

    const unitEditor = this.customEditors[DataEntryMode.UnitComboBox];
    if (unitEditor) {
      unitEditor.translations['placeHolder'] = ''; // no placeholder is needed here   //this.translation.translate('itemsContainer.placeHolders.TakeoffUnit');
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
        (error) => console.log('Error getting PVs', error)
      );
    }
  }

  loadItemTotalsByWbsViews() {

    // remove existing
    this.views = this.views.filter(vi => vi.key != ViewInfoKeys.ItemTotalsByWbs);
    if (this.estimate) {
      this.estimate.wbsHierarchies.forEach(wbsHierarchy => {
        const viewInfo = this.transition.defaultTwineViews.createTotalsByWbsView(wbsHierarchy);
        this.views.push(viewInfo);
      });
    }
  }

  private doInitialize(dtos: ProjectViewDto[]) {
    //added below line since the method gets called in two more places and records get inserted which leads to multiple entries of same record.
    this.views = this.viewInfoLoader.getViewInfoList(dtos);

    this.loadItemTotalsByWbsViews();

    // Double check defaultViewId
    this.selectedEstimateViewId = this.viewInfoLoader.getDefaultViewId();
    const found = this.views.firstOrDefault((vi) => vi.id === this.selectedEstimateViewId);
    if (!found) {
      this.selectedEstimateViewId = ViewInfoKeys.Takeoff;
      this.viewInfoLoader.setDefaultViewId(this.selectedEstimateViewId);
    }

    //console.log("------------------------------- this.selectedEstimateView:",   this.selectedEstimateViewId);

    // simulate user change of the view
    //MEPTW-1823 Commented the below lines- the grid is getting loaded with no records before reloading the grid header on Language change
    // if (this.selectedEstimateView)
    //   this.changeView(this.selectedEstimateView);
  }

  ngOnInit() {
    this.costLibraryFacade.allCostlibraries$.pipe(takeUntil(this.unsubscribe)).subscribe(costLibraries => {
      this.costLibraries = costLibraries
        .filter(costLibrary => costLibrary.isOnline === true)
        .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
    });

    this.systemWbsesFacade.deletedWbsType$.pipe(takeUntil(this.unsubscribe)).subscribe((wbsTypeId: string) => {
      if (wbsTypeId) {
        this.estimate.wbsTypes.forEach(wt => {
          if (wt && wt.wbsHierarchyId === wbsTypeId) {
            this.estimate.wbsTypes.removeById(wt.id);
          }
        });
        this.systemWbsesFacade.clearDeletedWbsType();
      }
    });

    this.estimatesFacade.allEstimates$.pipe(takeUntil(this.unsubscribe)).subscribe(estimates => {
      if (estimates && estimates.length > 0 && this.estimate && this.estimate.projectId) {
        const projectEstimates = estimates.filter((item) => item.projectId === this.estimate.projectId);
        this.sharedEstimateService.setMepEstimates(projectEstimates);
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

    // Clear undo/redo stack
    // TODO: Revisit for navitation between EC and its WBS edit/create
    this.undoRedoStack.clear();
  }

  private selectedEstimateLoading = false;

  resetForEstimate() {
    this.sharedEstimateService.setEstimate(undefined);
    this.transition.setCostTypes(undefined);
    this.transition.setWbsTypes(undefined, '');
    this.transition.setWbsItems(undefined);
    this.transition.setEstimateItems(undefined);
    this.transition.setEstimates(undefined, undefined);
  }

  /* Uncomment if needed
  getProjectId(): string {
    let projectId: string;
    this.route.params.pipe().subscribe((params) => {
      projectId = params['projectId'];
    });
    return projectId;
  }*/

  parseEstimateIdFromRouter(): string {
    let eid: string;
    // url could be: /projects/$pid/estimates/$eid/wbs
    const tokens = this.router.url.substr(1).split('/');

    if (this.routerUrlIncludes('projects')) {
      this.estimatesUrl = `/projects/${tokens[1]}/estimates`;
      eid = tokens[3];
    } else {
      this.estimatesUrl = '/estimates';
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

  gotEstimate(estimateId: string) {
    // Somehow, combineLatest doesn't work for facades corresponding to below services, hence using forkJoin w/ services
    forkJoin([
      this.costTypeService.getAllCostTypes(),
      this.systemWbsService.get<WbsTypeDto[]>(),
      this.wbsItemsService.get<WbsDto[]>(),
      this.wbsItemsService.getAllWbsEstimateIntersects(estimateId),
      this.estimatesService.getById(estimateId),
      // this.estimateItemsService.getById(estimateId), /*** Construct Estimate Item Service***/
      this.estimateItemsService.getByEstimateId(estimateId), /*** Construct Estimate Item Service***/
      this.estimateTotalsService.getEstimateTotalsByEstimateId(estimateId),
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([ct, wt, wi, wei, es, ei, et]) => {
       // this.estimateIsLoading = false;
        // es is null for deleted one
        this.deleted = (es == undefined);

        if (!this.deleted) {
          CostType.cleanupCostTypes(ct);
          this.gotEstimateData(ct, wt, wi, wei, es, ei, et);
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
        dtos.forEach(dto => {
          if (!this.changeHelper.changes.any(ch => ch.id === dto.id)) {
            const cm = this.changeHelper.toChangeModelFromDto(this.estimate, dto);
            this.changeHelper.receiveChange(cm);
          }
        });
      },
      error => {
        this.changeHelper.isLoading = false;
        console.log("Error getting estimate items histories", error)
      }
    );
  }

  private gotEstimateData(
    costTypes: CostTypeDto[],
    wbsTypes: WbsTypeDto[],
    wbsItems: WbsDto[],
    wbsEstimateIntersectDtos: WbsEstimateIntersectDto[],
    mepEstDto: MEPEstimateDto,
    takeoffServiceResults: any,
    totalsPageItemDtos: TotalsPageItemDto[]
  ) {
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

    this.estimate.enableWbsQuantities = this.featureEnableWbsQuantities;

    this.estimateStatusBar.estimate = this.estimate;
    this.estimateStatusBar.costTypes = costTypes;

    this.sharedEstimateService.setEstimate(this.estimate);
    this.transition.setEstimates(this.estimate, this.mepEst);
    this.wbsChooser.estimate = this.estimate;

    if (this.mepEst.projectId) {
      this.estimatesFacade.loadAll();
    }

    this.estimate.units = this.unitByCodeRepository;

    this.transition.setCostTypes(costTypes);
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
    this.repriceItemDisplayCategories = this.transition.getRepriceFieldDisplayCategories(this.estimate.costTypes.getAll(), this.estimate.wbsTypes.getAll());
    // At this time, TWINE views can be created properly since cost types are loaded
    this.initialize();

    //MEPTW-1823 Added the below lines- the grid is getting loaded with no records before reloading the grid header on Language change.
    //So loading the grid after fetching data.
    if (this.selectedEstimateViewId)
      this.changeView(this.selectedEstimateViewId);

    if (this.routerUrlIncludes('wbs')) {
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
    this.estimate.wbsHierarchies.forEach(wh => {
      this.wbsTypesForWbsItemGrid.push({id: wh.id, name: wh.name, code: wh.code});
      wh.wbsTypes.forEach(wt => {
        let name = wh.name + ": " + wt.name;
        name = FieldUtils.shortenWbsFieldDisplayName(name, levelText);
        this.wbsTypesForWbsItemGrid.push({id: wt.id, name: name, code: wt.code});
      });
    });

    this.selectedWbsTypeIdForWbsItemGrid = this.wbsTypesForWbsItemGrid?.length ? this.wbsTypesForWbsItemGrid[0].id : "";
  }


  private get estimateDataAccess(): EstimateDataAccess {
    let estimateDataAccess: EstimateDataAccess;
    if (this.estimateViewRecManager) estimateDataAccess = this.estimateViewRecManager.estimateDataAccess;

    return estimateDataAccess;
  }

  private get estimateViewRecManager(): EstimateViewRecManager {
    return this.transition?.estimateViewRecManager;
  }

  private estimateItemsLoaded(dtos: EstimateItem[]) { /*** Construct Estimate Item Service***/
    //private estimateItemsLoaded(dtos: TakeoffServiceEstimateItemDto[]) {
    // Check against UT w/ null
    if (dtos) {
      const estimateItems = [];
      EstimateItemHelper.endAssembly = this.translation.translate('estimates.estimate.endAssembly');
      EstimateItemHelper.parseEstimateItems(this.estimate, dtos, estimateItems);

      this.transition.setEstimateItems(estimateItems);
      this.filterValuesProvider = new EstimateFilterValuesProvider(this.estimate, this.unitByCodeRepository.getAll());
      // TODO: Fix deleted unit???
    }
  }

  displayCreateWbsPanelView(data: { caller: string, wbsType: WbsTypeClients }) {
    this.isCreateWbsSidePanelViewMode = true;
    this.sidePanel.focusCloseButton();
    this.wbsClientInfo = new WbsClientInfo(data.wbsType, this.estimate.id, data.caller);
    this.sidePanelTitle = this.translation.translate(`estimates.estimate.${data.caller === 'estimate-wbs' ? 'estimateWbs' : 'alternate'}.createPanelTitle`);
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

  onCloseWbsItemsTable(wbsTypes: { id: string; code: string; name: string; isOnline: boolean }[]) {
    const wbsTypeId = this.editingWbsInEstimateWbsTypeId;
    let isOnline = false;

    // in case something changed in the wbs settings panel (name or Online setting), we should copy data
    wbsTypes.forEach(wt => {
      isOnline = wt.isOnline;
      const wbsTypeEst = this.estimate.wbsTypes.getById(wt.id);
      if (wbsTypeEst) {
        wbsTypeEst.name = wt.name;
        wbsTypeEst.isOnline = wt.isOnline;
      }
    });

    this.editingWbsInEstimateWbsTypeId = undefined;
    //this.systemWbsesFacade.clearSelectedWbsTypes();

    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(wh => wh.id === wbsTypeId || /*wh.rootWorkBreakDownTypeId === wbsTypeId ||*/ wh.wbsTypes.any(wt => wt.id === wbsTypeId));
    if (wbsHierarchy) {
      if (wbsHierarchy.isOnline != isOnline)
        wbsHierarchy.isOnline = isOnline;
      //in case something changed in the wbs settings panel (name or Online setting), we should update name also
      if (wbsHierarchy.name != wbsTypes[0].name)
        wbsHierarchy.name = wbsTypes[0].name;
    }

    if (this.displayingSpreadsheetAndToolbarAndSidePanel) {
      this.applyRequiredUpdates();
    }
  }

  onWBSCancel() {
    this.sidePanel.focusCloseButton();
    this.isCreateWbsSidePanelViewMode = false;
  }

  onWBSCreate(data: { wbsTypeId: string, caller: string }) {
    // Calling getWbsTypesByRootWorkBreakDownTypeId is better than get then filter
    this.systemWbsService.getWbsTypesByRootWorkBreakDownTypeId(data.wbsTypeId).subscribe(wbsTypeDtos => {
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
        wbsViewExists = this.views.any(viewInfo => this.transition.defaultTwineViews.isTotalsByWbsView(viewInfo, wbsType.wbsHierarchy, wbsType));
      } else if (wbsHierarchy) {
        const conds = DefaultTwineViews.getIsWbsHierarchyConditions(wbsHierarchy);
        this.viewState.nonViewInfoConditions = conds;
        this.viewState.itemsHaveLevels = true;
        wbsType = wbsHierarchy.wbsTypes.last();
        wbsViewExists = this.views.any(viewInfo => this.transition.defaultTwineViews.isTotalsByWbsView(viewInfo, wbsHierarchy));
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
        viewInfo.columns.forEach(column => {
          if (column.fieldName === WbsItem.nameof("isAlternateActive")) {
            if (column.visible !== isAlternate) {
              column.visible = isAlternate;
              columnsChanged = true;
            }
          } else if (column.fieldName === WbsItem.nameof("isAlternateChildrenExclusive")) {
            let visible = isAlternate && (isHierarchy || ! wbsType.isLowestLevel);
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

        if (columnsChanged)
          this.viewState.columnsChanged(false);
      }
  }


  ngAfterViewChecked() {
    this.calculateHeight();
    this.changeDetectionRef.detectChanges();
  }

  calculateHeight() {
    if (!this.estimateGrid) return;
    if (!this.chipHelper.isChipRow) {
      // 65=title bar height (131=66+65)
      // 102=62 + 40 (statusbar height)
      // TODO: Adjust height when statusbar is hidden?
      this.estimateGrid.nativeElement.style.height = `calc(100% - 102px)`;
    } else {
      if (this.chipHelper.isChipRow && this.chipListRow) {
        this.estimateGrid.nativeElement.style.height = `calc(100% - ${this.chipListRow.nativeElement.offsetHeight + 102
          }px)`;
      }
    }
  }

  ngOnDestroy() {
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

    if (this.wbsItemChangedSubscription) {
      this.wbsItemChangedSubscription.unsubscribe();
      this.wbsItemChangedSubscription = undefined;
    }

    if (this.wbsHierarchyChangedSubscription) {
      this.wbsHierarchyChangedSubscription.unsubscribe();
      this.wbsHierarchyChangedSubscription = undefined;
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
    this.modalAdapters.push(new ModalAdapter("estimateItemExplorer", this.itemExplorerDialog, this.itemExplorerComponent));
    this.modalAdapters.push(new ModalAdapter("selectModal", this.selectModal, this.selectDialogComponent));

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
        const button = document.getElementById('addEstimateItemBrowseButton');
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

  hideEstimateAddItemPopup(event: [AddEstimateTakeoffItem[], string[]], type: string) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }

    if (type === 'ok' && event[0]) {
      const takeoffItems = event[0] as AddEstimateTakeoffItem[];
      if (takeoffItems.length) {
        this.estimateIsLoading = true;

        // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
        takeoffItems.map((item) => {
          // item.code is string, empty or not, but not null/undefined
          const tokens = item.code.split(':');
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

        estimateItemParentFooter.description = `(${this.translation.translate('estimates.estimate.endAssembly')}: ${ei.description
          })`;
        estimateItemParentFooter.assemblyHeaderId = estimateItemAssemblyHeaderId;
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
      const items = clItems.filter(i => i.imageId !== "" || null || undefined);
      if (items.length > 0) {
        items.forEach(item => {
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
              clItems.forEach(i => {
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
        estItems.forEach(ei => ei.ensureUnassignedWbsItems());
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
      }, 1000);
    }
  }

  addedItemsCompleted(count: number) {
    if (this.snackbarService) {
      const message = this.translation.translate<string>('estimates.snackbar.estimateItemAddedSuccess', {
        value: count,
      });
      this.snackbarService.show(
        'twineworkspace-estimates',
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
    this.viewToChange = viewId;
    this.doChangeView(synchronous);
    this.viewToChange = undefined;

    const row = this.viewState.getActiveRow();
    this.gridSelectedItemChanged(row);
    this.changeHistorySelectionChanged();
  }

  onPromptSave(value: string) {
    this.viewToChange = value;

    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('estimates.estimate.saveViewTitle');
    data.paragraphs = [
      this.translation.translate('estimates.estimate.saveViewPara', { name: this.viewState.getViewInfo().name }),
    ];
    data.cancelText = this.translation.translate('no');
    data.okText = this.translation.translate('yes');
    data.confirmText = '';

    this.confirmModal.init(data);
    this.confirmModal.show();
  }
  /*
  showTotalsPageConfirmationModal() {
    if (this.totalsPageConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      if(this.commandName === commandNames.Delete) {
        data.title = this.translation.translate('estimates.estimate.manageTotalsPage.modalPopup.deleteConfirmationTitle');
        data.paragraphs = [this.translation.translate('estimates.estimate.manageTotalsPage.modalPopup.deleteConfirmationDescriptionInUseMultiple')];
        data.confirmText = '';
        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('delete');
      } else if(this.commandName === commandNames.Cut) {
        data.title = this.translation.translate('estimates.estimate.manageTotalsPage.modalPopup.cutConfirmationTitle');
        data.paragraphs = [this.translation.translate('estimates.estimate.manageTotalsPage.modalPopup.cutConfirmationDescriptionInUseMultiple')];
        data.confirmText = '';
        data.cancelText = this.translation.translate('cancel');
        data.okText = this.translation.translate('cut');
      }

      this.totalsPageConfirmModal.init(data);
      this.totalsPageConfirmModal.show();
    }
  }
*/
  totalsPageConfirmOk() {
    const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "totalsPage");
    if (modalAdapter)
      modalAdapter.confirmClicked();
  }
  /*
    if(this.commandName === commandNames.Delete) {
      this.clipboardDelete();
    } else if (this.commandName === commandNames.Cut) {
      this.executeClipboardCut();
    }
    this.removeApplyToMark();
  }

  removeApplyToMark() {
    if(this.commandName === commandNames.Delete) {
      if(this.applyToMarkupReferencedItems) {
        this.applyToMarkupReferencedItems.forEach(apply => {
          apply.applyToMarkupsAndTotals = [];
          const fieldChangeEvent = { id: apply.id, fieldName: FieldPath.nameof<TotalsPageItem>("applyToMarkupsAndTotals"),  oldValue: '', newValue: apply.applyToMarkupsAndTotals };
          this.totalsPageItemFieldChanged(fieldChangeEvent);
        });
      }
    } else if((this.commandName === commandNames.Cut) && this.referredItemsForCut.size > 0 ) {
      for( const [key,value] of this.referredItemsForCut) {
        value.forEach(tpItem => {
          tpItem.applyToMarkupsAndTotals = [];
          const fieldChangeEvent = { id: tpItem.id, fieldName: FieldPath.nameof<TotalsPageItem>("applyToMarkupsAndTotals"),  oldValue: '', newValue: tpItem.applyToMarkupsAndTotals };
          this.totalsPageItemFieldChanged(fieldChangeEvent);
        });
      }
    }
  }
*/
  // revertApplyToMark() {
  //   if(this.referredItemsForCut.size > 0) {
  //     for( const [key,value] of this.referredItemsForCut) {
  //       value.forEach(tpItem => {
  //         tpItem.applyToMarkupsAndTotals[0] = key;
  //         const fieldChangeEvent = { id: tpItem.id, fieldName: FieldPath.nameof<TotalsPageItem>("applyToMarkupsAndTotals"),  oldValue: '', newValue: tpItem.applyToMarkupsAndTotals };
  //         this.totalsPageItemFieldChanged(fieldChangeEvent);
  //       });
  //     }
  //   }
  // }

  totalsPageConfirmCancel() {
    const modalAdapter = this.modalAdapters.firstOrDefault(mw => mw.id == "totalsPage");
    if (modalAdapter)
      modalAdapter.cancelClicked();
    //this.applyToMarkupReferencedItems = [];
  }

  canDeactivate() {
    if (!this.viewHasBeenEdited) return true;

    this.deactivating = true;
    this.onPromptSave(undefined);
    return this.promptSaveSubject;
  }

  menuItemClicked(sender: Menu) {
    if (sender) {
      const command = sender.selectedItem as ContextMenuCommand;
      if (command && !command.disabled) {
        command.execute();
        // if (command.name === SpreadsheetRowCellCommandNames.Reprice) {
        //   const selectetdRows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        //   for (let ix = 0; ix < selectetdRows.length; ix++) {
        //     let rowData = selectetdRows[ix].dataItem as EstimateItem;
        //     this.estimateItemsForRepricing.push(rowData);
        //     this.estimateItemBeingRepriced.push(rowData.clone(undefined, true));
        //   }
        // }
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
      if (dataItem.type === TotalsPageRowItemType.Spacer) dataItem.name = '&nbsp;';
    },
    afterPrintFunc: (dataItem: TotalsPageRowItem): void => {
      if (dataItem.type === TotalsPageRowItemType.Spacer) dataItem.name = '';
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
    if (this.selectedEstimateViewId !== this.viewToChange) {
      //const flexGrid = this.spreadsheet.flexGrid;
      //flexGrid.select(0, 0);
      this.viewState.setSelectionToCell(0, 0);
    }
    //On selecting the active view option, the chips are getting removed so added the below condition
    if (
      this.viewToChange === this.viewInfoLoader.getDefaultViewId() ||
      this.selectedEstimateViewId !== this.viewToChange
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

      this.selectedEstimateViewId = this.viewToChange;

      if (this.viewToChange) {
        const view = this.views.firstOrDefault((ev) => ev.id === this.viewToChange);
        if (view) {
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
          this.panelToolbarHelper.changeView(view.viewRecTypeId === TypeId.EstimateItem, view.key === ViewInfoKeys.Takeoff);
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

    this.setEstimateItemFieldInfoDisplayCategories();
    this.validateSidePanelData();
    this.spreadSheetSelectionChanged();
  }

  confirmSaveOk() {
    const view = this.viewState.getViewInfo();
    if (view.type === ViewInfoType.TrimbleSupplied) {
      this.viewPopup.init(ViewInfoOperations.SaveAs, view, this.views);
      this.viewModal.show();
    } else {
      this.saveView(view);
      this.changeViewOrDeactivate();
    }
  }

  confirmSaveCancel() {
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
      this.viewToChange = undefined;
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
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  // Handler for view menu cmds
  onViewMenu(op: string) {
    const view = this.viewState.getViewInfo();

    switch (op) {
      case ViewInfoOperations.Save:
        this.saveView(view);
        break;
      case ViewInfoOperations.Default:
        this.viewInfoLoader.setDefaultViewId(view.id);
        break;
      default:
        this.viewPopup.init(op, view, this.views);
        this.viewModal.show();
        break;
    }
  }

  private saveView(view: ViewInfo) {
    this.viewInfoLoader.updateViewInfo(view);

    //For update the last modified date
    // DVR: there is no reason to update an estimate when a view changes
    //this.transition.updateEstimate();

    this.showSnackbar(this.translation.translate("view.snackbar.viewUpdateSuccess"), SnackbarEntryActionType.None);
  }

  onKeyUpGridOptions(event: KeyboardEvent) {
    switch (event.key) {
      case Key.Enter:
        this.gridOptions = this.gridOptionsPopup.gridOptions;
        this.spreadsheet.setGridOptions(this.gridOptions);
        this.gridOptionsModal.hide();
        break;
      case Key.Escape:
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
          // this.restoreView(view);
          // Edited view is restored, so reset its conditions
          this.chipHelper.resetConditions();
        }
        if (this.viewToChange) {
          this.doChangeView();
          this.viewToChange = undefined;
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
        this.showSnackbar(
          this.translation.translate("view.snackbar.viewDeleteSuccess"),
          SnackbarEntryActionType.None
        );
        // Just pick Takeoff as next
        this.changeView(ViewInfoKeys.Takeoff);
        break;
      case ViewInfoOperations.Rename:
        // Edited view won't have Rename
        this.viewInfoLoader.updateViewInfo(this.viewState.getViewInfo());
        this.viewMenuResult = data;
        this.showSnackbar(
          this.translation.translate("view.snackbar.viewUpdateSuccess"),
          SnackbarEntryActionType.None
        );
        break;
      case MoreKeys.Duplicate:
        this.viewInfoLoader.addViewInfo(data.clone);
        this.viewMenuResult = data;
        // Also switch view to duplicated
        this.changeView(data.clone.id);
        this.showSnackbar(
          this.translation.translate("view.snackbar.viewDuplicateSuccess"),
          SnackbarEntryActionType.None
        );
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
        this.showSnackbar(
          this.translation.translate("view.snackbar.viewUpdateSuccess"),
          SnackbarEntryActionType.None
        );

        if (!this.deactivating) {
          if (!this.viewToChange) {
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
  showSnackbar(message: string, actionType: SnackbarEntryActionType) {
    this.snackbarService.show('twineworkspace-estimates', SnackbarEntryMessageType.Success, message, actionType);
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
    const prefix = 'estimates.estimate.panelToolbar.' + name;
    this.sidePanelTitle = this.translation.translate(prefix + '.panelTitle');

    switch (name) {
      case PtbItemNames.groupSort:
        //this.removeEmptyRow();
        break;
      case PtbItemNames.takeoffCalculator:
        const estimateItem: EstimateItem = this.viewState.getActiveViewRec() as EstimateItem;
        this.setupTakeoffCalculatorOnEstmateItem(estimateItem);
        break;
    }
    this.selectedPanelToolbarName = this.panelToolbarHelper.items.mustFind((it) => it.selected).name;
    this.onOpenSidePanel();
  }

  onEditWbsItems(data: { wbsTypeId: string, caller: string }) {
    this.displayWbsItemsEditPane(data.wbsTypeId, data.caller);
  }

  displayWbsItemsEditPane(wbsHierarchyOrRootId: string, caller: string) {
    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(wh => wh.id === wbsHierarchyOrRootId || /*wh.rootWorkBreakDownTypeId === wbsHierarchyOrRootId ||*/ wh.wbsTypes.any(wt => wt.id === wbsHierarchyOrRootId));

    // TODO: get rid of root here, just use hierarchyid
    this.editingWbsInEstimateWbsTypeId = wbsHierarchy?.id;//rootWorkBreakDownTypeId;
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

    if (this.routerUrlIncludes('wbs')) {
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
    const prefix = 'estimates.estimate.panelToolbar.';
    this.panelToolbarHelper.updateItemTexts(prefix, this.translation);
    this.expandCollapseTitles[0] = this.translation.translate(prefix + 'exapnd');
    this.expandCollapseTitles[1] = this.translation.translate(prefix + 'collapse');

    if (this.selectedPanelToolbarName) {
      this.sidePanelTitle = this.translation.translate(prefix + this.selectedPanelToolbarName + '.panelTitle');
    }
  }

  get alternateWbsTypeIds() {
    return this.estimate?.info?.alternateWbsTypeIds ?? [];
  }

  get estimateHierarchies(): WbsHierarchy[] {
    return [...this.estimate.wbsHierarchies.filter(wh => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId == this.estimate.id)];
  }

  wbsHierarchyAlternateCandidates: WbsHierarchy[] = [];

  private wbsHierarchiesChanged() {
    this.loadItemTotalsByWbsViews();
    this.reloadAlternateComponent();
  }

  // works with wbsHierarchyId or any of the member wbsTypeIds
  private alternateUsesWbsType(wbsTypeId: string): boolean {
    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(wh => wh.id === wbsTypeId || /*wh.rootWorkBreakDownTypeId === wbsTypeId ||*/ wh.wbsTypes.any(wt => wt.id === wbsTypeId));
    return (wbsHierarchy != undefined && this.estimate.info.alternateWbsTypeIds.indexOf(wbsHierarchy.id) >= 0);
  }

  private reloadAlternateComponent() {
    // Dan: We don't include offline system WBSes, right? This is to be consistent w/ logics of column insertion and item explorer (IE).
    // Otherwise, IE has no way to select an offline one. If you still have different opinion, please comment it and let the team know!
    const wbsHierarchies = this.estimate.wbsHierarchies.getAll()
      .filter(wh => (wh.wbsTypeClient === WbsTypeClients.system && wh.isOnline) || wh.wbsTypeClient === WbsTypeClients.estimate);
    this.wbsHierarchyAlternateCandidates = [...wbsHierarchies];
  }

  // works with wbsHierarchyId or any of the member wbsTypeIds
  wbsItemAddedUpdatedDeleted(wbsTypeId: string, changeType: ChangeType) {
    const wbsHierarchy = this.estimate.wbsHierarchies.firstOrDefault(wh => wh.id === wbsTypeId || /*wh.rootWorkBreakDownTypeId === wbsTypeId ||*/ wh.wbsTypes.any(wt => wt.id === wbsTypeId));

    // in case the WbsHierarchy has been deleted, assume we need to do a full refresh
    let needy = { needsRefresh: true, reason: ViewTableRowsChangedReason.conditions };
    if (wbsHierarchy) {
      needy = this.gridNeedsRefreshForWbsChange(wbsHierarchy.wbsTypes, changeType);
    }
    else if (changeType === ChangeType.Delete) {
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

  gridNeedsRefreshForWbsChange(wbsTypesOpt?: WbsType[], changeType?: ChangeType): { needsRefresh: boolean; reason: ViewTableRowsChangedReason } {
    const result = { needsRefresh: false, reason: ViewTableRowsChangedReason.view };
    if (this.viewTypeIsEstimateItem) {
      if (changeType === ChangeType.Delete || changeType === ChangeType.Update) {
        const view = this.viewState.getViewInfo();
        let sortsAffected = false;
        let conditionsAffected = false;
        if (wbsTypesOpt && wbsTypesOpt.length) {
          wbsTypesOpt.forEach(wbsType => {
            const fieldNamePrefix = EstimateItem.composeWbsItemFieldName(wbsType) + ".";
            if (view.conditions.any(condition => condition.fieldName.startsWith(fieldNamePrefix)))
              conditionsAffected = true;
            else if (view.sorts.any(sort => sort.fieldName.startsWith(fieldNamePrefix)))
              sortsAffected = true;
          });
        } else {
          const fieldNamePrefix = EstimateItem.nameof("wbsItemsByCode") + ".";
          if (view.conditions.any(condition => condition.fieldName.startsWith(fieldNamePrefix)))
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

  onAlternateItemChecked(changed: { id: string, checked: boolean }[]) {
    const eda = this.estimateDataAccess;
    const updatedWbsItems: WbsItem[] = [];
    try {
      eda.batchUpdateBegin();
      changed.forEach(change => {
        let wbsItem = this.estimate.wbsItems.getById(change.id);
        if (wbsItem) {
          let isLowest = wbsItem.wbsType.wbsHierarchy.wbsTypes.last() === wbsItem.wbsType;
          if (wbsItem.isUnassignedWbsItem) {
            wbsItem = wbsItem.wbsType.wbsHierarchy.wbsTypes.last().unassignedWbsItem;
            isLowest = true;
          }

          if (isLowest && wbsItem.isAlternateActive !== change.checked) {
            updatedWbsItems.push(wbsItem);
            const tcu = new TrackableChangeUpdate(wbsItem.id, wbsItem.typeId, WbsItem.nameof("isAlternateActive"), wbsItem.isAlternateActive, change.checked);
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
    if (data.fieldName === 'name') {
      this.mepEst.name = this.estimate.name;
      this.sharedEstimateService.updateEstimateName(this.mepEst.id, this.mepEst.name);
      this.transition.updateEstimate();
    }
    else if (data.fieldName === this.fieldNameForAlternateIds) {
      const alternateIds = this.estimate.info.alternateWbsTypeIds ?? [];
      this.estimate.alternateWbsTypeCodes = [];
      alternateIds.forEach(id => {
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
    }
    else {
      this.viewState.viewTableRowsChanged(ViewTableRowsChangedReason.estimate);
      this.transition.updateEstimate();
    }
    // For CM UI RAD only
    // TODO: Delete when Est CM is ready
    const tcu = new TrackableChangeUpdate(
      this.mepEst.id,
      Estimate.typeId,
      data.fieldName,
      data.oldValue,
      this.estimate.getFieldValue(data.fieldName)
    );
    tcu.changeMethod = ChangeMethod.CellEdit;
    const cm = this.changeHelper.toChangeModel(localStorage.getItem('userId'), localStorage.getItem('userName'), tcu);
    this.changeHelper.receiveChange(cm);
  }

  //callbacks from choose box
  isChoosable: IsChoosable = (item: object, fieldName: string): { isChoosableColumn: boolean; canOpenChooser: boolean; isReadOnly: boolean } => {
    const obj = { isChoosableColumn: false, canOpenChooser: false, isReadOnly: false };

    if (item instanceof EstimateItem) {
      const wifn = item.getWbsItemAndFieldName(fieldName);
      if (wifn) {
        obj.isChoosableColumn = true;
        obj.canOpenChooser = wifn.wbsItem != undefined && !(item instanceof EstimateItemParentFooter);
        obj.isReadOnly = item.fieldChangeAllowed(fieldName, ChangeMethod.SelectFromList);
      }
    }

    /* Units are handled by unit-editor
    else if (fieldName.toLowerCase().endsWith('unit'))
        return true;*/

    return obj;
  }

  restoreTotalsPageItem(tpi: TotalsPageItem) {
    this.estimate.totalsPageItems.add(tpi);
    const fieldChangeEvent = {
      id: tpi.id,
      fieldName: FieldPath.nameof<TotalsPageItem>('isDeleted'),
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
      const trackableChangeUpdate = new TrackableChangeUpdate(event.id, TotalsPageItem.typeId, event.fieldName);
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

  /*
  assignTakeoffVariablesList(variableList: Variable[]) {
    this.takeoffCalculatorVariablesList = [];
    this.takeoffCalculatorVariablesList = [...variableList];
  }
*/
  setupTakeoffCalculatorOnEstmateItem(estimateItem: EstimateItem) {

    if (estimateItem && !(estimateItem.isAssemblyHeader || estimateItem.isNormalItem))
      estimateItem = undefined;

    this.takeoffCalculatorEstimateItem = estimateItem;
    if (estimateItem) {
      this.takeoffCalculatorState.prepareForLoad(estimateItem.description, estimateItem.takeoffUnit);
      /*
      this.takeoffCalculatorStatus = TakeoffCalculatorStatus.Loading;
      this.takeoffCalculatorUnitMismatch = false;
      this.takeoffCalculatorFormulaNotFound = false;
      this.takeoffCalculatorErrorMessage = undefined;
      */
      this.getFormulaFromEstItem(estimateItem).subscribe(
        formula => {
          try {
            if (!formula) {
              formula = this.createAutoFormulaFromEstItem(estimateItem);

              if (formula)
                this.takeoffCalculatorState.autoFormulaLoaded = true;
              else if (estimateItem.isAssemblyHeader || estimateItem.isAssemblyMember) {
                this.takeoffCalculatorState.formulaNotFound = true;
                this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
                this.takeoffCalculatorState.errorArgs = [];
                this.takeoffCalculatorState.errorArgs.push(estimateItem.description);
              }
            }

            if (formula) {
              this.takeoffCalculatorState.formulaLoaded(formula);
              if (formula.variables)
                this.takeoffCalculatorValues = formula.variables.map(
                  (v) => new VariableValue(v.name, v.initialValue ?? 0, v.unit)
                );

              this.assemblyMemberCalculationResults = [];
              if (estimateItem.isAssemblyHeader) {
                this.takeoffCalculatorState.isAssemblyHeader = true;
                estimateItem.childItems.forEach((member) =>
                  this.assemblyMemberCalculationResults.push(
                    new FormulaResult(member.id, member.description, 0, member.takeoffUnit)
                  )
                );
              }

              this.calculateQuantityResult(this.takeoffCalculatorValues);
            }
          } catch (error) {
            TwineException.logException(error);
          }
        },
        () => {
          // Um, passing undefined will cause formulaLoaded to throw error. Is it the right way for SURE?
          // TODO: Uncomment to revise the logic
          //this.takeoffCalculatorState.formulaLoaded(undefined);
          console.log('*** TODO: Revise logic here');
          /*
        this.loadAutoFormulaOnFormulaLoadFail(estimateItem);
        this.takeoffCalculatorStatus = TakeoffCalculatorStatus.None;
        */
        }
      );
    } else {
      this.takeoffCalculatorState.clear();
      this.takeoffCalculatorValues = [];
      /*
      this.takeoffCalculatorEstimateItem = undefined;
      this.takeoffCalculatorResult.unit = "";
      this.takeoffCalculatorValues = [];
      this.takeoffCalculatorVariablesList = [];
      */
    }
  }
  /*
  loadAutoFormulaOnFormulaLoadFail(estimateItem: EstimateItem) {
    let autoFormula = this.formulaEngineManager.createAutoFormulaFromEstItem(estimateItem);
    this.takeoffCalculatorResult.unit = autoFormula.unit;
    this.takeoffCalculatorValues = autoFormula.variables.map(v => new FormulaEngineVariableValue(v.name, v.unit, v.default));
    this.takeoffCalculatorVariablesList = autoFormula.variables;
    this.takeoffCalculatorFormulaNotFound = true;
  }
*/
  onAdd(result: number) {
    this.onAddOrSubtract(result, false);
  }

  onSubtract(result: number) {
    this.onAddOrSubtract(result, true);
  }

  onAddOrSubtract(resultValue: number, subtract: boolean) {
    const estimateItem = this.takeoffCalculatorEstimateItem;
    if (!estimateItem) {
      return;
    }
    const result = this.takeoffCalculatorState.result;

    try {
      // this is mainly for easy testing, and a future where we might allow a user to type in result directly...
      if (result.value !== resultValue)
        result.value = resultValue;

      this.estimateDataAccess.batchUpdateBegin();
      this.undoRedoStack.startBlock(
        this.uiContext,
        ChangeType.Update,
        subtract ? ChangeMethod.SubtractQuantity : ChangeMethod.AddQuantity
      );

      let value = result.value;
      let unit = result.unit;
      const changeMethod = subtract ? ChangeMethod.SubtractQuantity : ChangeMethod.AddQuantity;

      this.updateItemTakeoffQty(estimateItem, value, unit, changeMethod);

      if (estimateItem.isAssemblyHeader) {
        const memberResults = this.assemblyMemberCalculationResults;
        for (let index = 0; index < estimateItem.childItems.length; ++index) {
          value = memberResults[index].value;
          unit = memberResults[index].unit;
          this.updateItemTakeoffQty(estimateItem.childItems[index], value, unit, changeMethod);
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      this.undoRedoStack.endBlock();
      this.estimateDataAccess.batchUpdateEnd(() => { });
    }
  }

  updateItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    changeMethod: ChangeMethod
  ) {
    if (resultValue) {
      const fieldName = EstimateItem.nameof("takeoffQuantity");
      const isSubtract = changeMethod === ChangeMethod.SubtractQuantity;
      const passType = isSubtract ? PassType.Subtract : PassType.Add;
      let newValue: number;
      // EstimateItem.initialize sets takeoffQuantity already
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const convertedValue = this.doUnitConversion(resultValue, resultUnit, estimateItem.takeoffUnit);

      if (isSubtract) {
        newValue = takeoffQuantity - convertedValue;
      } else {
        newValue = takeoffQuantity + convertedValue;
      }
      const oldValue = estimateItem.getFieldValue(fieldName);
      estimateItem.setFieldValue(fieldName, newValue);

      const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
      trackableChangeUpdate.changeMethod = changeMethod;
      const pass = new Pass(passType);
      pass.result = new PassValue("", this.takeoffCalculatorState.result.unit, this.takeoffCalculatorState.result.value)
      this.takeoffCalculatorState.values.forEach(value => {
        pass.values.push(new PassValue(value.name, value.unit, value.value));
      });

      trackableChangeUpdate.fromValues["pass"] = pass;

      this.viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, this.uiContext);
      /*
      //TODO:
            const passTable = estimateItem.passTable ?? new PassTable();
            const pass = passTable.createNewPass(this.TakeoffCalculatorValues);
            pass.type = isSubtract ? PassType.Subtract: PassType.Add;
            pass.result = new FormulaEngineVariableValue(result.name, result.unit, result.value);
            pass.values = this.TakeoffCalculatorValues;
            passTable.passes.push(pass);
            estimateDataAccess.updateItem(estimateItem.typeId, estimateItem, EstimateItem.nameof('passTable'), {}, changeMethod);
      */
    }
  }

  onTakeoffCalculatorValueChange(event: { name: string; value: number; otherFieldsHasError: boolean }) {
    const changed = this.updateCalculatorValueChange(
      this.takeoffCalculatorValues,
      this.takeoffCalculatorState.variablesList,
      event.name,
      event.value
    );

    if (changed) {
      this.isTakeoffCalcValueChanged = true;
    }
    if (this.isTakeoffCalcValueChanged && !event.otherFieldsHasError) {
      this.calculateQuantityResult(this.takeoffCalculatorValues);
    }
  }

  updateCalculatorValueChange(values: VariableValue[], variables: Variable[], name: string, value: number): boolean {
    let changed = false;
    const existingValue = values.firstOrDefault((v) => v.name === name);

    if (existingValue) {
      if (existingValue.value !== value) {
        existingValue.value = value;
        changed = true;
      }
    } else {
      const variable = variables.firstOrDefault((v) => v.name === name);
      if (variable) {
        values.push(new VariableValue(variable.name, value, variable.unit));
        changed = true;
      }
    }
    return changed;
  }

  doUnitConversion(value: number, fromUnit: string, toUnit: string): number {
    let result: number;

    result = value;
    if (fromUnit !== toUnit) {
      const unitWithCodeFrom = this.unitByCodeRepository.getByKey(fromUnit);
      const unitWithCodeTo = this.unitByCodeRepository.getByKey(toUnit);

      if (UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo))
        result = UnitWithCode.convertTo(value, unitWithCodeFrom, unitWithCodeTo);
      else {
        // TODO: display an error to the user
      }
    }

    return result;
  }

  canConvertUnits(fromUnit: string, toUnit: string): boolean {
    let convertible = true;
    if (fromUnit !== toUnit) {
      const unitWithCodeFrom = this.unitByCodeRepository.getByKey(fromUnit);
      const unitWithCodeTo = this.unitByCodeRepository.getByKey(toUnit);

      convertible = UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo);
    }

    return convertible;
  }

  calculateQuantityResult(values: VariableValue[]) {
    if (!this.takeoffCalculatorEstimateItem) {
      return;
    }
    if (values) {
      this.takeoffCalculatorState.clearErrorMessage();
      this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
      this.getFormulasFromRepository(this.takeoffCalculatorEstimateItem).subscribe(
        (formulas) => {
          this.checkForDeletedMemberItemFormula(formulas, values);
        },
        // tslint:disable-next-line: no-unused-expression
        error => {
          this.takeoffCalculatorState.setErrorMessage(JSON.stringify(error));
          this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        }
      );
    }
  }

  doCalculateQuantityResult(formulas: Formula[], values: VariableValue[]) {
    this.ensureFormulas(formulas);
    this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
    this.takeoffCalculatorState.calculateQuantityResult(
      formulas,
      values,
      this.assemblyMemberCalculationResults,
      (unit: string) => this.unitByCodeRepository.getByKey(unit)
    );
    this.isTakeoffCalcValueChanged = false;
  }

  ensureFormulas(formulas: Formula[]) {
    formulas.forEach((formula, index) => {
      if (!formula) {
        const item =
          index === 0 ? this.takeoffCalculatorEstimateItem : this.takeoffCalculatorEstimateItem.childItems[index - 1];
        formulas[index] = this.createAutoFormulaFromEstItem(item);
      }
    });
  }

  createAutoFormulaFromEstItem(estimateItem: EstimateItem): Formula {
    let formula: Formula = undefined;
    if (!estimateItem.isAssemblyHeader && !estimateItem.isAssemblyMember) {
      const unitTypeNameOfNumber = this.translation.translate('units.unitType.number');
      formula = FormulaTools.createAutoFormula(
        estimateItem.takeoffUnit,
        (code: string) => this.unitByCodeRepository.getByKey(code),
        unitTypeNameOfNumber
      );
    }
    return formula;
  }

  private getFormulaFromEstItem(estimateItem: EstimateItem): Observable<Formula> {
    let result: Observable<Formula>;

    if (estimateItem.formulaId) {
      result = this.formulaRepository.getById(estimateItem.formulaId);
    } else if (estimateItem.isAssemblyMember) {
      result = this.assemblyFormulaRepository.getAssemblyMemberFormulaById(
        estimateItem.assemblyHeaderId,
        estimateItem.assemblyMemberId
      );
    } else if (estimateItem.isAssemblyHeader) {
      result = this.assemblyFormulaRepository.getAssemblyFormulaById(estimateItem.assemblyHeaderId);
    } else {
      const formula = this.createAutoFormulaFromEstItem(estimateItem);
      result = of(formula);
    }
    return result;
  }

  getFormulasFromRepository(estimateItem: EstimateItem): Observable<Formula[]> {
    const getFormulas$: Observable<Formula>[] = [];
    let getFormula$ = this.getFormulaFromEstItem(estimateItem);

    getFormulas$.push(getFormula$);

    if (estimateItem.isAssemblyHeader) {
      estimateItem.childItems.forEach((member) => {
        getFormula$ = this.getFormulaFromEstItem(member);
        getFormulas$.push(getFormula$);
      });
    }

    const observable = forkJoin(getFormulas$);

    return observable;
  }

  setEstimateItemFieldInfoDisplayCategories() {
    if (this.transition) {
      this.estimateItemFieldInfoDisplayCategories = this.transition.getFieldDisplayCategories(TypeId.EstimateItem);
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
          this.changeHistorySelectionChanged()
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
    if (
      this.isChoosable &&
      this.wbsChooser.getChooseBoxData &&
      this.isChoosable(item, fieldName).canOpenChooser
    ) {
      //event.preventDefault();
      //event.stopPropagation();

      //get data to display in the choose box from the spreadsheet owner
      const chooseBoxData = this.wbsChooser.getChooseBoxData(item, fieldName, value);

      //initialize the choose box
      this.chooseBox.initialize(chooseBoxData, true);
      this.chooseModal.show();
    }
  }

  chooserClose(confirmClicked: boolean = false) {
    this.chooseModal.hide();
    this.viewState.setFocusOnGrid();
    if (confirmClicked && this.wbsChooser.wbsTypeChoosing && this.alternateUsesWbsType(this.wbsChooser.wbsTypeChoosing.id)) {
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
  /*
    openItemExplorerOld(rowIndex: number) {
      if (this.itemExplorerDialog) {
        this.itemExplorerDialog.show();
      }
      const row = this.viewState.getRowAtIndex(rowIndex);

      if (ViewRow.isDataItemRow(row)) {
        this.estimateItemBeingEdited = row.dataItem as EstimateItem;
        if (this.estimateItemBeingEdited && this.estimateItemBeingEdited.estimate) {
          const estimateItem = this.estimateItemBeingEdited.clone(undefined, true);

          // the item is competely ready, now assign it to the input
          this.estimateItemForItemExplorer = estimateItem;
        }
      }
    }

    hideItemExplorerOld(estimateItem: EstimateItem) {
      if (this.itemExplorerDialog) {
        if (estimateItem) {
          this.processEstimateItem(estimateItem, false);
        }
        this.itemExplorerDialog.hide();
      }
    }
  */
  /* Uncomment when ready to work
  estimateItemChangesEffectTotalsPage(oldItem: EstimateItem, newItem: EstimateItem): boolean {
      // TODO !!!
      return true;
  }*/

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
        modalAdapter.confirmClicked(event);
      }
      else {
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
  /*
    repricedItemDetails(updatedItemInfo: { noOfItemsRepriced: number, noOfItemsSelected: number }) {
      if (this.snackbarService) {
        const message = this.translation.translate<string>('estimates.snackbar.estimateItemsUpdated', {
          changedCount: updatedItemInfo.noOfItemsRepriced,
          selectedCount: updatedItemInfo.noOfItemsSelected,
        });
        this.snackbarService.show(
          'twineworkspace-estimates',
          SnackbarEntryMessageType.Success,
          message,
          SnackbarEntryActionType.None
        );
      }
    }

    hideRepriceDialog(event: { estimateItems: EstimateItem[]; repricedItemIds: string[]; selectedItemIds: string[]; toShowSnackBar:boolean; selectedFields: string[] }) {
      if(this.repriceDialog){
        event.repricedItemIds.forEach(repricedItemId => {
          let estimateItem = event.estimateItems.firstOrDefault((x) => x.id === repricedItemId);
          if (estimateItem) {
            this.estimateItemBeingEdited = this.estimateItemBeingRepriced.firstOrDefault((x) => x.id === estimateItem.id);
            this.processEstimateItem(estimateItem, true);
          }
        });
        this.estimateItemsForRepricing = [];
        this.repriceDialog.hide();
        if(event.toShowSnackBar){
          this.repricedItemDetails({
            noOfItemsRepriced: event.repricedItemIds.length,
            noOfItemsSelected: event.selectedItemIds.length,
          });

          if (!this.userAppData.value)
            this.userAppData.value = {
              addItemsToEstimateBrowser: undefined,
              settings: {},
              repriceEstimateItemsSelections: [],
            };
          if(!this.userAppData.value.repriceEstimateItemsSelections) {
            this.userAppData.value.repriceEstimateItemsSelections = [];
          }
          this.userAppData.value.repriceEstimateItemsSelections[this.estimate.id] = event.selectedFields;
          this.selectedFields = event.selectedFields;
          this.applicationSettingsFacade.saveUserAppSettings(this.userAppData.toDto());
        }
      }
      if(this.selectedFields) {
        this.selectedFields = [...this.selectedFields];
        this.repriceItemDisplayCategories = [...this.repriceItemDisplayCategories];
      }
    }

    private processEstimateItem(estimateItem: EstimateItem, isRepricing: boolean) {
      estimateItem.ensureUnassignedWbsItems();
      this.estimateItemBeingEdited.ensureUnassignedWbsItems();

      // Commented w/ estimateItemChangesEffectTotalsPage
      //const calculateTotalsPage = this.estimateItemChangesEffectTotalsPage(this.estimateItemBeingEdited, estimateItem);
      // Assemble an UndoableChanges object for this editing session
      const changeMethod = isRepricing ? ChangeMethod.Reprice : ChangeMethod.Edit;
      const tcu = this.estimateItemBeingEdited.getTrackableChangeUpdate(estimateItem, changeMethod);
      if (Object.keys(tcu.fromValues).length == 0) {
        // Nothing changed, bail out
        return;
      }
      this.undoRedoStack.addChange(tcu, this.uiContext);
      const tcuToChangeHappened = cloneDeep(tcu);
      this.trackableChangeHappened(tcuToChangeHappened);

      estimateItem.clone(this.estimateItemBeingEdited, true);
      // Commented out to avoid race condition, will pass tcu to updateItem near the end
      //this.estimateDataAccess.trackableChangeUpdate = tcu;
      // Check WBS changes
      // const key = Object.keys(tcu.fromValues).firstOrDefault(k => k.startsWith(EstimateItem.nameof("wbsItemsByCode")));
      // if (key) {
      //   this.estimateDataAccess.wbsChangeCodeName = key;
      // }
      this.estimateDataAccess.updateItem(estimateItem.typeId, estimateItem, '', tcu, changeMethod);

      //if (calculateTotalsPage)
      this.estimateViewRecManager.calculateTotalsPage();
    }
  */
  get editEstimateDialogStyle(): { [key: string]: string } {
    return { width: '1277px', left: 'calc(50% - 649px)', height: '760px', top: 'calc(50% - 380px)' }; //576
  }

  get repriceModalStyle(): { [key: string]: string } {
    const style = { width: '600px', left: 'calc(50% - 300px)' };
    return style;
  }

  get chooseModalStyle(): { [key: string]: string } {
    //let style = { width: '500px', left: 'calc(50% - 250px)', height: '50%' };
    const style = { width: '500px', left: 'calc(50% - 250px)', height: 'auto' };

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
      this.queryReprice(true)
      //this.spreadsheet.updateMenuForSelection();
      // this.isClipboardDeleteDisabled = !this.queryDelete();
      // this.isClipboardCutDisabled = !this.queryClipboardCut();
      // this.isClipboardCopyDisabled = !this.queryClipboardCopy();
      // this.isClipboardPasteDisabled = !this.queryClipboardPaste();
      // this.updateToolbarButtonTooltips(this.viewState.getSelection());
    }, 1);
  }

  spreadSheetClipboardChanged() {
    setTimeout(() => {
      //this.spreadsheet.updateMenuForSelection();
      this.queryClipboardPaste(true);
    }, 1);
  }

  gridCellClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) { }

  gridCellDblClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) {
    const row = this.viewState.getRowAtIndex(event.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(event.columnIndex);

    if (
      row &&
      columnInfo &&
      this.isChoosable &&
      this.isChoosable(row.dataItem, columnInfo.fieldName).canOpenChooser
    )
      this.openChooseBox(event.rowIndex, event.columnIndex, 'm');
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
  /*
  checkForDelete() {
    this.totalsPageItemList = [];
    this.applyToMarkupReferencedItems = [];
    let canDelete = true;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));
        if (rows.length > 0) {
            const row = rows[0];
            if (row.dataItem instanceof TotalsPageRowItem) {
              this.totalsPageItemList = this.estimate.totalsPageItems.getAll();
                rows.forEach(row => {
                    const tpRowItem = row.dataItem as TotalsPageRowItem;
                    const isUsed = this.checkForInuse(tpRowItem.totalsPageItem);
                    if (isUsed) {
                      canDelete = false;
                      this.applyToMarkupReferencedItems.push(isUsed);
                    }
                });
            }
        }
    }
    if (canDelete) {
      this.clipboardDelete();
    } else {
      this.commandName = commandNames.Delete;
      this.showTotalsPageConfirmationModal();
    }
  }

  checkForCut() {
    this.referredItemsForCut.clear();
    this.totalsPageItemList = [];
    this.applyToMarkupReferencedItems = [];
    let canCut = true;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));
        if (rows.length > 0) {
            const row = rows[0];
            if (row.dataItem instanceof TotalsPageRowItem) {
              this.totalsPageItemList = this.estimate.totalsPageItems.getAll();
                rows.forEach(row => {
                    const tpRowItem = row.dataItem as TotalsPageRowItem;
                    this.totalsPageItemList.forEach(tp => {
                     if((tpRowItem.totalsPageItem.id === tp.applyToMarkupsAndTotals[0]) && (tp.active)) {
                      canCut = false;
                        if(this.referredItemsForCut.has(tpRowItem.totalsPageItem.id)) {
                          const obj = this.referredItemsForCut.get(tpRowItem.totalsPageItem.id);
                          this.referredItemsForCut.set(tpRowItem.totalsPageItem.id, [...obj,  tp]);
                        } else {
                          this.referredItemsForCut.set(tpRowItem.totalsPageItem.id, [tp]);
                        }
                    }
                  });
                });
            }
        }
    }
    if (canCut) {
      this.executeClipboardCut();
    } else {
      this.commandName = commandNames.Cut;
      this.showTotalsPageConfirmationModal();
    }
  }

  checkForInuse(totalsPageItem: TotalsPageItem) {
    const isUsed = totalsPageItem && this.totalsPageItemList.firstOrDefault(tp => tp.active && (tp.applyToMarkupsAndTotals[0] === totalsPageItem.id));
      if (isUsed) {
        return isUsed;
      }
  }

*/
  gridClipboardChanged() {
    this.spreadSheetClipboardChanged();
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    if (event.key.length === 1) {
      const keyCharacter = event.key.toUpperCase();
      switch (keyCharacter) {
        case 'C':
          event.preventDefault();
          this.executeClipboardCopy();
          break;

        case 'V':
          event.preventDefault();
          this.executeClipboardPaste();
          break;

        case 'X':
          event.preventDefault();
          this.executeClipboardCut();
          break;

        case 'D':
          event.preventDefault();
          this.executeFilldown();
          break;

        case 'Z':
          event.preventDefault();
          this.executeUndo();
          break;

        case 'Y':
          event.preventDefault();
          this.executeRedo();
          break;

        case 'F':
          event.preventDefault();
          this.executeCommand(FindCommandNames.Find);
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
          }
          else {
            this.executeCommand(FindCommandNames.FindNext);
          }
          break;
        case KeyboardEventKey.F2:
          const selection = this.viewState.getSelection();
          if (selection.isSingleCell)
            this.openChooseBox(selection.range.row1, selection.range.column1, 'k');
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

  findTextOnKeyUp(event: KeyboardEvent) {
    const key = event.key;
    const shift = event.shiftKey;

    switch (key) {
      case KeyboardEventKey.F3:
      case KeyboardEventKey.Enter:
        if (shift) {
          this.executeCommand(FindCommandNames.FindPrevious)
        } else {
          this.executeCommand(FindCommandNames.FindNext)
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

  /*
  toggleFind() {
    this.toolbarHelper.findIsExpanded = !this.toolbarHelper.findIsExpanded;
    if (this.toolbarHelper.findIsExpanded) {
      this.openFind();
    }
  }

  openFind() {
    this.toolbarHelper.findIsExpanded = true;
    if (this.toolbarHelper.findIsExpanded) {
      setTimeout(() => {
        const input = this.findTextInput?.input?.nativeElement;
        if (input)
          input.focus();
      }, 1);
    }
  }

  closeFind() {
    this.toolbarHelper.findIsExpanded = false;
    this.setFocusOnCell(0, 0);
  }

  getSpreadSelection(sel: { row: number, col: number }): boolean {
    const range = this.spreadsheet?.flexGrid?.selection;

    if (range) {
      sel.row = range.row;
      sel.col = range.col;
      return true;
    }

    return false;
  }

  selectCell(row: number, col: number) {
    const range = new CellRange(row, col);
    const cell = this.spreadsheet?.flexGrid?.select(range, true);
  }

  setFocusOnCell(row: number, col: number) {
    const cell = this.spreadsheet?.flexGrid?.cells?.getCellElement(row, col);
    if (cell) {
      cell.focus();
    }
  }

  setFocusOnSelectedCell() {
    const sel = { row: 0, col: 0 };
    this.getSpreadSelection(sel);
    this.setFocusOnCell(sel.row, sel.col);
  }

  findTextIn(findIn: string, textToFind: string): boolean {
    if (!this.toolbarHelper.findMatchCase) {
      findIn = findIn.toLowerCase();
    }

    // for case-insensitive, textToFind must already have been converted to lower case when passed in (for efficiency)
    const ix = findIn.indexOf(textToFind);

    if (!this.toolbarHelper.findMatchWholeWord)
      return ix >= 0;

    if (ix < 0)
      return false;

    //whole word
    const lengthOfFind = textToFind.length;
    const lengthOfFindIn = findIn.length;
    const before = ix === 0 || !findIn[ix - 1].isAlphaNumeric();
    const after = ix + lengthOfFind === lengthOfFindIn || !findIn[ix + lengthOfFind].isAlphaNumeric();
    return before && after;
  }

  isRowVisible(row: number): boolean {
    return this.spreadsheet.flexGrid.rows[row].isVisible;
  }

  getCellText(row: number, col: number): string {
    let text = "";
    const flex = this.spreadsheet.flexGrid;
    const panel = flex.cells;
    const column = panel.columns[col];
    if (column.renderSize <= 0 || panel.cellType !== CellType.Cell)
      return text;

    const gridrow = panel.rows[row];
    const ci = this.spreadsheet.gridColumns[col];

    text = this.spreadsheet.viewState.getFormattedGridText(gridrow, ci);

    return text;
  }

  findPrevious() {
    this.toolbarHelper.findIsExpanded = true;

    let textToFind = this.toolbarHelper.findLogic.value;
    if (!textToFind)
      return;

    if (!this.toolbarHelper.findMatchCase)
      textToFind = textToFind.toLowerCase();

    const sel = { row: 0, col: 0 };
    this.getSpreadSelection(sel);
    const nRows = this.spreadsheet.flexGrid.rows.length;
    const nCols = this.spreadsheet.flexGrid.columns.length;
    let r = sel.row;
    let c = sel.col - 1;
    let found = false;

    // search from selection to top left cell
    while (r >= 0) {
      if (!this.isRowVisible(r)) {
        --r;
        c = nCols - 1;
        continue;
      }

      while (c >= 0) {
        //let value = this.spreadsheet?.flexGrid?.getCellData(r, c, true);  //this doesn't work at all
        //const cell = this.spreadsheet?.flexGrid?.cells?.getCellElement(r, c);  //this doesn't work for cells that are scrolled off the screen
        // if (cell) {
        //   const value = cell.innerText;
        const text = this.getCellText(r, c);
        if (text) {
          if (this.findTextIn(text, textToFind)) {
            found = true;
            break;
          }
        }
        --c;
      }

      if (found) {
        break;
      }

      --r;
      c = nCols - 1;
    }

    if (!found) {
      //search from bottom up to selection
      r = nRows - 1;
      c = nCols - 1;
      let done = false;

      while (r >= sel.row) {
        if (!this.isRowVisible(r)) {
          --r;
          c = nCols - 1;
          continue;
        }

        while (c >= 0) {
          const text = this.getCellText(r, c);
          if (text) {
            if (this.findTextIn(text, textToFind)) {
              found = true;
              break;
            }
          }

          if (r == sel.row && c == sel.col) {
            done = true;
            break;
          }
          --c;
        }

        if (found || done) {
          break;
        }

        --r;
        c = nCols - 1;
      }
    }

    if (found) {
      this.selectCell(r, c);
      //this.setFocusOnCell(r, c);
    }
  }

  findNext() {
    this.toolbarHelper.findIsExpanded = true;

    let textToFind = this.toolbarHelper.findLogic.value;
    if (!textToFind)
      return;

    if (!this.toolbarHelper.findMatchCase)
      textToFind = textToFind.toLowerCase();

    const sel = { row: 0, col: 0 };
    this.getSpreadSelection(sel);
    const nRows = this.spreadsheet.flexGrid.rows.length;
    const nCols = this.spreadsheet.flexGrid.columns.length;
    let r = sel.row;
    let c = sel.col + 1;
    let found = false;

    // search from selection to bottom right cell
    while (r < nRows) {
      if (!this.isRowVisible(r)) {
        ++r;
        c = 0;
        continue;
      }

      while (c < nCols) {
        const text = this.getCellText(r, c);
        if (text) {
          if (this.findTextIn(text, textToFind)) {
            found = true;
            break;
          }
        }
        ++c;
      }

      if (found) {
        break;
      }

      ++r;
      c = 0;
    }

    if (!found) {
      //search from top down to selection
      r = 0;
      c = 0;
      let done = false;

      while (r <= sel.row) {
        if (!this.isRowVisible(r)) {
          ++r;
          c = 0;
          continue;
        }

        while (c < nCols) {
          const text = this.getCellText(r, c);
          if (text) {
            if (this.findTextIn(text, textToFind)) {
              found = true;
              break;
            }
          }

          if (r == sel.row && c == sel.col) {
            done = true;
            break;
          }
          ++c;
        }

        if (found || done) {
          break;
        }

        ++r;
        c = 0;
      }
    }

    if (found) {
      this.selectCell(r, c);
      //this.setFocusOnCell(r, c);
    }
  }
*/
  checkForDeletedMemberItemFormula(formulas: Formula[], values: VariableValue[]) {
    this.takeoffCalculatorState.formulaNotFound = false;
    this.takeoffCalculatorState.errorArgs = [];

    const index = formulas.findIndex((item) => item === undefined);
    if (index > -1) {
      if (this.takeoffCalculatorEstimateItem.isAssemblyHeader || this.takeoffCalculatorEstimateItem.isAssemblyMember) {
        this.takeoffCalculatorState.formulaNotFound = true;
      }
      formulas.forEach((formula, i) => {
        if (!formula) {
          this.takeoffCalculatorState.errorArgs?.push(
            this.takeoffCalculatorEstimateItem.childItems[i - 1]?.description
          );
        }
      });
      formulas = formulas.filter((item) => item !== undefined);
    }
    this.doCalculateQuantityResult(formulas, values);
  }

  show2DTakeoffPopup(variablesList: Variable[]) {
    const sourceInfo = this.get2DTakeoffModelInfo(variablesList);
    const data = { sourceInfo: sourceInfo, translationKeyPath: "estimates.estimate.2DTakeoffPopup.", popupMessage: this.translation.translate("estimates.estimate.2DTakeoffPopup.popupDescription") };
    this.selectDialogComponent.init(data);
    this.selectModal.show();
  }

  get2DTakeoffModelInfo(variablesList: Variable[]): SourceInfo {
    const takeoffToolsList = this.loadTakeoffTools();
    const estimateItem: EstimateItem = this.viewState.getActiveViewRec() as EstimateItem;
    const sourceInfo = new SourceInfo();
    sourceInfo.sourceId = estimateItem.id;
    sourceInfo.sourceName = estimateItem.description;
    sourceInfo.itemsSourceList = [{ dropdownName: 'dimensionVariables', dropdownList: variablesList }, { dropdownName: 'takeoffTool', dropdownList: takeoffToolsList }];
    sourceInfo.sourceItemCode = estimateItem.code;
    sourceInfo.sourceItemDescription = estimateItem.description;
    return sourceInfo;
  }

  get selectModalStyle(): { [key: string]: string } {
    return { width: '600px', left: 'calc(50% - 305px)', minheight: '484px', height: 'auto', top: 'calc(50% - 245px)' };
  }

  selectPopupApplyClicked(event: selectionInfo) {
    const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "selectModal");
    if (modalAdapter) {
      modalAdapter.confirmClicked(event);
      const url = this.router.serializeUrl(this.router.createUrlTree(['/drawings'], {}));
      const opened = window.open(url, '_blank');

      if (opened) {
        modalAdapter.hide();
      }
    }
  }

  loadTakeoffTools(): any[] {
    let takeoffToolsList = [];
    let item: { id: string, name: string } = { id: Guid.create().toString(), name: this.translation.translate('estimates.estimate.2DTakeoffPopup.takeoffTools.area') };
    takeoffToolsList.push(item);

    item = { id: Guid.create().toString(), name: this.translation.translate('estimates.estimate.2DTakeoffPopup.takeoffTools.length') };
    takeoffToolsList.push(item);

    item = { id: Guid.create().toString(), name: this.translation.translate('estimates.estimate.2DTakeoffPopup.takeoffTools.count') };
    takeoffToolsList.push(item);

    return takeoffToolsList;
  }

  //changeHelper: EstimateChangeHelper = new EstimateChangeHelper(this.translation);
  private changeSubject: Subscription;
  //private changeTimerId: number = 0;
}
/*
export enum commandNames {
  Cut = 'Cut',
  Delete = 'Delete',
}
*/
