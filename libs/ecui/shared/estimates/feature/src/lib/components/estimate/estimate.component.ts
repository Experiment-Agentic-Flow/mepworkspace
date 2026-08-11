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
  signal,
  computed,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { cloneDeep } from 'lodash';
import { VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto, CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import {
  EstimateItemService,
  MEPEstimateDto,
  EstimateService,
  AddEstimateTakeoffItem,
  SharedEstimateService,
  EstimatesFacade,
  EstimateItemHistoryService,
  EstimateTotalsService,
  EstimateItemsFacade,
  EstimateInfoSectionWbs,
  EstimateInfoSectionJobEstimate,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { distinctUntilChanged, filter, takeUntil, debounceTime, take } from 'rxjs/operators';
import { Subject, forkJoin, Subscription, Observable, of } from 'rxjs';
import {
  FindCommandExecuter,
  ModifyCellsComponent,
  SpreadsheetComponent,
} from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { GridOptionsPopupComponent, ContextMenu } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { GridOptions, UserAppSettingsGridSettings, UserAppSettingsViews } from '@hcworkspace/ecui/ui-common-model';
import { Transition } from './view/transition';
import { EstimateItemCombineLikeItemsLoader } from './services/estimateitem-combine-like-items-loader';
import { TranslocoService } from '@jsverse/transloco';
import { EmptyStateData, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { ToolbarHelper, ToolbarItem } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import {
  WbsTypeClients,
  WbsEstimateIntersectDto,
  WbsLoadSaveService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

import { WbsHierarchy as WbsHierarchyVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UnitCustomEditor } from '@hcworkspace/ecui/shared/spreadsheet/feature';

import {
  DisplayCategory,
  FieldPath,
  RepositoryByKey,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TranslationLanguageChanged,
  TrackableChangeUpdate,
  ValuesProvider,
  TrackableChange,
  FieldUtils,
  UndoRedoStack,
  MultiWindowManager,
  ErrorMessageUtils,
} from '@hcworkspace/ecui/utils-common';
import {
  ConditionCriteria,
  ConditionInfo,
  DataType,
  ChangeType,
  ChangeMethod,
  FieldInfoBase,
} from '@hcworkspace/ecui/utils-common-model';
import {
  BsSimpleModalComponent,
  ChooseBoxComponent,
  FindCommandNames,
  FindState,
  IsChoosable,
  PanelToolbarItem,
  TitleBarMode,
  TitleBarService,
} from '@hcworkspace/ecui/ui-common';
import { EstimateFilterValuesProvider } from './estimate-filtervaluesprovider/estimate-filter-values-provider';
import { ProjectViewService, ProjectViewDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { EstimateItemHelper } from './helpers/EstimateItemHelper';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AddEstimateItemComponent } from '@hcworkspace/ecui/shared/components';
import { ChooseWbsItemComponent } from '@hcworkspace/ecui/shared/components';
import { SidePanelComponent } from '@hcworkspace/ecui/ui-common';
import { BsConfirmModalComponent, ConfirmModalData } from '@hcworkspace/ecui/ui-common';
import { SnackbarService } from '@hcworkspace/ecui/ui-common';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '@hcworkspace/ecui/ui-common';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common';
import { MoreKeys } from '@hcworkspace/ecui/ui-common';
import { FormulaEngineService } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import {
  CommandRouter,
  KeyboardEventKey,
  PanelToolbarHelper,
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
  ViewPopupComponent,
  TextInputComponent,
} from '@hcworkspace/ecui/ui-common';
import { SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
import { UnitsFacade, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Estimate, EstimateInfo, EstimateInfoSections } from '../../data/estimate';
import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentFooter,
  EstimateItemParentHeader,
} from '../../data/estimate-item';
import { TotalsPageItem, TotalsPageItemCalculatedValue } from '../../data/totalspageitem';
import { ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { ViewInfoLoader } from '../../views/view-info-loader';
import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totals-page-row-item';
import { ViewSelection } from '@hcworkspace/ecui/ui-common';
import { EstimateFieldsLoader } from '../../data/EstimateFieldsLoader';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';
import { EstimateDataAccess } from '../../services/estimate-data-access';
import { EstimateViewRecManager } from '../../data/EstimateViewRecManager';
import { EstimateChangeNotifier } from '../../services/estimate-change-notifier.service';

import { TypeId } from '../../data/TypeId';
import { UnitRepository, UnitService } from '@hcworkspace/ecui/shared/units/data-access';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { EstimateItemCommandExecuter } from './services/estimateitem-commandexecuter';
import { EstimateItemsSpreadsheetRowCellCommandExecuter } from './services/estimateitems-spreadsheetrowcell-commandexecuter';
import { TotalsPageItemsSpreadsheetRowCellCommandExecuter } from './services/totalspageitems-spreadsheetrowcell-commandexecuter';
import { WbsItemsSpreadsheetRowCellCommandExecuter } from './services/wbsitems-spreadsheetrowcell-commandexecuter';

import { ChipHelper } from './helpers/ChipHelper';
import { HostListener } from '@angular/core';
import { EstimateViewSortOrGroup } from '../../views/EstimateViewSortOrGroup';
import { EstimateStatusBar } from './estimate-statusbar';
import {
  BrowserListItem,
  CostLibraryDto,
  CostLibraryItemService,
  AssemblyFormulaRepository,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostLibrariesFacade, DuplicateImage } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';
import { ManageTotalsPageItemComponent } from './manage-totalspageitem/manage-totalspageitem.component';
import { Pass, PassType } from '../../data/pass';
import { TrackableChangeDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
import { ItemExplorerComponent } from '../item-explorer/item-explorer.component';
import { UserAppDataViewModel } from '@hcworkspace/ecui/ui-common-model';
import { RepriceComponent } from '../reprice/reprice.component';
import { RepriceDetails } from '../reprice/helpers/reprice-details';
import { WbsClientInfo } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { WbsItem } from '../../data/WbsItem';
import { WbsType } from '../../data/WbsType';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import {
  ContextMenuCommand,
  SelectDialogComponent,
  SpreadsheetRowCellCommandNames,
} from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { selectionInfo } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { EstimateItemCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';

import { DefaultTwineViews } from '../../views/DefaultTwineViews';
import { TablePopupComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import {
  KeyQuantityType,
  KeyQuantityTypeDto,
  KeyQuantityTypeService,
} from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { EstimateAutoCompleteCustomEditor } from './estimate-autocomplete-custom-editor';
import { StateService } from '../../application-services/state.service';
import { TakeoffQuantityChange } from './takeoff-quantity-change';
import { EstimateCommands } from './estimate-commands';
import {
  TakeoffCalculatorComponent,
  TakeoffCalculatorService,
  TakeoffCalculatorMessageKey,
  AddEstimateItemFromTakeoffCalculator,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import {
  LabEqTradeDto,
  LabEqCrewDto,
  LabEqRateTableDto,
  LabEqType,
  LabEqDbDto,
  LabEqRateTableMemberDto,
  ChooseCrewResult,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  ChooseCrewComponent,
  LabEqDataLoader,
  LabEqAllData,
} from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { CostItem } from '../../data/cost-item';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';

import { EstimateWbsItemsChange } from './estimate-wbsitems-change';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalAdapterIds } from './modal-adapter-ids';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimateItemPassModifier } from './estimate-item-pass-modifier';
import { EstimateCommandSpinnerController } from './estimate-command-spinner-controller';
import { LinkedMeasurementsService } from './services/update-from-linked-measurements/linked-measurements.service';
import { EstimateItemDto, LinkedAnnotationQuantitiesChangedData } from '@hcworkspace/ecui/shared/estimates/model';

export enum PtbItemNames {
  estimateInfo = 'estimateInfo',
  estimateWbs = 'estimateWbs',
  groupSort = 'groupSort',
  filter = 'filter',
  takeoffCalculator = 'takeoffCalculator',
  changeHistory = 'changeHistory',
  alternate = 'alternate',
}

// = Old TWINE's PageComponent
@Component({
  selector: 'twine-estimate',
  templateUrl: './estimate.component.html',
  styleUrls: ['./estimate.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {
  estimate: Estimate;
  private unsubscribe = new Subject<void>();
  private changeSubject: Subscription;
  protected sidePanelHeight = signal(800);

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

  findState: FindState;

  editingWbsInEstimateWbsHierarchyId: string;
  wbsCreateCaller: string;

  modalAdapters: ModalAdapter[] = [];
  modifyCellsModalAdapter: ModalAdapter;
  costLibraries: CostLibraryDto[] = [];
  userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  selectedFields: string[];
  RepriceItemSelections = [];

  wbsTypesForWbsItemGrid: { id: string; name: string; code: string }[] = [];
  selectedWbsTypeIdForWbsItemGrid: string;

  // TWINE's, user's, a project's, and in future, a compony's views
  views: ViewInfo[] = [];
  selectedEstimateViewId: string;
  private readonly estimateIsLoading = signal(false);
  private readonly spinnerController = new EstimateCommandSpinnerController();

  showAddItemScreen: boolean;

  // This flag should be replaced with an actual license check or removed when MEPTW-5613 is handled.
  readonly featureEnableTakeoff2D: boolean = true; // Harcoded until this can be configured behind a license
  featureEnableAlternates: boolean = false;
  protected readonly featureEnableEquipmentFleetTables =
    this.featureFlagsApi.getFlagStatus('Twine_EquipmentFleetTables');
  protected readonly featureTakeoffCalculatorRefactoring = this.featureFlagsApi.getFlagStatus(
    'Twine_TakeoffCalculatorRefactoring'
  );

  includeWbsTableInViewManager: boolean = false;
  includeTotalsByWbsInViewManager: boolean = false;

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
  isCreateWbsSidePanelViewMode = false;
  wbsClientInfo: WbsClientInfo;
  private translationLanguageChanged: TranslationLanguageChanged;
  private rowNumberPrefix: string;

  keyQuantityTypesExist = true;
  keyQuantityTypes: KeyQuantityType[] = [];
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
  // Deleted estimate
  deleted = false;
  estimatesUrl = '/estimates';
  formulaEngineManager: FormulaEngineManager;

  takeoffCalculatorEstimateItem: EstimateItem;
  takeoffCalculatorValues: VariableValue[] = []; // keeps track of values generated from Takeoff calc locally
  estimateItemFieldInfoDisplayCategories: DisplayCategory[] = [];

  @ViewChild('spreadsheet') spreadsheet: SpreadsheetComponent;
  @ViewChild('estimateAddItemPopup') estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem') estimateAddItem: AddEstimateItemComponent;
  @ViewChild('chooseWbsItemDialog') chooseWbsItemDialog: BsComponentModalComponent;
  @ViewChild('chooseWbsItemComponent') chooseWbsItemComponent: ChooseWbsItemComponent;
  @ViewChild('modifyCellsModal') modifyCellsModal: BsComponentModalComponent;
  @ViewChild('modifyCellsComponent') modifyCellsComponent: ModifyCellsComponent;
  @ViewChild('sidePanel') sidePanel: SidePanelComponent;
  @ViewChild('sidePanelContainer', { static: false }) sidePanelContainer: ElementRef;
  @ViewChild('viewModal') viewModal: BsComponentModalComponent;
  @ViewChild('viewPopup') viewPopup: ViewPopupComponent;
  @ViewChild('gridDiv') gridDiv: ElementRef;
  @ViewChild('chipListRow') chipListRow: ElementRef;
  @ViewChild('confirmModal') confirmModal: BsConfirmModalComponent;
  @ViewChild('chooseBoxDialog') chooseBoxDialog: BsComponentModalComponent;
  @ViewChild('chooseBoxComponent') chooseBoxComponent: ChooseBoxComponent;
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
  @ViewChild('updateFromLinkedMeasurementsConfirmModal', { static: true })
  updateFromLinkedMeasurementsConfirmModal: BsConfirmModalComponent;

  private destroying = false;
  attributeWbsTypeIds: string[] = [];

  private viewToChangeToId: string;
  private requestFocusOnFirstVariable = false;

  // For EstimateCanDeactivateGuard
  promptSaveSubject = new EventEmitter<boolean>();
  private deactivating = false;

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn"t select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Panel toolbar
  expandCollapseTitles: string[] = ['Expand', 'Collapse'];
  sidePanelTitle: string;
  sidePanelTitlePrefixes: { [sidePanelName: string]: string } = {};
  selectedPanelToolbarName: string;
  customUnitEditor: UnitCustomEditor;
  selectedRowIsQuantifiable: boolean;
  repriceItemDisplayCategories: DisplayCategory[];

  public estimateStatusBar: EstimateStatusBar;
  public statusbarEntries: ViewColumnInfo[] = [];
  public statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => '';
  projectViews: ProjectViewDto[];
  get undoRedoStack(): UndoRedoStack {
    return this.transition.undoRedoStack;
  }
  private undoRedoActiveEntryChangedSubject: Subscription;

  readonly fieldNameForAlternateIds =
    EstimateInfo.nameof('sections') +
    FieldPath.nameof<EstimateInfoSections>('wbs') +
    '.' +
    FieldPath.nameof<EstimateInfoSectionWbs>('alternateWbsTypeIds');
  readonly fieldNameForAttributeWbsTypeIds =
    EstimateInfo.nameof('sections') +
    FieldPath.nameof<EstimateInfoSections>('wbs') +
    '.' +
    FieldPath.nameof<EstimateInfoSectionWbs>('attributeWbsTypeIds');
  readonly fieldNameForJobSize =
    EstimateInfo.nameof('sections') +
    FieldPath.nameof<EstimateInfoSections>('jobEstimate') +
    '.' +
    FieldPath.nameof<EstimateInfoSectionJobEstimate>('jobSize');
  readonly fieldNameForJobUnit =
    EstimateInfo.nameof('sections') +
    FieldPath.nameof<EstimateInfoSections>('jobEstimate') +
    '.' +
    FieldPath.nameof<EstimateInfoSectionJobEstimate>('jobUnit');

  toolbarItems: ToolbarItem[] = [
    ToolbarItem.createSeparator('separator-1'),

    new ToolbarItem('refresh', 'refresh.svg', SpreadsheetRowCellCommandNames.Refresh, true),
    new ToolbarItem('undo', 'undo.svg', SpreadsheetRowCellCommandNames.Undo, true),
    new ToolbarItem('redo', 'redo.svg', SpreadsheetRowCellCommandNames.Redo, true),

    ToolbarItem.createSeparator('separator-2'),

    new ToolbarItem('addNew', 'addRow.svg', SpreadsheetRowCellCommandNames.AddNew, true),
    new ToolbarItem('cut', 'cut.svg', SpreadsheetRowCellCommandNames.ClipboardCut, true),
    new ToolbarItem('copy', 'copy.svg', SpreadsheetRowCellCommandNames.ClipboardCopy, true),
    new ToolbarItem('paste', 'paste.svg', SpreadsheetRowCellCommandNames.ClipboardPaste, true),
    new ToolbarItem('modifyCells', 'modify_cells.svg', SpreadsheetRowCellCommandNames.ModifyCells, true),

    ToolbarItem.createSeparator('separator-3'),

    new ToolbarItem(
      'combineLikeItems',
      'combine_items.svg',
      SpreadsheetRowCellCommandNames.CombineLikeItems,
      true,
      true
    ).withPressedIcon('combine_items_blue.svg'),
    new ToolbarItem(
      'updateEstimateItemsFromLinkedMeasurements',
      'updateLinked.svg',
      EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements,
      true
    ),
    new ToolbarItem('reprice', 'reprice.svg', EstimateItemCommandNames.RepriceEstimateItem, true),

    ToolbarItem.createSeparator('separator-4'),

    new ToolbarItem('delete', 'delete.svg', SpreadsheetRowCellCommandNames.Delete, true),
  ];

  // Helpers
  readonly chipHelper: ChipHelper;
  readonly panelToolbarHelper: PanelToolbarHelper = new PanelToolbarHelper(this.createPanelToolbarItems());
  readonly toolbarHelper: ToolbarHelper;

  @HostListener('window:focus', ['$event'])
  onFocus(event: FocusEvent): void {
    this.spreadSheetSelectionChanged();
  }

  // Alias so can be refereneces by angular HTML
  public createGroupOrSortHeadingTotals = EstimateViewSortOrGroup.createGroupOrSortHeadingTotals;
  // Debounce subject for loading history from service, to prevent multiple quick successive calls when the selection changes
  // At this moment, every time the selection changes, changeHistorySelectionChanged is called at least 4 times.
  private loadHistorySubject = new Subject<string[]>();
  private readonly isCanvasTabOpening = signal(false);
  takeoffQuantityChange: TakeoffQuantityChange;
  estimateCommands: EstimateCommands;
  estimateWbsItemsChange: EstimateWbsItemsChange;
  estimateDataAccess: EstimateDataAccess;

  private multiWindowManager: MultiWindowManager = inject(MultiWindowManager);
  wbsHierarchyAlternateCandidates: WbsHierarchy[] = [];

  public readonly spinnerLoading = computed(() => {
    // EDA may not be ready yet
    const estimateIsBatchAdding = this.estimateDataAccess?.isBusyAdding() ?? false;

    const value =
      this.estimateIsLoading() ||
      estimateIsBatchAdding ||
      this.isCanvasTabOpening() ||
      this.spinnerController.isSpinnerVisible();

    return value;
  });

  constructor(
    public router: Router,
    private navigationFacade: NavigationFacade,
    public viewState: ViewState,
    public changeHelper: EstimateChangeHelper,
    public viewInfoLoader: ViewInfoLoader,
    private translation: TranslocoService,
    public readonly snackbarService: SnackbarService,
    private readonly estimateService: EstimateService,
    private readonly estimateItemsService: EstimateItemService,
    private readonly estimateTotalsService: EstimateTotalsService,
    private readonly costTypeService: CosttypeService,
    private readonly keyQuantityTypeService: KeyQuantityTypeService,
    private readonly wbsLoadSave: WbsLoadSaveService,
    private labEqDataLoader: LabEqDataLoader,
    private changeDetectionRef: ChangeDetectorRef,
    public transition: Transition,
    private ecNotifier: EstimateChangeNotifier,
    private sharedEstimateService: SharedEstimateService,
    private titleBarService: TitleBarService,
    private readonly formulaRepository: FormulaRepository,
    assemblyFormulaRepository: AssemblyFormulaRepository,
    public readonly clipboard: SpreadsheetClipboard,
    public readonly unitRepository: UnitRepository,
    public readonly unitService: UnitService,
    public projectViewService: ProjectViewService,
    public commandRouter: CommandRouter,
    private readonly estimatesFacade: EstimatesFacade,
    private itemService: CostLibraryItemService,
    private readonly estimateItemHistoryService: EstimateItemHistoryService,
    private costLibraryFacade: CostLibrariesFacade,
    private linkedMeasurementsService: LinkedMeasurementsService,
    private stateService: StateService,
    private readonly estimateItemFacade: EstimateItemsFacade,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private unitsFacade: UnitsFacade,
    private userAppSettingManager: UserAppSettingManager,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    const formulaEngineService = inject(FormulaEngineService);

    this.costLibraryFacade.costLibrariesWithCostCenters();

    this.chipHelper = new ChipHelper(this.viewState);
    this.toolbarHelper = new ToolbarHelper(this.translation, this.toolbarItems);

    this.featureFlagsApi.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagLoaded) => {
      this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
        if (flagLoaded && data != undefined) {
          this.featureEnableAlternates = data.Twine_Alternates ?? false;
          this.panelToolbarItemAlternate.visible = this.featureEnableAlternates;
          this.includeWbsTableInViewManager = false;
          this.includeTotalsByWbsInViewManager = true;
        }
      });
    });

    this.estimateCommands = new EstimateCommands(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.toolbarHelper,
      this.commandRouter
    );

    this.customAutoCompleteEditor = new EstimateAutoCompleteCustomEditor(
      (viewRec: ViewRec, fieldName: string, value: any, method: ChangeMethod) => {
        return this.viewState.applyUserChange(viewRec, fieldName, value, method);
      },
      translation
    );
    this.formulaRepository.getFormulas().subscribe((data) => {
      this.customAutoCompleteEditor.setFormulas(data);
    });

    this.findState = new FindState(this.translation, this.snackbarService);
    this.viewState.loadFindState(this.findState);

    if (this.ecNotifier) {
      this.ecNotifier.itemsAddFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
        this.showTrackableChangeAddErrorMessage(error.trackableChanges, error.error);
      });
      this.ecNotifier.itemsUpdateFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
        this.showTrackableChangeUpdateErrorMessage(error.trackableChanges, error.error);
      });
      this.ecNotifier.itemsDeleteFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
        this.showTrackableChangeDeleteErrorMessage(error.trackableChanges, error.error);
      });

      this.ecNotifier.itemsDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe((changes) => {
        const items = changes.trackableChanges.map((change) => change.deletedRecord) as EstimateItem[];
        this.estimateItemsDeleted(items);
      });
    }

    this.wbsLoadSave.wbsItemsImported$.pipe(takeUntil(this.unsubscribe)).subscribe((success) => {
      if (success) {
        // nothing to do here, I think.  Maybe someday?
      }
    });

    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update && this.estimate) {
        const patchName = update.patch.getReplacePatchItemByFieldName(WbsHierarchy.nameof('name'));
        if (patchName) {
          this.wbsTypeOrHierarchyNameChanged(update.wbsHierarchy.id, patchName.value);
        }

        this.wbsHierarchiesChanged();
        this.setupWbsTypesForWbsItemGrid();
      }
    });

    this.wbsLoadSave.wbsHierarchyCreated$.pipe(takeUntil(this.unsubscribe)).subscribe((wbsHierarchy) => {
      if (wbsHierarchy && this.estimate) {
        this.wbsHierarchiesChanged();
        this.setupWbsTypesForWbsItemGrid();
      }
    });

    this.wbsLoadSave.wbsHierarchyDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe((deleteId) => {
      if (deleteId && this.estimate) {
        this.wbsHierarchyDeleted(deleteId);
        this.setupWbsTypesForWbsItemGrid();
      }
    });

    this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update && this.estimate) {
        const patchName = update.patch.getReplacePatchItemByFieldName(WbsType.nameof('name'));
        if (patchName) {
          this.wbsTypeOrHierarchyNameChanged(update.wbsType.id, patchName.value);
        }
      }
    });

    this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update && this.estimate) {
        this.estimateWbsItemsChange.updateWbsItemInEstimate(this.estimate, update.wbsItem);

        this.refreshOnWbsItemAddedUpdatedDeleted(update.wbsItem.wbsType.id, update.wbsItem.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsItemDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe((deleted) => {
      if (deleted && this.estimate) {
        if (!this.estimateWbsItemsChange.deleteWbsItemFromEstimate(this.estimate, deleted.wbsItemId)) {
          this.showSnackbar(
            this.translation.translate('wbs.itemRowHeader.wbsItemDeleteEstimateItemUpdateFailed'),
            SnackbarEntryMessageType.Error
          );
        }

        this.refreshOnWbsItemAddedUpdatedDeleted(deleted.wbsTypeId, deleted.wbsItemId, ChangeType.Delete);
      }
    });

    this.wbsLoadSave.wbsItemCreated$.pipe(takeUntil(this.unsubscribe)).subscribe((createdWbsItem) => {
      if (createdWbsItem && this.estimate) {
        this.estimateWbsItemsChange.addWbsItemToEstimate(this.estimate, createdWbsItem);
        this.refreshOnWbsItemAddedUpdatedDeleted(createdWbsItem.wbsType.id, createdWbsItem.id, ChangeType.Add);
      }
    });

    this.wbsLoadSave.wbsItemsCreateFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      if (result && this.estimate) {
        const translocoParams = { count: result.wbsItems?.length };
        this.showServiceFailureSnackBar(this.translation, 'creatingWbsItems', translocoParams, result.error);
        this.wbsLoadSave.clearCreateWbsItemsFailed();
      }
    });

    this.wbsLoadSave.wbsHierarchiesCreateFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      if (result && this.estimate) {
        const translocoParams = { count: result.wbsHierarchies?.length };
        this.showServiceFailureSnackBar(this.translation, 'creatingWbsHierarchies', translocoParams, result.error);
        this.wbsLoadSave.clearCreateWbsHierarchiesFailed();
      }
    });

    /* Commented out to avoid adding more code. Since changeTimerId will get change notifications from time to time, this and that will result in
       duplicate rows in change UI, which requires extra code to create TrackableChange w/ id before sending to backend
    */
    this.changeSubject = this.estimateViewRecManager.trackableChangeHappened$.subscribe((change) => {
      this.trackableChangeHappened(change);
    });
    this.undoRedoActiveEntryChangedSubject = this.undoRedoStack.activeEntryChanged.subscribe(() =>
      this.estimateCommands.refreshUndoRedoButtons()
    );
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

        this.customAutoCompleteEditor.setUnitByCodeRepository(this.unitByCodeRepository);
      } /*, Commented out for coverage, or write its UT
      error => {
        console.log("error: this.unitRepository.getUnits().subscribe: " + JSON.stringify(error));
      }*/
    );

    this.unitsFacade.loadAllUnitOfMeasureAndMetadata();

    this.formulaEngineManager = new FormulaEngineManager(formulaRepository, formulaEngineService);

    this.viewInfoLoader.projectViewService = projectViewService;

    this.findCmdExecuter = new FindCommandExecuter(this.findState);

    this.commandRouter.addCommandExecuter(this.findCmdExecuter);

    this.estimateItemCommandExecuter = new EstimateItemCommandExecuter(
      this.commandRouter,
      this.viewState,
      this.undoRedoStack,
      this.snackbarService,
      this.takeoffCalculatorService,
      this.translation,
      this.modalAdapters,
      this.userAppSettingManager,
      this.itemService,
      this.costLibraries
    );

    this.commandRouter.addCommandExecuter(this.estimateItemCommandExecuter);

    this.eiSpreadCmdExecuter = new EstimateItemsSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.unitRepository,
      this.transition,
      this.wbsLoadSave,
      this.snackbarService,
      this.translation,
      this.modalAdapters,
      this.userAppSettingManager
    );

    this.tpiSpreadCmdExecuter = new TotalsPageItemsSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters,
      this.userAppSettingManager
    );

    this.wbsSpreadCmdExecuter = new WbsItemsSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters,
      this.userAppSettingManager
    );
    // assume EstimateItems to start with
    this.commandRouter.addCommandExecuter(this.eiSpreadCmdExecuter);
    this.viewState.selectionChanged$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.spreadSheetSelectionChanged();
    });

    this.viewState.selectedItemChanged$.pipe(takeUntilDestroyed()).subscribe(() => {
      const row = this.viewState.getActiveRow();
      this.spreadSheetSelectedItemChanged(row);
      this.changeHistorySelectionChanged();
    });

    this.viewState.itemFieldChanged$
      .pipe(takeUntilDestroyed())
      .subscribe((change) => this.itemFieldChanged(change.id, change.fieldName, change.method));

    this.viewState.viewTableCriteria$.pipe(takeUntilDestroyed()).subscribe((reason) => {
      this.viewTableCriteriaChanged(reason);
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.estimateStatusBar = new EstimateStatusBar(this.viewState);
    this.statusbarEntryTextGetter = this.estimateStatusBar.statusbarEntryTextGetter;
    this.statusbarEntries = this.estimateStatusBar.statusbarEntries;
    this.languageChanged();

    // Setup debounced history loading (300ms delay)
    this.loadHistorySubject.pipe(debounceTime(300), takeUntilDestroyed()).subscribe((estimateItemIds: string[]) => {
      this.executeLoadHistoryFromService(estimateItemIds);
    });
  }

  showServiceFailureSnackBar(
    translation: TranslocoService,
    translocoKey: string,
    translocoParams: object,
    httpErrorResponse: HttpErrorResponse
  ) {
    let message = translation.translate('errorMessageForServiceFailures.' + translocoKey, translocoParams);
    if (httpErrorResponse?.status > 0) {
      const httpErrorText = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, httpErrorResponse);
      if (httpErrorText) {
        message += ' : ' + httpErrorText;
      }
    }

    this.showSnackbar(message, SnackbarEntryMessageType.Error);
  }

  wbsTypeOrHierarchyNameChanged(wbsTypeOrHierarchyId: string, newWbsName: string) {
    let wbsHierarchy = this.estimate.wbsHierarchies.getById(wbsTypeOrHierarchyId);
    let oldWbsName = '';
    if (wbsHierarchy) {
      oldWbsName = wbsHierarchy.name;
      wbsHierarchy.name = newWbsName;
    } else {
      let wbsType = this.estimate.wbsTypes.getById(wbsTypeOrHierarchyId);
      if (wbsType) {
        oldWbsName = wbsType.name;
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
        if (this.updateWbsFieldDisplayName(sort, wbsTypeOrHierarchyId, wbsHierarchy, oldWbsName, newWbsName)) {
          changedSorts = true;
        }
      });

      viewInfo.conditions.forEach((condition) => {
        if (this.updateWbsFieldDisplayName(condition, wbsTypeOrHierarchyId, wbsHierarchy, oldWbsName, newWbsName)) {
          changedConditions = true;
        }
      });
      viewInfo.columns.forEach((column) => {
        if (this.updateWbsFieldDisplayName(column, wbsTypeOrHierarchyId, wbsHierarchy, oldWbsName, newWbsName)) {
          changedColumns = true;
        }
      });

      if (changedSorts || changedColumns || changedConditions) {
        if (viewInfo.type !== ViewInfoType.TrimbleSupplied) {
          const showSnackBar = viewInfo.id === this.selectedEstimateViewId && viewInfo.changedByUser;
          this.saveView(viewInfo, showSnackBar);
        }

        if (viewInfo.id === this.selectedEstimateViewId) {
          this.viewState.setViewInfo(viewInfo);
          if (changedColumns) {
            this.viewState.updateColumns(viewInfo.columns);
          }
          if (changedSorts) {
            this.chipHelper.resetSorts();
          }
          if (changedConditions) {
            this.chipHelper.resetConditions();
          }
        }
      }
    });

    this.transition.fieldDisplayNameChanged(this.estimateViewRecManager.viewRecTypeId as TypeId);

    this.setEstimateItemFieldInfoDisplayCategories();
  }

  updateWbsFieldDisplayName(
    fieldInfo: FieldInfoBase,
    wbsTypeId: string,
    wbsHierarchy: WbsHierarchy,
    oldWbsName: string,
    newWbsName: string
  ): boolean {
    let changed = false;
    let parts = EstimateItem.getAndSplitWbsItemFieldName(fieldInfo.fieldName);
    if (parts) {
      const wbsTypeCode = parts[1];
      const wbsType = wbsHierarchy.wbsTypes.find((wt) => wt.code === wbsTypeCode);
      if (wbsType) {
        const wbsTypeChanged = wbsType.id === wbsTypeId;
        const wbsHierarchyChanged = wbsType.wbsHierarchy.id === wbsTypeId;
        if (wbsTypeChanged || wbsHierarchyChanged) {
          const oldWbsHierarchyName = wbsHierarchyChanged ? oldWbsName : wbsHierarchy.name;
          const newWbsHierarchyName = wbsHierarchyChanged ? newWbsName : wbsHierarchy.name;
          const oldWbsTypeName = wbsTypeChanged ? oldWbsName : wbsType.name;
          const newWbsTypeName = wbsTypeChanged ? newWbsName : wbsType.name;

          const transLocoKey = 'fieldDisplayNames.estimateItem.wbsItem_' + parts[2];
          const fieldDisplayName = this.translation.translate(transLocoKey);
          const oldFieldDisplayName = WbsType.defaultFieldDisplayName(
            oldWbsHierarchyName,
            fieldDisplayName.replace('[[wbsTypeName]]', oldWbsTypeName)
          );
          const newFieldDisplayName = WbsType.defaultFieldDisplayName(
            newWbsHierarchyName,
            fieldDisplayName.replace('[[wbsTypeName]]', newWbsTypeName)
          );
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
    return !this.deleted && !this.showManageTotalsPage && !this.editingWbsInEstimateWbsHierarchyId;
  }

  get displayingManageTotalsPagePanel() {
    return !this.deleted && this.showManageTotalsPage && !this.editingWbsInEstimateWbsHierarchyId;
  }

  get displayingEditWbsPanel() {
    return !this.deleted && !this.showManageTotalsPage && this.editingWbsInEstimateWbsHierarchyId;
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
        localStorage.getItem('userId'),
        localStorage.getItem('userName'),
        change
      );
      this.changeHelper.receiveChange(cm);
    }
  }

  static getIsActiveCondition(): ViewConditionInfo {
    const cond = new ViewConditionInfo(
      EstimateItem.typeId,
      EstimateItem.nameof('isActive'),
      'Is Active',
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

  static getTabularTotalsPageConditions(): ViewConditionInfo[] {
    const setOfTypes = [TotalsPageRowItemType.LedgerCostType, TotalsPageRowItemType.LedgerSpacer];
    const condition = new ViewConditionInfo(
      TypeId.TotalsPageRowItem,
      FieldPath.nameof<TotalsPageRowItem>('type'),
      '',
      DataType.Number,
      ConditionCriteria.InSetOfValues
    );
    condition.setOfValues = setOfTypes;
    condition.not = true; // this makes InSetOfValues work as "does not belong to this set"

    return [condition];
  }

  static getLedgerTotalsPageConditions(): ViewConditionInfo[] {
    const setOfTypes = [
      TotalsPageRowItemType.TabularPercentOfNetCosts,
      TotalsPageRowItemType.TabularPercentOfGrandCosts,
      TotalsPageRowItemType.TabularNetCostsPerUnit,
      TotalsPageRowItemType.TabularGrandCostsPerUnit,
      TotalsPageRowItemType.TabularHours,
      TotalsPageRowItemType.TabularSpacer,
    ];
    const condition = new ViewConditionInfo(
      TypeId.TotalsPageRowItem,
      FieldPath.nameof<TotalsPageRowItem>('type'),
      '',
      DataType.Number,
      ConditionCriteria.InSetOfValues
    );
    condition.setOfValues = setOfTypes;
    condition.not = true; // this makes InSetOfValues work as "does not belong to this set"

    return [condition];
  }

  getTabularTotalsPageNonInsertableFieldInfoNames(): string[] {
    const fieldNames: string[] = [];
    fieldNames.push(
      TotalsPageRowItem.nameof('calculatedTotals') + '.' + FieldPath.nameof<TotalsPageItemCalculatedValue>('quantity')
    );
    fieldNames.push(TotalsPageRowItem.nameof('percent'));
    return fieldNames;
  }

  getLedgerTotalsPageNonInsertableFieldInfoNames(): string[] {
    const fieldNames: string[] = [];
    this.estimate.costTypes.forEach((costType) => {
      fieldNames.push(
        TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') +
          '.' +
          costType.code +
          '.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('total')
      );
    });

    return fieldNames;
  }

  get uiContext(): { components: { component: any; data: any }[] } {
    return {
      components: [
        { component: this, data: this.viewState.getViewInfo()?.id },
        { component: this.spreadsheet, data: undefined },
      ],
    };
  }

  private changeHistorySelectionChanged() {
    let fieldName = '';
    let typeId = '';

    if (this.viewTypeIsTotalsPageItem) {
      fieldName = TotalsPageItem.nameof('name');
      typeId = TotalsPageItem.typeId;
    } else if (this.viewTypeIsEstimateItem) {
      fieldName = EstimateItem.nameof('description');
      typeId = EstimateItem.typeId;
    } else if (this.viewTypeIsWbsItem) {
      fieldName = WbsItem.nameof('name');
      typeId = WbsItem.typeId;
    }

    if (fieldName) {
      const rows = this.viewState.getSelectedCellRows().filter((row) => row && !ViewRow.isDummyRow(row));
      const selectedItems =
        rows.length > 1
          ? rows.map((row) => {
              return {
                id: row.dataItem?.id,
                label: this.rowNumberPrefix.replace('[[value]]', (row.index + 1).toString()) + row.dataItem[fieldName],
              };
            })
          : rows.map((row) => {
              return { id: row.dataItem?.id, label: undefined };
            });

      // Load history for the newly selected item if the change history panel is open
      if (this.selectedPanelToolbarName === PtbItemNames.changeHistory) {
        const itemIds = selectedItems.map((item) => item.id);
        this.scheduleLoadHistoryFromService(itemIds);
      }
      this.changeHelper.selectItems(selectedItems, typeId);
    } else {
      this.changeHelper.selectItems([], '');
    }
  }

  sendMultiWindowSelectedItemMessage(estimateId: string, type: string, item?: object) {
    const data = { estimateId: estimateId, type: type, item: item };
    this.multiWindowManager.sendMessageToChild('selectedItem', data);
  }

  spreadSheetSelectedItemChanged(row: ViewRow, forceRefresh = false) {
    let entity = row?.dataItem as ViewRec;
    let typeId = '';

    this.selectedRowIsQuantifiable = false;

    if (!row) {
      if (this.viewTypeIsEstimateItem) {
        this.setTakeoffCalculatorEstimateItem(undefined);
      }
    }

    if (entity instanceof EstimateItem) {
      let estimateItem = entity;
      typeId = estimateItem.typeId;
      this.selectedRowIsQuantifiable = estimateItem.isAssemblyHeader || estimateItem.isNormalItem;

      if (!this.selectedRowIsQuantifiable) {
        this.setTakeoffCalculatorEstimateItem(undefined);
      } else {
        if (forceRefresh) {
          this.setTakeoffCalculatorEstimateItem(estimateItem);
        } else if (
          !this.takeoffCalculatorEstimateItem ||
          estimateItem.id !== this.takeoffCalculatorEstimateItem.id ||
          estimateItem.formulaId !== this.takeoffCalculatorEstimateItem.formulaId ||
          estimateItem.takeoffUnit !== this.takeoffCalculatorEstimateItem.takeoffUnit
        ) {
          this.setTakeoffCalculatorEstimateItem(estimateItem);
        }
      }
    } else if (entity instanceof TotalsPageRowItem) {
      typeId = entity.typeId;
      this.sendMultiWindowSelectedItemMessage(this.estimate.id, 'totalsPageItem');
    } else if (entity instanceof WbsItem) {
      typeId = entity.typeId;
      this.sendMultiWindowSelectedItemMessage(this.estimate.id, 'wbsItem');
    }

    this.selectedTotalsPageItemId = undefined;
    this.focusedTotalsPageFieldName = undefined;
    if (entity instanceof TotalsPageRowItem) {
      this.selectedTotalsPageItemId = entity.isCostTypeTotal ? entity.estimate.totalsPageItemNetCostId : entity.id;
    }
  }

  getEstimateItemJsonWithChildItems(estimateItem: EstimateItem) {
    let estimateItemJson: { childItems: object[] };
    if (estimateItem) {
      estimateItemJson = estimateItem.toJSON() as { childItems: object[] };
      if (estimateItem.childItems?.length) {
        estimateItemJson.childItems = estimateItem.childItems.map((child) => child.toJSON());
      }
    }

    return estimateItemJson;
  }

  private viewTableCriteriaChanged(reason: ViewTableRowsChangedReason) {
    if (reason === ViewTableRowsChangedReason.combinedLikeItems) {
      this.queryCommand(SpreadsheetRowCellCommandNames.CombineLikeItems, true);
    }
  }

  itemFieldChanged(id: string, fieldName: string, method: ChangeMethod) {
    if (this.takeoffCalculator && this.takeoffCalculatorEstimateItem && this.takeoffCalculatorEstimateItem.id === id) {
      if (
        fieldName == FieldPath.nameof<EstimateItem>('formulaId') ||
        fieldName == FieldPath.nameof<EstimateItem>('formulaName')
      ) {
        this.takeoffCalculator.setupTakeoffCalculatorOnEstimateItem(this.takeoffCalculatorEstimateItem);
      } else if (fieldName == FieldPath.nameof<EstimateItem>('takeoffUnit')) {
        if (this.takeoffCalculator.isAutoFormulaLoaded()) {
          this.takeoffCalculator.setupTakeoffCalculatorOnEstimateItem(this.takeoffCalculatorEstimateItem);
        }
      }
    }

    if (
      !fieldName.startsWith(FieldPath.nameof<EstimateItem>('costItemsByCode')) &&
      !fieldName.startsWith(FieldPath.nameof<EstimateItem>('wbsItemsByCode'))
    ) {
      if (this.takeoffCalculatorEstimateItem && this.takeoffCalculatorEstimateItem.id === id) {
        const estimateItemJson = this.getEstimateItemJsonWithChildItems(this.takeoffCalculatorEstimateItem);
        this.sendMultiWindowSelectedItemMessage(this.estimate.id, 'takeoffEstimateItem', estimateItemJson);
      }
    }
  }

  updateToolbarButtonTooltips(selection: ViewSelection) {
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack); //, this.clipboard.entryOnBrowser);
  }

  get modifyCellsModalStyle(): { [key: string]: string } {
    return this.modifyCellsModalAdapter?.cssStyle ?? {};
  }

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

  get tableModalStyle(): { [key: string]: string } {
    let width = 976;
    let height = 396;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  executeCommand(cmdName: string, arg?: any): boolean {
    return this.estimateCommands.executeCommand(cmdName, arg);
  }

  queryCommand(cmdName: string, reloadCommandState = false) {
    return this.estimateCommands.queryCommand(cmdName, reloadCommandState);
  }

  onToolbarButton(buttonId: string) {
    switch (buttonId) {
      // should fix the non default ones
      case 'print':
        this.spreadsheet.print(this.estimate.name, this.printExportFunctors);
        break;
      case 'export':
        this.spreadsheet.helper.export(this.estimate.name, this.printExportFunctors);
        break;
      case 'settings':
        this.showGridOptions();
        break;
      default:
        this.estimateCommands.onToolbarButton(buttonId, this.spinnerController);
        break;
    }
  }

  spreadSheetSelectionChanged() {
    const selection = this.viewState.getSelection();
    this.updateToolbarButtonTooltips(selection);
    this.spreadsheet.updateMenuForSelection(selection);
    const row = this.viewState.getActiveRow();
    this.spreadSheetSelectedItemChanged(row);
    this.changeHistorySelectionChanged();
    this.estimateCommands.spreadSheetSelectionChanged();
  }

  setFocusOnItem() {
    const element = document.activeElement as HTMLElement;
    if (element) {
      element.blur();
    }

    this.viewState.setFocusOnGrid();
  }

  // Public for UT
  languageChanged() {
    EstimateFieldsLoader.translation = this.translation;

    this.rowNumberPrefix = this.translation.translate('changeHistory.rowNumberPrefix');

    // MEPTW-1781 -added to refresh the grid whenever the language gets changed
    this.initializeViews(this.projectViews);
    this.updatePanelToolbarTexts();
    this.updateToolbarButtonTooltips(undefined);

    const unitEditor = this.customUnitEditor;
    if (unitEditor) {
      unitEditor.translations['placeHolder'] = '';
    }
    this.changeHelper.languageChanged();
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

  private initializeViews(dtos: ProjectViewDto[]) {
    //the method gets called in two more places and records get inserted which leads to multiple entries of same record.
    this.views = this.viewInfoLoader.getViewInfoList(dtos);

    this.loadItemTotalsByWbsViews();

    // Double check defaultViewId
    this.checkDefaultViewId();
  }

  checkDefaultViewId() {
    this.selectedEstimateViewId = this.viewInfoLoader.getDefaultViewId();
    const found = this.views.find((vi) => vi.id === this.selectedEstimateViewId);
    if (!found) {
      this.selectedEstimateViewId = ViewInfoKeys.Takeoff;
      this.viewInfoLoader.setDefaultViewId(this.selectedEstimateViewId);
    }
  }

  ngOnInit() {
    this.costLibraryFacade.allCostlibraries$.pipe(takeUntil(this.unsubscribe)).subscribe((costLibraries) => {
      // do not just replace this array, always clear and push to avoid breaking references
      this.costLibraries.clear();
      costLibraries.forEach((cl) => this.costLibraries.push(cl));
      this.costLibraries.sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
    });

    this.estimatesFacade.allEstimates$.pipe(takeUntil(this.unsubscribe)).subscribe((estimates) => {
      if (estimates && estimates.length > 0 && this.estimate && this.estimate.projectId) {
        const projectEstimates = estimates.filter((item) => item.projectId === this.estimate.projectId);
        if (this.titleBarService.titleBarMode === TitleBarMode.Estimate) {
          this.titleBarService.setAllTitleBarItems(projectEstimates);
        }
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

    this.getEstimateData();
    this.navigationFacade.setIsSidebarExpanded(false);

    this.takeoffCalculatorService.changes$.subscribe((change) => {
      if (change.key === TakeoffCalculatorMessageKey.MoveToNextItem) {
        if (change.value != undefined) {
          let data = change.value as { previous: boolean };
          // Remove this console.log when MEPTW-5879 no longer has issues from the 2D Takeoff Calculator
          console.log(
            "estimate component received takeoffCalculatorService message: MoveToNextItem with 'previous' set to " +
              data.previous +
              ' at time ' +
              new Date().toISOString()
          );
          this.onMoveSelectionToNextPrevItem(change.value);
        }
      } else {
        this.takeoffQuantityChange.processTakeoffCalculatorServiceChanges(change.key, change.value);
      }
    });

    // Clear undo/redo stack
    this.undoRedoStack.clear();

    this.multiWindowManager.multiWindowMessage$.pipe(takeUntil(this.unsubscribe)).subscribe((value) => {
      if (value.event === 'AddNewEstimateItem') {
        const result = value.data as AddEstimateItemFromTakeoffCalculator;
        this.addSingleItemToEstimate(
          'multiWindowService',
          result.costLibraryId,
          result.costLibraryItemId,
          result.costCenterId
        );
      } else if (value.event === 'graphicalTakeoffInitialized') {
        const row = this.viewState.getActiveRow();
        this.spreadSheetSelectedItemChanged(row, true);
      } else if (value.event === 'graphicalTakeoffAnnotationChanged') {
        const data = value.data as LinkedAnnotationQuantitiesChangedData;
        const allEstimateItems = this.getAllItemsLinkedToAnnotation(data.id);
        const refreshOnUpdate = this.combinedTotalItemChildrenCheck(allEstimateItems);
        this.takeoffQuantityChange.updateEstimateItemsFromAnnotationChange(
          allEstimateItems,
          data.id,
          data.count,
          data.length,
          data.area,
          refreshOnUpdate,
          this.spinnerController
        );
      } else if (value.event === 'showLinkedItems') {
        const annotationId = value.data.annotationId;
        if (annotationId) {
          this.selectLinkedItemsInSpreadsheet(annotationId);
        }
      }
    });

    this.estimatesFacade.isCanvasTabOpening$
      .pipe(
        filter((isCanvasTabOpening) => isCanvasTabOpening !== undefined),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe)
      )
      .subscribe((isCanvasTabOpening) => {
        this.isCanvasTabOpening.set(isCanvasTabOpening);
        if (this.isCanvasTabOpening()) {
          setTimeout(() => {
            this.estimatesFacade.openingCanvasTab(false);
          }, 5000);
        }
      });
  }

  public addSingleItemToEstimate(
    whoAdded: string,
    costLibraryId: string,
    costLibraryItemId: string,
    costCenterId: string
  ) {
    this.itemService.getItemsByIds([costLibraryItemId]).subscribe((item) => {
      let browserItem = BrowserListItem.createFromItemDto(item[0], costCenterId);
      const addEstimateTakeoffItem: AddEstimateTakeoffItem = AddEstimateTakeoffItem.createFromBrowserListItem(
        browserItem,
        costLibraryId,
        (id: string, itemGotDeleted: boolean) => this.estimateAddItem.lookupItemByIdAndClone(id, itemGotDeleted)
      );
      addEstimateTakeoffItem.code = browserItem.code;
      addEstimateTakeoffItem.descriptionLogic.setInitialValue(addEstimateTakeoffItem.description);
      const takeoffItems = [addEstimateTakeoffItem];
      this.estimateIsLoading.set(true);
      this.doProcessAddedEstimateItems(
        takeoffItems.map((i) => i.toEstimateItem(this.estimate)),
        whoAdded
      );
    });
  }

  private selectedEstimateLoading = false;

  resetForEstimate() {
    if (this.titleBarService.titleBarMode === TitleBarMode.Estimate) {
      this.titleBarService.setTitleBarItem(undefined);
    }

    this.sharedEstimateService.setEstimate(undefined);
    this.transition.setCostTypes(undefined);
    this.transition.setKeyQuantityTypes(undefined);
    this.transition.setWbsHierarchies(undefined, '');
    this.transition.setEstimateItems(undefined);
    this.transition.setEstimate(undefined, undefined);
  }

  parseEstimateIdFromRouter(): string {
    let eid: string;
    // url could be: /projects/$pid/estimates/$eid/wbs
    const tokens = this.router.url.substring(1).split('/');

    if (this.routerUrlIncludes('projects')) {
      this.estimatesUrl = `/projects/${tokens[1]}/estimates`;
      eid = tokens[3];
    } else {
      this.estimatesUrl = '/estimates';
      eid = tokens[1];
    }
    return eid;
  }

  private getEstimateData() {
    const estimateId = this.parseEstimateIdFromRouter();
    this.multiWindowManager.registerAsListener(estimateId);

    this.estimateIsLoading.set(true);
    this.viewState.clearGridRows();
    this.resetForEstimate();

    //Load the estimate metadata first in order to prepare the projects views in advance
    this.estimateService.getById(estimateId).subscribe((estimate) => {
      if (estimate) {
        this.deleted = false;
        this.setEstimateMetadata(estimate);
        this.loadEstimateData(estimate.id, estimate.projectId);
      } else {
        this.deleted = true;
        this.estimateIsLoading.set(false);
      }
    });
  }

  loadLabEqIntoEstimate(
    labEqDatabases: LabEqDbDto[],
    labEqTrades: LabEqTradeDto[],
    labEqCrews: LabEqCrewDto[],
    labEqRateTables: LabEqRateTableDto[],
    labEqRateTableMembers: LabEqRateTableMemberDto[]
  ) {
    this.customAutoCompleteEditor.setCrews(labEqCrews);

    const laborDatabases = labEqDatabases.filter((db) => db.type == LabEqType.Labor);
    const laborRateTables = labEqRateTables.filter((rt) => laborDatabases.find((db) => db.id === rt.databaseId));
    const equipmentDatabases = labEqDatabases.filter((db) => db.type == LabEqType.Equipment);
    const equipmentRateTables = labEqRateTables.filter((rt) =>
      equipmentDatabases.find((db) => db.id === rt.databaseId)
    );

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
      const blankCrew = new LabEqCrewDto();

      this.chooseCrewComponent.isCostLibraryAssignment = false;

      this.chooseCrewComponent.loadData(
        laborDatabases,
        labEqTrades,
        [blankCrew, ...labEqCrews],
        laborRateTables,
        labEqRateTableMembers
      );
    }
  }

  loadEstimateData(estimateId: string, projectId?: string) {
    forkJoin([
      this.costTypeService.getAllCostTypes(),
      this.keyQuantityTypeService.getAllKeyQuantityTypes(),
      this.wbsLoadSave.getWbsHierarchies(),
      this.wbsLoadSave.getAllWbsEstimateIntersects(estimateId),
      this.estimateItemsService.getByEstimateId(estimateId),
      this.viewInfoLoader.projectViewService.getForProject(projectId),
      this.estimateTotalsService.getEstimateTotalsByEstimateId(estimateId),
      this.labEqDataLoader.loadAll(),
    ]).subscribe(
      ([
        costTypes,
        keyQuantityTypes,
        wbsHierarchies,
        wbsEstimateIntersects,
        estimateItems,
        projectViews,
        estimateTotals,
        labEqAllData,
      ]) => {
        // Uncomment the lines below to download the loaded estimate data to a file for testing and development purposes.
        // Note that you should remove the file from the list of ignore .ts files from tsconfig.lib.json
        // exportEstimateLoadDataToFile({
        //    costTypes, keyQuantityTypes,
        //    wbsHierarchies, wbsItemDtos: [], wbsTypeDtos: [],
        //    wbsEstimateIntersects, estimateItems, projectViews, estimateTotals, labEqAllData });
        CostType.cleanupCostTypes(costTypes);
        this.gotEstimateData(
          costTypes,
          keyQuantityTypes,
          wbsHierarchies,
          wbsEstimateIntersects,
          estimateItems,
          projectViews,
          estimateTotals,
          labEqAllData
        );

        setTimeout(() => {
          this.estimateIsLoading.set(false);
        }, 1000);
      }
    );
  }

  private scheduleLoadHistoryFromService(estimateItemIds: string[]) {
    const ids = [...estimateItemIds];
    if (!this.changeHelper.containsChangesForId(this.estimate.id)) {
      ids.push(this.estimate.id);
    } // add in the estimate id for estimate tab on the history panel

    this.changeHelper.isLoading = true;
    this.loadHistorySubject.next(ids);
  }

  private executeLoadHistoryFromService(ids: string[]) {
    const nonLoadedIds = ids.filter((id) => !this.changeHelper.containsChangesForId(id));
    if (nonLoadedIds.length === 0) {
      this.changeHelper.isLoading = false;
      return;
    }

    this.estimateItemHistoryService
      .getItemsHistory(nonLoadedIds)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (dtos: TrackableChangeDto[]) => {
          this.changeHelper.isLoading = false;
          this.changeHelper.receiveTrackableChanges(this.estimate, dtos);
        },
        error: (_) => {
          this.changeHelper.isLoading = false;
          const message = this.translation.translate('changeHistory.historyServiceLoadRequestFailed');
          this.showSnackbar(message, SnackbarEntryMessageType.Error);
        },
      });
  }

  private showTrackableChangeUpdateErrorMessage(trackableChanges: TrackableChangeUpdate[], error?: HttpErrorResponse) {
    let message = '';

    if (trackableChanges.length === 1 && trackableChanges[0].typeIdOfRecord === TypeId.Estimate) {
      const update = trackableChanges[0];
      const parts = update.baseChangeFieldName.split('.');
      const section = parts[1];
      const fieldName = parts[2];
      const sectionKey = 'fieldDisplayNames.estimateInfo.sectionNames.' + section;
      const sectionText = this.translation.translate(sectionKey);
      const fieldDisplayNameKey = 'fieldDisplayNames.estimate.estimateInfo.sections.' + section + '.' + fieldName;
      const fieldDisplayNameText = this.translation.translate(fieldDisplayNameKey);
      const translocoKey = 'estimateInfo.errorMessage.updateFailedSectionFieldName';

      message = this.translation.translate(translocoKey, {
        section: sectionText,
        fieldDisplayName: fieldDisplayNameText,
      });
    } else {
      let translocoParams = {};
      let translocoKey =
        trackableChanges.length > 1
          ? 'errorMessageForServiceFailures.updatingItems'
          : 'errorMessageForServiceFailures.updatingItem';
      if (trackableChanges.length) {
        const tcSame = trackableChanges.filter(
          (tc) => tc.changeType === ChangeType.Update && tc.changeMethod === trackableChanges[0].changeMethod
        );
        if (tcSame.length === trackableChanges.length) {
          const method = trackableChanges[0].changeMethod;
          const methodKey = 'changeHistoryChangeMethod.' + method[0].toLowerCase() + method.substring(1);
          translocoKey = 'errorMessageForServiceFailures.updatingByMethod';
          translocoParams = { count: trackableChanges.length, method: this.translation.translate(methodKey) };
        }
      }

      message = this.translation.translate(translocoKey, translocoParams);
    }

    this.showSnackbar(message, SnackbarEntryMessageType.Error);
  }

  private showTrackableChangeDeleteErrorMessage(
    trackableChanges: TrackableChangeDeleteRecord[],
    error?: HttpErrorResponse
  ) {
    const translocoKey =
      trackableChanges.length > 1
        ? 'errorMessageForServiceFailures.deletingItems'
        : 'errorMessageForServiceFailures.deletingItem';
    const message = this.translation.translate(translocoKey);
    this.showSnackbar(message, SnackbarEntryMessageType.Error);
  }

  private showTrackableChangeAddErrorMessage(trackableChanges: TrackableChangeAddRecord[], error?: HttpErrorResponse) {
    const translocoKey =
      trackableChanges.length > 1
        ? 'errorMessageForServiceFailures.creatingItems'
        : 'errorMessageForServiceFailures.creatingItem';
    const message = this.translation.translate(translocoKey);
    this.showSnackbar(message, SnackbarEntryMessageType.Error);
  }

  setupEstimateDataAccess() {
    this.estimateDataAccess = new EstimateDataAccess(
      this.estimate,
      this.estimateService,
      this.estimateItemsService,
      this.estimateTotalsService,
      this.wbsLoadSave,
      this.ecNotifier
    );
  }

  loadCombineLikeItemsInfo() {
    EstimateItemCombineLikeItemsLoader.loadCombineLikeItemsInfo(this.estimate, this.viewState.combineLikeItemsInfo);
  }

  private gotEstimateData(
    costTypes: CostTypeDto[],
    keyQuantityTypeDtos: KeyQuantityTypeDto[],
    wbsHierarchies: WbsHierarchyVM[],
    wbsEstimateIntersectDtos: WbsEstimateIntersectDto[],
    estimateItemDtos: EstimateItemDto[],
    projectViews: ProjectViewDto[],
    totalsPageItemDtos: TotalsPageItemDto[],
    labEqAllData: LabEqAllData
  ) {
    // this has to be done before LabEq stuff!
    this.customAutoCompleteEditor.setCostTypes(costTypes);

    this.keyQuantityTypes = keyQuantityTypeDtos
      .filter((dto) => !dto.isDeleted)
      .map((dto) => KeyQuantityType.fromDto(dto));
    this.customAutoCompleteEditor.setKeyQuantityTypes(this.keyQuantityTypes);

    this.setupEstimateDataAccess();

    this.estimateWbsItemsChange = new EstimateWbsItemsChange(this.estimateDataAccess, this.changeHelper);

    this.loadLabEqIntoEstimate(
      labEqAllData.databases,
      labEqAllData.trades,
      labEqAllData.crews,
      labEqAllData.rateTables,
      labEqAllData.rateTableMembers
    );

    this.estimate.enableKeyQuantityTypes = this.keyQuantityTypes.length > 0;
    this.estimate.enableRateTables = true;
    this.estimate.enableEquipmentFleetTables = this.featureEnableEquipmentFleetTables();
    this.estimate.enableAlternates = this.featureEnableAlternates;

    this.estimateStatusBar.estimate = this.estimate;
    this.estimateStatusBar.costTypes = costTypes;

    this.sharedEstimateService.setEstimate(this.estimate);
    this.titleBarService.titleBarMode = TitleBarMode.Estimate;
    this.titleBarService.setTitleBarItem(this.estimate);
    this.transition.setEstimate(this.estimate, this.estimateDataAccess);

    if (this.estimate.projectId) {
      // MEPTW-6343 it seems inefficient to load all estimates for the project just to get the names for the title bar,
      // but we need the estimate names to show in the title bar dropdown. We can optimize this later by having an API
      // that just returns the estimate names and ids for a project.
      this.estimatesFacade.loadAll();
    }

    this.takeoffQuantityChange = new TakeoffQuantityChange(
      this.viewState,
      this.translation,
      this.stateService,
      this.linkedMeasurementsService,
      this.takeoffCalculatorService,
      this.unitRepository,
      this.snackbarService,
      this.estimateDataAccess,
      this.undoRedoStack,
      this.uiContext
    );

    this.estimate.units = this.unitByCodeRepository;

    this.transition.setCostTypes(costTypes);
    this.transition.setKeyQuantityTypes(this.keyQuantityTypes);

    //need estimate id for filtering wbsTypes
    this.transition.setWbsHierarchies(wbsHierarchies, this.estimate.id);
    this.transition.setWbsEstimateIntersects(wbsEstimateIntersectDtos);
    this.transition.setTotalsPageItems(totalsPageItemDtos);

    // Check against UT w/ null
    if (estimateItemDtos) {
      this.estimateItemsLoaded(estimateItemDtos);
    }

    this.repriceItemDisplayCategories = this.transition.getRepriceFieldDisplayCategories(
      this.estimate.costTypes.getAll(),
      this.estimate.wbsTypes.getAll()
    );

    // At this time, TWINE views can be created properly since cost types are loaded
    this.projectViews = projectViews;
    this.initializeViews(this.projectViews);

    //MEPTW-1823 Added the below lines- the grid is getting loaded with no records before reloading the grid header on Language change.
    //So loading the grid after fetching data.
    if (this.selectedEstimateViewId) {
      this.changeView(this.selectedEstimateViewId);
    }

    if (this.routerUrlIncludes('wbs')) {
      this.selectPanelTooblarItem(PtbItemNames.estimateWbs);
    }

    if (this.selectedEstimateLoading) {
      this.onOpenSidePanel();
      this.selectedEstimateLoading = false;
    }

    this.changeHelper.setEstimate(this.estimate);

    this.wbsHierarchiesChanged();

    this.setEstimateItemFieldInfoDisplayCategories();
    this.setupWbsTypesForWbsItemGrid();

    //const sel = {row: 0, col: 0};
    //this.getSpreadSelection(sel);
    //this.setFocusOnCell(sel.row, sel.col);
    this.viewState.setFocusOnGrid();
  }

  setupWbsTypesForWbsItemGrid() {
    const levelText = this.translation.translate('wbsCreationWizard.defaultWbsTypeName', { value: '' });
    this.wbsTypesForWbsItemGrid = [];
    this.estimate.wbsHierarchies.forEach((wh) => {
      this.wbsTypesForWbsItemGrid.push({ id: wh.id, name: wh.name, code: wh.code });
      wh.wbsTypes.forEach((wt) => {
        let name = wh.name + ': ' + wt.name;
        name = FieldUtils.shortenWbsFieldDisplayName(name, levelText);
        this.wbsTypesForWbsItemGrid.push({ id: wt.id, name: name, code: wt.code });
      });
    });

    this.selectedWbsTypeIdForWbsItemGrid = this.wbsTypesForWbsItemGrid?.length ? this.wbsTypesForWbsItemGrid[0].id : '';
  }

  private get estimateViewRecManager(): EstimateViewRecManager {
    return this.transition?.estimateViewRecManager;
  }

  private estimateItemsLoaded(dtos: EstimateItemDto[]) {
    if (dtos) {
      const estimateItems = [];
      EstimateItemHelper.endAssembly = this.translation.translate('estimates.estimate.endAssembly');
      EstimateItemHelper.parseEstimateItems(this.estimate, dtos, estimateItems);

      this.transition.setEstimateItems(estimateItems);
      this.filterValuesProvider = new EstimateFilterValuesProvider(this.estimate, this.unitByCodeRepository.getAll());
    }
  }

  displayCreateWbsPanelView(data: { caller: string; wbsType: WbsTypeClients }) {
    this.isCreateWbsSidePanelViewMode = true;
    this.sidePanel.focusCloseButton();
    this.wbsClientInfo = new WbsClientInfo(data.wbsType, this.estimate.id, data.caller);
    this.sidePanelTitle = this.translation.translate(
      `estimates.estimate.${data.caller === 'estimate-wbs' ? 'estimateWbs' : 'alternate'}.createPanelTitle`
    );
  }

  onOpenSidePanel() {
    if (this.sidePanel) {
      if (this.selectedPanelToolbarName === PtbItemNames.changeHistory) {
        // This can be further optimized, but keep it clean since the performance bottlenecks are elsewhere
        this.changeHistorySelectionChanged();
      }

      this.isCreateWbsSidePanelViewMode = false;
      this.sidePanel.show();
    }
  }

  onCloseSidePanel() {
    if (this.sidePanel) {
      this.isCreateWbsSidePanelViewMode = false;
      this.sidePanel.isVisible = false;
      this.editingWbsInEstimateWbsHierarchyId = undefined;
    }
  }

  createPanelToolbarItems(): PanelToolbarItem[] {
    const separator = new PanelToolbarItem();
    separator.name = 'main-separator';
    separator.isSeparator.set(true);

    const estimateInfo = new PanelToolbarItem();
    estimateInfo.name = PtbItemNames.estimateInfo;
    estimateInfo.caption = 'Estimate Info';
    estimateInfo.icon = 'info.svg';
    estimateInfo.isSvgIcon = true;

    const estimateWbs = new PanelToolbarItem();
    estimateWbs.name = PtbItemNames.estimateWbs;
    estimateWbs.caption = 'Estimate WBS';
    estimateWbs.icon = 'wbs_type.svg';
    estimateWbs.isSvgIcon = true;

    const groupSort = new PanelToolbarItem();
    groupSort.name = PtbItemNames.groupSort;
    groupSort.caption = 'Group / Sort';
    groupSort.icon = 'grouping.svg';
    groupSort.isSvgIcon = true;

    const filter = new PanelToolbarItem();
    filter.name = PtbItemNames.filter;
    filter.caption = 'Filter';
    filter.icon = 'filter.svg';
    filter.isSvgIcon = true;

    // TODO: The template is a bit clunky to display .svg icons, so fix it
    const takeoffCalculator = new PanelToolbarItem();
    takeoffCalculator.name = PtbItemNames.takeoffCalculator;
    takeoffCalculator.caption = 'Takeoff Calculator';
    takeoffCalculator.icon = 'takeoff-calculator.svg';
    takeoffCalculator.isSvgIcon = true;

    const changeHistory = new PanelToolbarItem();
    changeHistory.name = PtbItemNames.changeHistory;
    changeHistory.caption = 'History of Changes';
    changeHistory.icon = 'history.svg';
    changeHistory.isSvgIcon = true;

    const alternate = new PanelToolbarItem();
    alternate.name = PtbItemNames.alternate;
    alternate.caption = 'Alternate';
    alternate.icon = 'alternate.svg';
    alternate.isSvgIcon = true;

    return [separator, estimateInfo, estimateWbs, groupSort, filter, takeoffCalculator, changeHistory, alternate];
  }

  get panelToolbarItemGroupSort(): PanelToolbarItem {
    return this.panelToolbarHelper.items.find((pti) => pti.name === PtbItemNames.groupSort);
  }
  get panelToolbarItemFilter(): PanelToolbarItem {
    return this.panelToolbarHelper.items.find((pti) => pti.name === PtbItemNames.filter);
  }
  get panelToolbarItemTakeoffCalc(): PanelToolbarItem {
    return this.panelToolbarHelper.items.find((pti) => pti.name === PtbItemNames.takeoffCalculator);
  }
  get panelToolbarItemAlternate(): PanelToolbarItem {
    return this.panelToolbarHelper.items.find((pti) => pti.name === PtbItemNames.alternate);
  }

  get activeTakeoffPanel(): boolean {
    return (
      this.panelToolbarItemTakeoffCalc.visible &&
      this.panelToolbarItemTakeoffCalc.selected &&
      !this.panelToolbarItemTakeoffCalc.disabled
    );
  }

  panelToolbarChangeView(isEstimateItemView: boolean, isTakeoffView: boolean, isTotalsView: boolean) {
    this.panelToolbarItemTakeoffCalc.disabled = !(isEstimateItemView && !isTotalsView);
  }

  onCloseWbsItemsTable(wbsHierarchyEdited: {
    id: string;
    code: string;
    name: string;
    isOnline: boolean;
    wbsTypes: { id: string; isOnline: boolean; name: string }[];
  }) {
    const wbsHierarchyId = this.editingWbsInEstimateWbsHierarchyId;
    let isOnline = wbsHierarchyEdited.isOnline;

    // in case something changed in the wbs settings panel (name or Online setting), we should copy data
    wbsHierarchyEdited.wbsTypes.forEach((wt) => {
      const wbsTypeEst = this.estimate.wbsTypes.getById(wt.id);
      if (wbsTypeEst) {
        wbsTypeEst.name = wt.name;
        wbsTypeEst.isOnline = wt.isOnline;
      }
    });

    this.editingWbsInEstimateWbsHierarchyId = undefined;

    const wbsHierarchy = this.estimate.wbsHierarchies.find((wh) => wh.id === wbsHierarchyId);
    if (wbsHierarchy) {
      if (wbsHierarchy.isOnline != isOnline) {
        wbsHierarchy.isOnline = isOnline;
      }

      //in case something changed in the wbs settings panel (name or Online setting), we should update name also
      if (wbsHierarchy.name != wbsHierarchyEdited.name) {
        wbsHierarchy.name = wbsHierarchyEdited.name;
      }
    }

    if (this.displayingSpreadsheetAndToolbarAndSidePanel) {
      this.applyRequiredUpdates();
    }
  }

  onWBSCancel() {
    this.sidePanel.focusCloseButton();
    this.isCreateWbsSidePanelViewMode = false;
  }

  onWBSCreate(data: { wbsHierarchy: WbsHierarchyVM; caller: string }) {
    const viewRecTypeId = this.viewState.getViewInfo()?.viewRecTypeId as TypeId;
    this.transition.loadNewWbsHierarchy(data.wbsHierarchy, viewRecTypeId);
    this.setEstimateItemFieldInfoDisplayCategories();

    this.wbsHierarchiesChanged();

    if (data.caller === 'alternate') {
      this.alternateTypeIdsChanged([data.wbsHierarchy.id]);
    }

    this.displayWbsItemsEditPane(data.wbsHierarchy.id, data.caller);

    this.wbsCreateCaller = data.caller;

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
      wbsViewExists = this.views.some((viewInfo) =>
        this.transition.defaultTwineViews.isTotalsByWbsView(viewInfo, wbsType.wbsHierarchy, wbsType)
      );
    } else if (wbsHierarchy) {
      const conds = DefaultTwineViews.getIsWbsHierarchyConditions(wbsHierarchy);
      this.viewState.nonViewInfoConditions = conds;
      this.viewState.itemsHaveLevels = true;
      wbsType = wbsHierarchy.wbsTypes.last();
      wbsViewExists = this.views.some((viewInfo) =>
        this.transition.defaultTwineViews.isTotalsByWbsView(viewInfo, wbsHierarchy)
      );
    }

    this.updateGridGolumnsForWbsType(viewInfo, wbsHierarchy, wbsType);

    this.viewState.refreshGrid(ViewTableRowsChangedReason.conditions);
  }

  updateGridGolumnsForWbsType(viewInfo: ViewInfo, wbsHierarchy: WbsHierarchy, wbsType: WbsType) {
    const isHierarchy = wbsHierarchy != undefined;
    const isAlternate = this.estimate.isAlternateWbsTypeOrHierarchy(wbsType);
    let columnsChanged = false;
    if (viewInfo.viewRecTypeId === TypeId.WbsItem) {
      viewInfo.columns.forEach((column) => {
        if (column.fieldName === WbsItem.nameof('isAlternateActive')) {
          if (column.visible !== isAlternate) {
            column.visible = isAlternate;
            columnsChanged = true;
          }
        } else if (column.fieldName === WbsItem.nameof('isAlternateChildrenExclusive')) {
          let visible = isAlternate && (isHierarchy || !wbsType.isLowestLevel);
          if (column.visible !== visible) {
            column.visible = visible;
            columnsChanged = true;
          }
        } else if (column.fieldName === FieldPath.makeObjectPath(WbsItem.nameof('wbsType'), WbsItem.nameof('name'))) {
          const isVisible = isHierarchy;
          if (column.visible !== isVisible) {
            column.visible = isVisible;
            columnsChanged = true;
          }
        }
      });

      if (columnsChanged) {
        this.viewState.columnsChanged(false);
      }
    }
  }

  ngAfterViewChecked() {
    this.calculateHeight();
    this.changeDetectionRef.detectChanges(); //Is this needed? This should not be called here. It can lead to issues, primarily the "ExpressionChangedAfterItHasBeenCheckedError." This error occurs because ngAfterViewChecked is triggered after Angular has already completed a change detection cycle and verified that the view is stable

    this.sidePanelHeight.set(this.sidePanelContainer?.nativeElement?.offsetHeight ?? 100);
  }

  calculateHeight() {
    if (!this.gridDiv) {
      return;
    }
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
    if (this.titleBarService.titleBarMode === TitleBarMode.Estimate) {
      this.titleBarService.clear();
    }

    this.stateService.clearSelectedAnnotationGroup();
    this.estimateItemFacade.clearEstimateItemsState();
    this.estimatesFacade.openingCanvasTab(false);

    this.destroying = true;
    this.unsubscribe.next();
    this.unsubscribe.complete();

    if (this.translationLanguageChanged) {
      this.translationLanguageChanged.destroy();
      this.translationLanguageChanged = undefined;
    }

    if (this.transition.translationLanguageChanged) {
      this.transition.translationLanguageChanged.destroy();
      this.transition.translationLanguageChanged = undefined;
    }

    if (this.changeSubject) {
      this.changeSubject.unsubscribe();
      this.changeSubject = undefined;
    }

    if (this.undoRedoActiveEntryChangedSubject) {
      this.undoRedoActiveEntryChangedSubject.unsubscribe();
      this.undoRedoActiveEntryChangedSubject = undefined;
    }

    if (this.estimateViewRecManager) {
      this.estimateViewRecManager.destroy();
    }

    this.multiWindowManager.unregister();
  }

  ngAfterViewInit(): void {
    this.modifyCellsModalAdapter = new ModalAdapter(
      ModalAdapterIds.ModifyCells,
      this.modifyCellsModal,
      this.modifyCellsComponent
    );

    this.modalAdapters.push(new ModalAdapter('totalsPage', this.totalsPageConfirmModal));
    this.modalAdapters.push(new ModalAdapter('repriceModal', this.repriceDialog, this.repriceComponent));
    this.modalAdapters.push(
      new ModalAdapter('estimateItemExplorer', this.itemExplorerDialog, this.itemExplorerComponent)
    );
    this.modalAdapters.push(this.modifyCellsModalAdapter);
    this.modalAdapters.push(new ModalAdapter('chooseWbsItem', this.chooseWbsItemDialog, this.chooseWbsItemComponent));
    this.modalAdapters.push(new ModalAdapter('chooseBox', this.chooseBoxDialog, this.chooseBoxComponent));
    this.modalAdapters.push(new ModalAdapter('chooseCrew', this.chooseCrewDialog, this.chooseCrewComponent));

    this.modalAdapters.push(new ModalAdapter('selectModal', this.selectModal, this.selectDialogComponent));
    this.modalAdapters.push(new ModalAdapter('tableModal', this.tableModal, this.tablePopup));
    this.modalAdapters.push(new ModalAdapter(ModalAdapterIds.SimpleModal, this.simpleModal));
    this.modalAdapters.push(
      new ModalAdapter(
        ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal,
        this.updateFromLinkedMeasurementsConfirmModal
      )
    );

    if (this.spreadsheet) {
      this.viewState.showInsertColumnModal = this.spreadsheet.showInsertColumnModal.bind(this.spreadsheet);
    }
  }

  simplePopupOk() {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == ModalAdapterIds.SimpleModal);
    if (modalAdapter) {
      modalAdapter.confirmClicked();
    }
    this.simpleModal.hide();
  }

  updateFromLinkedMeasurementsConfirmOk() {
    const modalAdapter = this.modalAdapters.find(
      (mw) => mw.id == ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal
    );
    if (modalAdapter) {
      modalAdapter.confirmClicked();
    }
    this.updateFromLinkedMeasurementsConfirmModal.hide();
  }

  updateFromLinkedMeasurementsConfirmCancel() {
    const modalAdapter = this.modalAdapters.find(
      (mw) => mw.id == ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal
    );
    if (modalAdapter) {
      modalAdapter.cancelClicked();
    }
    this.updateFromLinkedMeasurementsConfirmModal.hide();
  }

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      //Commented the below line and added next line to prevent add Estimate component from loading before clicking Add estimate button.
      //this.estimateAddItem.initialize();
      this.showAddItemScreen = true;

      if (this.estimate.estimateInfo.sections.wbs.attributeWbsTypeIds) {
        this.attributeWbsTypeIds = [...this.estimate.estimateInfo.sections.wbs.attributeWbsTypeIds];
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

  showChooseWbsItemDialog() {
    this.executeCommand(EstimateItemCommandNames.ChooseWbsItem);
  }

  closeChooseWbsItemDialog(event: string, confirmClicked: boolean) {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'chooseWbsItem');
    if (modalAdapter) {
      if (confirmClicked) {
        modalAdapter.confirmClicked(event);
      } else {
        modalAdapter.cancelClicked();
      }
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

  closeEstimateAddItemPopup(
    event: { takeoffItems?: AddEstimateTakeoffItem[]; attributeWbsTypeIds?: string[] },
    confirmClicked: boolean
  ) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }

    if (confirmClicked && event?.takeoffItems) {
      const takeoffItems = event.takeoffItems;
      if (takeoffItems.length) {
        this.estimateIsLoading.set(true);

        // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
        takeoffItems.map((item) => {
          // item.code is string, empty or not, but not null/undefined
          const tokens = item.code.split(':');
          if (tokens.length > 1) {
            item.code = tokens[1].trim();
          }
        });

        //request focus on the first variable only when adding items from cost library
        this.requestFocusOnFirstVariable = true;

        // convert the items to real estimateitems and process that
        this.doProcessAddedEstimateItems(takeoffItems.map((i) => i.toEstimateItem(this.estimate)));
      }
    }

    const oldValue = this.estimate.estimateInfo.sections.wbs.attributeWbsTypeIds;
    const newValue = event.attributeWbsTypeIds ?? [];

    if (JSON.stringify(oldValue) != JSON.stringify(newValue)) {
      //save changes to selected wbs attributes even if cancel the dialog
      this.estimate.estimateInfo.sections.wbs.attributeWbsTypeIds = newValue;
      let trackableChangeUpdate = new TrackableChangeUpdate(
        this.estimate.estimateInfo.id,
        this.estimate.estimateInfo.id,
        TypeId.EstimateInfo,
        this.fieldNameForAlternateIds,
        oldValue,
        newValue
      );
      trackableChangeUpdate.changeMethod = ChangeMethod.AddItemFromBrowser;
      this.estimateDataAccess.updateItem(
        TypeId.EstimateInfo,
        this.estimate.estimateInfo,
        this.fieldNameForAlternateIds,
        trackableChangeUpdate,
        trackableChangeUpdate.changeMethod
      );
    }
  }

  doProcessAddedEstimateItems(estimateItems: EstimateItem[], whoAdded?: string) {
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
        estimateItemAssemblyHeaderId = ei.assemblyHeaderId;
        estimateItemParentHeader.order = this.estimate.getNextEstimateItemOrder();

        estimateItemParentHeader.afterIdsLoaded();

        assemblyItems.push(estimateItemParentHeader);

        // update the order field (this really should be the job of the service with the result coming back from signalR, but we don't have that yet.)
        ei.childItems.forEach((eim) => {
          eim.order = this.estimate.getNextEstimateItemOrder();
          eim.completeCostItems();
          assemblyItems.push(eim);
        });

        const estimateItemParentFooter = new EstimateItemParentFooter(this.estimate, this.estimate.getNewRecordId());

        // let each other know about the other
        estimateItemParentHeader.estimateItemParentFooter = estimateItemParentFooter;
        estimateItemParentFooter.estimateItemParentHeader = estimateItemParentHeader;

        estimateItemParentFooter.description = `(${this.translation.translate('estimates.estimate.endAssembly')}: ${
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
      const items = clItems.filter((i) => i.imageId !== '' || null || undefined);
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
                i.imageId = '';
                i.imageName = '';
              });
              estItems.push(...clItems, ...assemblyItems);
              this.transition.addEstimateItems(this.estimate, estItems);
              this.processEstItems(estItems, whoAdded);
            }
          }
        );
      } else {
        estItems.push(...clItems, ...assemblyItems);
        this.transition.addEstimateItems(this.estimate, estItems);
        estItems.forEach((ei) => ei.ensureUnassignedWbsItems());
        this.processEstItems(estItems, whoAdded);
      }
    }

    // persist the items *after* we have added them to the estimate
  }

  processEstItems(estItems: EstimateItem[], whoAdded?: string) {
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

    if (calculateTotalsPage) {
      this.estimateViewRecManager.calculateTotalsPage();
    }

    if (estItems.length) {
      // Give it time to add (to server AND grid)
      setTimeout(() => {
        const multiWindowServiceAdd = whoAdded === 'multiWindowService';
        const callback = (rowIndex: number) => this.focusedItemRowCallback(rowIndex, multiWindowServiceAdd);
        if (this.transition) {
          this.transition.refreshGridAfterAddingItems(
            estItems.map((item) => item.id),
            callback
          );
        }
        this.estimateIsLoading.set(false);
        if (multiWindowServiceAdd) {
          this.multiWindowManager.sendMessageToChild('estimateItemAddedSuccessfully');
        }

        if (this.requestFocusOnFirstVariable && this.takeoffCalculator) {
          this.takeoffCalculator.focusFirstVariable = true;
        }
        this.requestFocusOnFirstVariable = false;
      }, 1000);
    }
  }

  focusedItemRowCallback(rowIndex: number, multiWindowServiceAdd: boolean) {
    if (!multiWindowServiceAdd) {
      if (rowIndex < 0) {
        this.showSnackbar(
          this.translation.translate('estimates.snackbar.noAddedItemIsInView'),
          SnackbarEntryMessageType.Warning
        );
      }
    } else if (rowIndex < 0) {
      this.multiWindowManager.sendMessageToChild('estimateItemAddedNotVisible');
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

  changeView(viewId: string, synchronous = false) {
    this.viewToChangeToId = viewId;
    this.doChangeView(synchronous);
    this.viewToChangeToId = undefined;

    this.queryCommand(SpreadsheetRowCellCommandNames.CombineLikeItems, true);

    const row = this.viewState.getActiveRow();
    this.spreadSheetSelectedItemChanged(row);
    this.changeHistorySelectionChanged();
  }

  onPromptSaveView(viewId: string) {
    this.viewToChangeToId = viewId;

    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('estimates.estimate.saveViewTitle');
    data.paragraphs = [
      this.translation.translate('estimates.estimate.saveViewPara', { name: this.viewState.getViewInfo().name }),
    ];
    data.cancelText = this.translation.translate('noButton');
    data.okText = this.translation.translate('yesButton');
    data.confirmText = '';

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  totalsPageConfirmOk() {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'totalsPage');
    if (modalAdapter) {
      modalAdapter.confirmClicked();
    }
  }

  totalsPageConfirmCancel() {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'totalsPage');
    if (modalAdapter) {
      modalAdapter.cancelClicked();
    }
  }

  canDeactivate() {
    if (!this.viewHasBeenEdited) {
      return true;
    }

    this.deactivating = true;
    this.onPromptSaveView(undefined);
    return this.promptSaveSubject;
  }

  contextMenuItemClicked(sender: ContextMenu) {
    if (sender) {
      const command = sender.selectedItem as ContextMenuCommand;
      if (command && !command.disabled) {
        this.executeCommand(command.name, { spinnerController: this.spinnerController });
        if (
          command.name == SpreadsheetRowCellCommandNames.ClipboardCopy ||
          command.name == SpreadsheetRowCellCommandNames.ClipboardCut
        ) {
          this.spreadSheetClipboardChanged();
        }
      }
      this.spreadSheetSelectionChanged();
    }
  }

  // Item exclusion for print/export
  private readonly totalFunctors = {
    itemExcludedFunc: (dataItem: TotalsPageRowItem): boolean => dataItem.excludeFromReports,
    beforePrintFunc: (dataItem: TotalsPageRowItem): void => {
      if (
        dataItem.type === TotalsPageRowItemType.Spacer ||
        dataItem.type === TotalsPageRowItemType.TabularSpacer ||
        dataItem.type === TotalsPageRowItemType.LedgerSpacer
      ) {
        dataItem.name = '&nbsp;';
      }
    },
    afterPrintFunc: (dataItem: TotalsPageRowItem): void => {
      if (
        dataItem.type === TotalsPageRowItemType.Spacer ||
        dataItem.type === TotalsPageRowItemType.TabularSpacer ||
        dataItem.type === TotalsPageRowItemType.LedgerSpacer
      ) {
        dataItem.name = '';
      }
    },
  };

  get printExportFunctors() {
    return this.isTotalsPageView(this.viewState.getViewInfo()) ? this.totalFunctors : undefined;
  }

  isTakeoffView(view: ViewInfo) {
    let isTakeoffView = false;
    if (view && view.key === ViewInfoKeys.Takeoff) {
      isTakeoffView = true;
    }

    return isTakeoffView;
  }

  isTotalsPageView(view: ViewInfo) {
    return view?.key === ViewInfoKeys.TotalsPage || view?.key === ViewInfoKeys.TotalsPageLedger;
  }

  get isSortingViewDisabled(): boolean {
    const viewInfo = this.viewState.getViewInfo();
    return this.isTakeoffView(viewInfo) || this.isTotalsPageView(viewInfo);
  }

  get sortingViewDisabledEmptyStateData(): EmptyStateData {
    if (!this.isSortingViewDisabled) {
      return undefined;
    }

    const viewInfo = this.viewState.getViewInfo();
    let keyGuide = '';
    if (this.isTakeoffView(viewInfo)) {
      keyGuide = 'sortingPanel.disabledTakeoffViewGuide';
    } else if (this.isTotalsPageView(viewInfo)) {
      keyGuide = 'sortingPanel.disabledTotalsPageViewGuide';
    }

    const emptyStateData = new EmptyStateData();
    emptyStateData.title = this.translation.translate('sortingPanel.disabledText');
    if (keyGuide) {
      emptyStateData.innerText = this.translation.translate(keyGuide);
    }

    return emptyStateData;
  }

  get isFilteringViewDisabled(): boolean {
    const viewInfo = this.viewState.getViewInfo();
    return this.isTakeoffView(viewInfo) || this.isTotalsPageView(viewInfo);
  }

  get filteringViewDisabledEmptyStateData(): EmptyStateData {
    if (!this.isFilteringViewDisabled) {
      return undefined;
    }

    const viewInfo = this.viewState.getViewInfo();
    let keyGuide = '';
    if (this.isTakeoffView(viewInfo)) {
      keyGuide = 'filteringPanel.disabledTakeoffViewGuide';
    } else if (this.isTotalsPageView(viewInfo)) {
      keyGuide = 'filteringPanel.disabledTotalsPageViewGuide';
    }

    const emptyStateData = new EmptyStateData();
    emptyStateData.title = this.translation.translate('filteringPanel.disabledText');
    if (keyGuide) {
      emptyStateData.innerText = this.translation.translate(keyGuide);
    }

    return emptyStateData;
  }

  private doChangeView(synchronousRefresh = false) {
    const viewToChangeToId = this.viewToChangeToId; // get red of this class-level variable at some point
    const oldViewInfo = this.viewState.getViewInfo();
    const oldViewInfoViewRecTypeId = oldViewInfo.viewRecTypeId;
    let viewRecTypeIdChanged = false;

    if (this.selectedEstimateViewId !== viewToChangeToId) {
      this.viewState.setSelectionToCell(0, 0);
    }

    //On selecting the active view option, the chips are getting removed so added the below condition
    if (
      viewToChangeToId === this.viewInfoLoader.getDefaultViewId() ||
      this.selectedEstimateViewId !== viewToChangeToId
    ) {
      this.selectedEstimateViewId = viewToChangeToId;

      if (viewToChangeToId) {
        const view = this.views.find((ev) => ev.id === viewToChangeToId);
        if (view) {
          viewRecTypeIdChanged = view.viewRecTypeId != oldViewInfoViewRecTypeId;

          this.viewState.nonViewInfoConditions = [];
          this.viewState.nonInsertableFieldInfoNames = [];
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
          } else if (view.viewRecTypeId == TypeId.TotalsPageItem || view.viewRecTypeId == TypeId.TotalsPageRowItem) {
            if (view.key === ViewInfoKeys.TotalsPage) {
              this.viewState.nonViewInfoConditions = EstimateComponent.getTabularTotalsPageConditions();
              this.viewState.nonInsertableFieldInfoNames = this.getTabularTotalsPageNonInsertableFieldInfoNames();
            } else if (view.key === ViewInfoKeys.TotalsPageLedger) {
              this.viewState.nonViewInfoConditions = EstimateComponent.getLedgerTotalsPageConditions();
              this.viewState.nonInsertableFieldInfoNames = this.getLedgerTotalsPageNonInsertableFieldInfoNames();
            }
          } else if (view.viewRecTypeId === TypeId.WbsItem) {
            this.updateWbsItemGridByWbsType(view, this.selectedWbsTypeIdForWbsItemGrid);
          }

          if (viewRecTypeIdChanged) {
            this.transition.setUpViewManagerForEstimate(this.estimate, view.viewRecTypeId as TypeId);
          }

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
          this.panelToolbarChangeView(
            view.viewRecTypeId === TypeId.EstimateItem,
            view.key === ViewInfoKeys.Takeoff,
            view.key === ViewInfoKeys.TotalsPage || view.key === ViewInfoKeys.TotalsPageLedger
          );
          this.changeHelper.changeView(view.viewRecTypeId);

          // MEPTW-2135: Refresh if applicable
          const hasGroupBy = view.sorts && view.sorts.some((sort) => sort.groupHeadDescripOrName !== undefined);
          if (hasGroupBy) {
            setTimeout(() => {
              if (!this.destroying) {
                this.viewState.refreshGrid(ViewTableRowsChangedReason.refresh);
              }
            }, 250);
          }

          if (view.viewRecTypeId === TypeId.EstimateItem) {
            this.statusbarEntries = this.estimateStatusBar.statusbarEntries;
          } else {
            this.statusbarEntries = this.estimateStatusBar.statusbarEntriesWithoutItem;
          }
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

  // Moved from ViewState to break cyclic dependencies, since that is in ui-common and ViewInfoLoader is in shared estimates feature
  private restoreViewFromViewInfoLoader(
    viewState: ViewState,
    view: ViewInfo,
    viewInfoLoader: ViewInfoLoader
  ): ViewInfo {
    const found = viewInfoLoader.restoreView(view);
    if (viewState._viewInfo && viewState._viewInfo.id === view.id) {
      viewState._viewInfo = found;
    }
    return found;
  }

  private restoreView(view: ViewInfo): ViewInfo {
    let found: ViewInfo;
    if (view.key == ViewInfoKeys.ItemTotalsByWbs) {
      this.loadItemTotalsByWbsViews();
      found = this.views.find((uv) => uv.id === view.id);
    } else {
      const index = this.views.indexOf(this.views.mustFind((uv) => uv.id === view.id));
      found = this.restoreViewFromViewInfoLoader(this.viewState, view, this.viewInfoLoader);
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

      case MoreKeys.Pin:
        this.viewInfoLoader.getPinnedViews().subscribe((pinnedViews) => {
          let pinned = { id: view.id, type: view.type, name: view.name };
          pinnedViews = [...pinnedViews];
          pinnedViews.push(pinned);

          this.viewInfoLoader.savePinnedViews(pinnedViews);
        });
        break;

      case MoreKeys.UnPin:
        this.viewInfoLoader.getPinnedViews().subscribe((pinnedViews) => {
          if (pinnedViews.length > 0) {
            let pinnedView = pinnedViews.find((p) => p.id === view.id && p.type === view.type);
            pinnedViews = [...pinnedViews];
            pinnedViews.remove(pinnedView);
            this.viewInfoLoader.savePinnedViews(pinnedViews);
          }
        });
        break;

      default:
        this.viewPopup.init(op, view, this.views);
        this.viewModal.show();
        break;
    }
  }

  private saveView(view: ViewInfo, showSnackbar = true) {
    this.viewInfoLoader.updateViewInfo(view);

    if (showSnackbar) {
      this.showSnackbar(this.translation.translate('view.snackbar.viewUpdateSuccess'));
    }
  }

  onKeyUpGridOptions(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        this.closeGridOptionsModal(this.gridOptionsPopup.gridOptions);
        break;
      case KeyboardEventKey.Escape:
        this.gridOptionsModal.hide();
        break;
    }
  }

  showGridOptions() {
    this.userAppSettingManager
      .getSettingByKeys(
        FieldPath.nameof<UserDataModelValue>('gridSettings'),
        FieldPath.nameof<UserAppSettingsGridSettings>('gridOptions')
      )
      .pipe(take(1))
      .subscribe((gridOptions: GridOptions) => {
        this.gridOptionsPopup.gridOptions = gridOptions ? { ...gridOptions } : new GridOptions();
        this.gridOptionsModal.show();
      });
  }

  closeGridOptionsModal(gridOptions: GridOptions) {
    if (gridOptions) {
      this.userAppSettingManager.setSettingByKeys(
        gridOptions,
        FieldPath.nameof<UserDataModelValue>('gridSettings'),
        FieldPath.nameof<UserAppSettingsGridSettings>('gridOptions')
      );

      this.spreadsheet.setGridOptions(gridOptions);
    }

    this.gridOptionsModal.hide();
  }

  closeTableModal(event) {
    if (event) {
      const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'tableModal');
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
        this.showSnackbar(this.translation.translate('view.snackbar.viewDeleteSuccess'));
        // Just pick Takeoff as next
        this.changeView(ViewInfoKeys.Takeoff);
        break;
      case ViewInfoOperations.Rename:
        // Edited view won't have Rename
        this.viewInfoLoader.updateViewInfo(this.viewState.getViewInfo());
        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate('view.snackbar.viewUpdateSuccess'));
        break;
      case MoreKeys.Duplicate:
        this.viewInfoLoader.addViewInfo(data.clone);
        this.viewMenuResult = data;
        // Also switch view to duplicated
        this.changeView(data.clone.id);
        this.showSnackbar(this.translation.translate('view.snackbar.viewDuplicateSuccess'));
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
        this.showSnackbar(this.translation.translate('view.snackbar.viewUpdateSuccess'));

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
  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this.snackbarService.show('twineworkspace-estimates', messageType, message, actionType);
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
        this.setTakeoffCalculatorEstimateItem(estimateItem);
        break;
    }
    this.selectedPanelToolbarName = this.panelToolbarHelper.items.mustFind((it) => it.selected).name;
    if (this.sidePanelTitlePrefixes[this.selectedPanelToolbarName]) {
      this.sidePanelTitle = this.sidePanelTitlePrefixes[this.selectedPanelToolbarName] + ' - ' + this.sidePanelTitle;
    }

    this.onOpenSidePanel();
  }

  onEditWbsItems(data: { wbsTypeId: string; caller: string }) {
    this.displayWbsItemsEditPane(data.wbsTypeId, data.caller);
  }

  displayWbsItemsEditPane(wbsTypeId: string, caller: string) {
    const wbsHierarchy = this.estimate.wbsHierarchies.find(
      (wh) => wh.id === wbsTypeId || wh.wbsTypes.some((wt) => wt.id === wbsTypeId)
    );

    this.editingWbsInEstimateWbsHierarchyId = wbsHierarchy?.id;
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
    this.expandCollapseTitles[0] = this.translation.translate(prefix + 'expand');
    this.expandCollapseTitles[1] = this.translation.translate(prefix + 'collapse');

    if (this.selectedPanelToolbarName) {
      this.sidePanelTitle = this.translation.translate(prefix + this.selectedPanelToolbarName + '.panelTitle');
      if (this.sidePanelTitlePrefixes[this.selectedPanelToolbarName]) {
        this.sidePanelTitle = this.sidePanelTitlePrefixes[this.selectedPanelToolbarName] + ' - ' + this.sidePanelTitle;
      }
    }
  }

  get alternateWbsTypeIds() {
    return this.estimate?.estimateInfo.sections.wbs.alternateWbsTypeIds ?? [];
  }

  get estimateHierarchies(): WbsHierarchy[] {
    return [
      ...this.estimate.wbsHierarchies.filter(
        (wh) => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId == this.estimate.id
      ),
    ];
  }

  private wbsHierarchiesChanged() {
    this.loadItemTotalsByWbsViews();
    this.reloadAlternateComponent();
    this.loadCombineLikeItemsInfo();
  }

  // works with wbsHierarchyId or any of the member wbsTypeIds
  private alternateUsesWbsType(wbsTypeId: string): boolean {
    const wbsHierarchy = this.estimate.wbsHierarchies.find(
      (wh) => wh.id === wbsTypeId || wh.wbsTypes.some((wt) => wt.id === wbsTypeId)
    );
    return (
      wbsHierarchy != undefined &&
      this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds.indexOf(wbsHierarchy.id) >= 0
    );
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
  refreshOnWbsItemAddedUpdatedDeleted(wbsTypeId: string, wbsItemId: string, changeType: ChangeType) {
    const wbsHierarchy = this.estimate.wbsHierarchies.find(
      (wh) => wh.id === wbsTypeId || wh.wbsTypes.some((wt) => wt.id === wbsTypeId)
    );

    // in case the WbsHierarchy has been deleted, assume we need to do a full refresh
    let needy = { needsRefresh: true, reason: ViewTableRowsChangedReason.conditions };
    if (wbsHierarchy) {
      needy = this.gridNeedsRefreshForWbsChange(wbsHierarchy.wbsTypes, changeType);
    } else if (changeType === ChangeType.Delete) {
      const viewRecTypeId = this.viewState.getViewInfo()?.viewRecTypeId as TypeId;
      this.transition.refreshFieldInfoOnWbsDelete(viewRecTypeId);
    }
    if (needy.needsRefresh) {
      this.updatesRequired.refreshGrid = true;
      if (needy.reason === ViewTableRowsChangedReason.conditions) {
        this.updatesRequired.refreshGridReasonConditions = true;
      } else if (needy.reason === ViewTableRowsChangedReason.sorts) {
        this.updatesRequired.refreshGridReasonSorts = true;
      }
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
      if (this.updatesRequired.refreshGridReasonConditions) {
        reason = ViewTableRowsChangedReason.conditions;
      } else if (this.updatesRequired.refreshGridReasonSorts) {
        reason = ViewTableRowsChangedReason.sorts;
      }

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
            const fieldNamePrefix = EstimateItem.composeWbsItemFieldName(wbsType) + '.';
            if (view.conditions.some((condition) => condition.fieldName.startsWith(fieldNamePrefix))) {
              conditionsAffected = true;
            } else if (view.sorts.some((sort) => sort.fieldName.startsWith(fieldNamePrefix))) {
              sortsAffected = true;
            }
          });
        } else {
          const fieldNamePrefix = EstimateItem.nameof('wbsItemsByCode') + '.';
          if (view.conditions.some((condition) => condition.fieldName.startsWith(fieldNamePrefix))) {
            conditionsAffected = true;
          } else if (view.sorts.some((sort) => sort.fieldName.startsWith(fieldNamePrefix))) {
            sortsAffected = true;
          }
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
  wbsHierarchyDeleted(wbsTypeId: string) {
    this.loadItemTotalsByWbsViews();
    this.loadCombineLikeItemsInfo();

    if (this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds.indexOf(wbsTypeId) >= 0) {
      const oldValue = [...this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds];
      this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds.remove(wbsTypeId);
      this.updateEstimateInfo({ fieldName: this.fieldNameForAlternateIds, oldValue: oldValue });
      this.reloadAlternateComponent();
      this.updateAlternateAndRefresh();
    } else {
      this.reloadAlternateComponent();
    }
  }

  alternateTypeIdsChanged(ids: string[]) {
    const oldValue = this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds;
    this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds = ids;
    this.updateEstimateInfo({ fieldName: this.fieldNameForAlternateIds, oldValue: oldValue });
    this.updateAlternateAndRefresh();
  }

  private updateAlternateAndRefresh(wbsItemSingle?: WbsItem) {
    this.estimate.updateAlternateActivation(wbsItemSingle);
    this.estimateViewRecManager.calculateTotalsPage();

    if (this.viewTypeIsEstimateItem) {
      // in case there are items visible whose isActive state has changed
      this.viewState.invalidateGrid(false);

      const view = this.viewState.getViewInfo();
      if (!this.isTakeoffView(view)) {
        this.executeCommand(SpreadsheetRowCellCommandNames.Refresh);
      }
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
              WbsItem.nameof('isAlternateActive'),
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
    if (data.fieldName === 'name') {
      if (this.titleBarService.titleBarMode === TitleBarMode.Estimate) {
        this.titleBarService.updateTitleBarItemName(this.estimate.id, this.estimate.name);
      }

      this.estimate.mepEstimate.name = this.estimate.name;

      // For 2D takeoff pages
      this.multiWindowManager.sendMessageToChild('renameEstimate', {
        estimate: this.estimate.mepEstimate.mepEstimateDto,
      });

      this.sharedEstimateService.updateEstimateName(this.estimate.id, this.estimate.name);

      let estimateFieldName = data.fieldName;
      let newValue = FieldPath.getValueFromPropertyPath(this.estimate, estimateFieldName);
      let trackableChangeUpdate = new TrackableChangeUpdate(
        this.estimate.id,
        this.estimate.id,
        TypeId.Estimate,
        estimateFieldName,
        data.oldValue,
        newValue
      );

      trackableChangeUpdate.baseItemId = this.estimate.id;
      trackableChangeUpdate.changeMethod = ChangeMethod.Edit;

      this.estimateDataAccess.updateItem(
        TypeId.Estimate,
        this.estimate,
        estimateFieldName,
        trackableChangeUpdate,
        ChangeMethod.Edit
      );

      const cm = this.changeHelper.toChangeModel(
        localStorage.getItem('userId'),
        localStorage.getItem('userName'),
        trackableChangeUpdate
      );
      this.changeHelper.receiveChange(cm);

      this.estimatesFacade.updateEstimate(cloneDeep(this.estimate.mepEstimate.mepEstimateDto));
    }
  }

  updateEstimateInfo(data: { fieldName: string; oldValue: any }) {
    if (data.fieldName === this.fieldNameForAlternateIds) {
      const alternateIds = this.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds ?? [];
      this.estimate.alternateWbsTypeCodes = [];
      alternateIds.forEach((id) => {
        let wbsType: WbsType;
        const wbsHierarchy = this.estimate.wbsHierarchies.getById(id);
        if (wbsHierarchy) {
          wbsType = wbsHierarchy.wbsTypes.last();
        } else {
          wbsType = this.estimate.wbsTypes.getById(id);
        }

        if (wbsType) {
          this.estimate.alternateWbsTypeCodes.push(wbsType.code);
        }
      });
    }

    let estimateFieldName = Estimate.nameof('estimateInfo') + '.' + data.fieldName;
    let newValue = FieldPath.getValueFromPropertyPath(this.estimate.estimateInfo, data.fieldName);
    let trackableChangeUpdate = new TrackableChangeUpdate(
      this.estimate.id,
      this.estimate.id,
      TypeId.Estimate,
      estimateFieldName,
      data.oldValue,
      newValue
    );

    this.estimate.mepEstimate.setFieldValue(trackableChangeUpdate.baseChangeFieldName, newValue);

    trackableChangeUpdate.baseItemId = this.estimate.id;
    trackableChangeUpdate.changeMethod = ChangeMethod.Edit;

    this.estimateDataAccess.updateItem(
      TypeId.Estimate,
      this.estimate,
      estimateFieldName,
      trackableChangeUpdate,
      ChangeMethod.Edit
    );

    // possible that some header rows getters might use these job size or job unit
    if (data.fieldName === this.fieldNameForJobSize || data.fieldName === this.fieldNameForJobUnit) {
      this.viewState.invalidateGrid(false);
    }

    this.estimatesFacade.updateEstimate(cloneDeep(this.estimate.mepEstimate.mepEstimateDto));

    const cm = this.changeHelper.toChangeModel(
      localStorage.getItem('userId'),
      localStorage.getItem('userName'),
      trackableChangeUpdate
    );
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
        obj.canOpenChooser =
          (item.isNormalItem || item.isCombinedTotalItem) && !(item instanceof EstimateItemParentFooter);
        obj.isReadOnly = !item.fieldChangeAllowed(fieldName, ChangeMethod.SelectFromList);
      } else if (
        EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('code')) ||
        EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('nameFromCode'))
      ) {
        const cit = item.getCostItemAndTypeFromFieldName(fieldName);
        const costCategory = cit?.costType?.costCategory;

        if (costCategory == CostCategory.Labor) {
          obj.isChoosableColumn = true;
          obj.canOpenChooser = true;
          obj.isReadOnly = false;
        }
      }
    }

    return obj;
  };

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

    if (!totalsPageItem.isSpacer) {
      this.estimateViewRecManager.calculateTotalsPage();
    }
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

    if (!totalsPageItem.isSpacer) {
      this.estimateViewRecManager.calculateTotalsPage();
    }
  }

  setTakeoffCalculatorEstimateItem(estimateItem: EstimateItem) {
    if (!estimateItem) {
      this.sendMultiWindowSelectedItemMessage(this.estimate.id, 'estimateItem'); // no item sent
    } else {
      if (estimateItem.isAssemblyHeader || estimateItem.isNormalItem) {
        const estimateItemJson = this.getEstimateItemJsonWithChildItems(estimateItem);
        this.sendMultiWindowSelectedItemMessage(this.estimate.id, 'takeoffEstimateItem', estimateItemJson);
      } else {
        const estimateItemJson = estimateItem.toJSON();
        this.sendMultiWindowSelectedItemMessage(this.estimate.id, 'estimateItem', estimateItemJson);
      }
    }

    this.takeoffCalculatorEstimateItem = estimateItem;
    if (this.takeoffQuantityChange) {
      this.takeoffQuantityChange.takeoffCalculatorEstimateItem = estimateItem;
    }
  }

  public estimateItemsDeleted(estimateItems: EstimateItem[]) {
    const changes: { takeoffId: string; annotationsBefore: string[]; annotationsAfter: string[] }[] = [];
    estimateItems.forEach((estimateItem) => {
      const annotationsBefore = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);

      if (annotationsBefore.length) {
        const otherWithSameTakeoffId = this.estimate.estimateItems.find(
          (ei) => ei.takeoffId === estimateItem.takeoffId && ei.id !== estimateItem.id
        );
        if (!otherWithSameTakeoffId) {
          changes.push({
            takeoffId: estimateItem.takeoffId,
            annotationsBefore: annotationsBefore,
            annotationsAfter: [],
          });
        }
      }
    });

    if (changes.length) {
      // send to graphical takeoff window so it can update
      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.AnnotationsChanged, changes);

      this.takeoffQuantityChange.applyAnnotationsChangesToService(changes);
    }
  }

  onShowPassReview(pass: Pass) {
    if (pass && pass.type !== PassType.New) {
      const key = 'passes.passReviewPrefix';
      const prefix = this.translation.translate(key);
      this.sidePanelTitlePrefixes[PtbItemNames.takeoffCalculator] = prefix;
    } else if (this.sidePanelTitlePrefixes[PtbItemNames.takeoffCalculator]) {
      delete this.sidePanelTitlePrefixes[PtbItemNames.takeoffCalculator];
    }

    if (this.selectedPanelToolbarName === PtbItemNames.takeoffCalculator) {
      const prefix = 'estimates.estimate.panelToolbar.' + PtbItemNames.takeoffCalculator;
      this.sidePanelTitle = this.translation.translate(prefix + '.panelTitle');
      if (this.sidePanelTitlePrefixes[this.selectedPanelToolbarName]) {
        this.sidePanelTitle = this.sidePanelTitlePrefixes[this.selectedPanelToolbarName] + ' - ' + this.sidePanelTitle;
      }
    }
  }

  onMoveSelectionToNextPrevItem(event: { previous: boolean; moveToZero: boolean }) {
    if (this.viewTypeIsEstimateItem) {
      const selection = this.viewState.getSelection();
      // Remove this console.log when MEPTW-5879 no longer has issues from the 2D Takeoff Calculator
      console.log(
        "estimate component onMoveSelectionToNextPrevItem invoked with 'previous' set to " +
          event.previous +
          ' at time ' +
          new Date().toISOString()
      );

      if (selection.range) {
        const currentRowIndex = selection.range.row1;

        this.moveToQuantifyNextPrevEstimateItem(currentRowIndex, event.previous, event.moveToZero);
      }
    }
  }

  getTakeoffQuantityColumnIndex(): number {
    let index = this.viewState.columns.findIndex(
      (column) => column.fieldName === EstimateItem.nameof('takeoffQuantity')
    );
    if (index < 0) {
      index = this.viewState.columns.findIndex(
        (column) => column.fieldName === EstimateItem.nameof('takeoffQuantityAdjusted')
      );
    }

    return index;
  }

  getDescriptionColumnIndex(): number {
    return this.viewState.columns.findIndex((column) => column.fieldName === EstimateItem.nameof('description'));
  }

  getNextQuantifiableEstimateItemRowIndex(currentRowIndex: number, moveToNextZeroTakeoffQty = false): number {
    const currentRow = this.viewState.getRowAtIndex(currentRowIndex);
    const rowCount = this.viewState.viewStateRows.rowCount;
    const viewInfo = this.viewState.getViewInfo();
    const isTakeoffView = this.isTakeoffView(viewInfo);
    let newRowIndex = currentRowIndex;

    if (currentRowIndex <= rowCount && ViewRow.isDataItemRow(currentRow)) {
      for (let ix = currentRowIndex + 1; ix < rowCount; ++ix) {
        const row = this.viewState.getRowAtIndex(ix);
        if (!ViewRow.isDataItemRow(row)) {
          newRowIndex = ix;
          break;
        }

        if (row.dataItem instanceof EstimateItem) {
          const estimateItem = row.dataItem as EstimateItem;

          if (estimateItem.isCombinedTotalItem) {
            continue;
          }

          if (isTakeoffView) {
            if (estimateItem.isAssemblyMember || estimateItem.isAssemblyFooter) {
              continue;
            }

            if (moveToNextZeroTakeoffQty && estimateItem.takeoffQuantity !== 0) {
              continue;
            }

            if (estimateItem.isAssemblyHeader) {
              newRowIndex = ix;
              break;
            }
          } else {
            if (!estimateItem.isNormalItem) {
              continue;
            }

            if (moveToNextZeroTakeoffQty && estimateItem.takeoffQuantity !== 0) {
              continue;
            }
          }

          newRowIndex = ix;
          break;
        }
      }
    }

    return newRowIndex;
  }

  getPrevQuantifiableEstimateItemRowIndex(currentRowIndex: number, moveToPrevZeroTakeoffQty = false): number {
    let newRowIndex = currentRowIndex;
    const viewInfo = this.viewState.getViewInfo();
    const isTakeoffView = this.isTakeoffView(viewInfo);

    if (currentRowIndex) {
      for (let ix = currentRowIndex; ix; --ix) {
        const row = this.viewState.getRowAtIndex(ix - 1);
        if (row.dataItem instanceof EstimateItem) {
          const estimateItem = row.dataItem as EstimateItem;

          if (estimateItem.isCombinedTotalItem) {
            continue;
          }

          if (isTakeoffView) {
            if (estimateItem.isAssemblyMember || estimateItem.isAssemblyFooter) {
              continue;
            }

            if (moveToPrevZeroTakeoffQty && estimateItem.takeoffQuantity !== 0) {
              continue;
            }

            if (estimateItem.isAssemblyHeader) {
              newRowIndex = ix - 1;
              break;
            }
          } else {
            if (!estimateItem.isNormalItem) {
              continue;
            }

            if (moveToPrevZeroTakeoffQty && estimateItem.takeoffQuantity !== 0) {
              continue;
            }
          }

          newRowIndex = ix - 1;
          break;
        }
      }
    }

    return newRowIndex;
  }

  moveToQuantifyNextPrevEstimateItem(currentRowIndex: number, previous: boolean, moveToNextZeroTakeoffQty = false) {
    let newRowIndex: number;
    if (previous) {
      newRowIndex = this.getPrevQuantifiableEstimateItemRowIndex(currentRowIndex, moveToNextZeroTakeoffQty);
    } else {
      newRowIndex = this.getNextQuantifiableEstimateItemRowIndex(currentRowIndex, moveToNextZeroTakeoffQty);
    }

    if (newRowIndex !== currentRowIndex) {
      let colIndex = this.getTakeoffQuantityColumnIndex();
      if (colIndex < 0) {
        colIndex = this.getDescriptionColumnIndex();
      }

      if (newRowIndex >= 0 && colIndex >= 0) {
        this.viewState.setSelectionToCell(newRowIndex, colIndex);
      } else if (newRowIndex >= 0) {
        this.viewState.setSelectionToRow(newRowIndex);
      }

      if (newRowIndex >= 0) {
        this.viewState.gridSelectedItemChangedHandler();
      }
    }
  }

  setEstimateItemFieldInfoDisplayCategories() {
    if (this.transition) {
      this.estimateItemFieldInfoDisplayCategories = [
        ...this.transition.loadFieldDisplayCategories(TypeId.EstimateItem),
      ];
    }
  }

  setManageTotalsPagePanelVisibilty(visible: boolean) {
    this.setEstimateItemFieldInfoDisplayCategories();
    this.panelToolbarHelper.deselectSelected();

    this.showManageTotalsPage = visible;
    if (!this.showManageTotalsPage) {
      setTimeout(() => {
        this.viewState.refreshGrid(ViewTableRowsChangedReason.refresh);
        if (!visible) {
          this.changeHistorySelectionChanged();
        }
      }, 250);
    }
  }

  //Item Explorer
  openItemExplorer() {
    const modalAdapter = this.modalAdapters.find((ma) => ma.id == 'estimateItemExplorer');

    if (modalAdapter) {
      let canExecute = this.queryCommand(EstimateItemCommandNames.EstimateItemExplorer);
      if (canExecute) {
        this.executeCommand(EstimateItemCommandNames.EstimateItemExplorer);
      }
    }
  }

  hideItemExplorer(estimateItem: EstimateItem) {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'estimateItemExplorer');
    if (modalAdapter) {
      if (estimateItem) {
        modalAdapter.confirmClicked(estimateItem);
        const estimateItemJson = this.getEstimateItemJsonWithChildItems(estimateItem);
        this.multiWindowManager.sendMessageToChild('estimateItemSelected', estimateItemJson);
      } else {
        modalAdapter.cancelClicked();
      }
    }
  }

  openChooseBoxDialog() {
    const modalAdapter = this.modalAdapters.find((ma) => ma.id == 'chooseBox');

    if (modalAdapter) {
      let canExecute = this.queryCommand(EstimateItemCommandNames.ChooseBox);
      if (canExecute) {
        this.executeCommand(EstimateItemCommandNames.ChooseBox);
      }
    }
  }

  onCloseChooseBoxDialog(confirmClicked: boolean = false) {
    const modalAdapter = this.modalAdapters.find((ma) => ma.id == 'chooseBox');

    if (modalAdapter) {
      if (confirmClicked) {
        modalAdapter.confirmClicked();
      } else {
        modalAdapter.cancelClicked();
      }
    }
  }

  openChooseCrewDialog() {
    const modalAdapter = this.modalAdapters.find((ma) => ma.id == 'chooseBox');

    if (modalAdapter) {
      let canExecute = this.queryCommand(EstimateItemCommandNames.ChooseCrew);
      if (canExecute) {
        this.executeCommand(EstimateItemCommandNames.ChooseCrew);
      }
    }
  }

  onCloseChooseCrewDialog(confirmClickedData?: ChooseCrewResult) {
    const modalAdapter = this.modalAdapters.find((ma) => ma.id == 'chooseCrew');

    if (modalAdapter) {
      if (confirmClickedData) {
        modalAdapter.confirmClicked(confirmClickedData);
      } else {
        modalAdapter.cancelClicked();
      }
    }
  }

  hideRepriceDialog(event: { repriceDetails: RepriceDetails }) {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'repriceModal');
    if (modalAdapter) {
      if (event) {
        this.estimateIsLoading.set(true);
        modalAdapter.confirmClicked(event);
        setTimeout(() => {
          this.estimateIsLoading.set(false);
        }, 1);
      } else {
        modalAdapter.cancelClicked();
        this.repriceItemDisplayCategories = [...this.repriceItemDisplayCategories];
      }
    }
  }

  hideSelectDialog() {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'selectModal');
    if (modalAdapter) {
      modalAdapter.hide();
      modalAdapter.cancelClicked();
    }
  }

  get editEstimateDialogStyle(): { [key: string]: string } {
    return { width: '1277px', left: 'calc(50% - 649px)', height: '860px', top: 'calc(50% - 430px)' }; //576
  }

  get chooseCrewDialogStyle(): { [key: string]: string } {
    return { width: '800px', left: 'calc(50% - 400px)', height: '500px', top: 'calc(50% - 250px)' };
  }

  get repriceModalStyle(): { [key: string]: string } {
    const style = { width: '600px', left: 'calc(50% - 300px)' };
    return style;
  }

  get chooseModalStyle(): { [key: string]: string } {
    const style = { width: '600px', left: 'calc(50% - 300px)', height: 'auto' };

    return style;
  }

  spreadSheetClipboardChanged() {
    this.estimateCommands.spreadSheetClipboardChanged();
  }

  gridCellClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) {}

  gridCellDblClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }): boolean {
    const row = this.viewState.getRowAtIndex(event.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(event.columnIndex);
    let handled = false;

    if (ViewRow.isDataItemRow(row) && columnInfo && row.dataItem instanceof EstimateItem) {
      const estItem = row.dataItem as EstimateItem;
      const isCostCodeField = EstimateItem.isCostItemFieldName(
        columnInfo.fieldName,
        FieldPath.nameof<CostItem>('code')
      );
      const isCostCodeByNameField = EstimateItem.isCostItemFieldName(
        columnInfo.fieldName,
        FieldPath.nameof<CostItem>('nameFromCode')
      );

      if (this.isChoosable && this.isChoosable(row.dataItem, columnInfo.fieldName).canOpenChooser) {
        handled = true;
        if (isCostCodeField || isCostCodeByNameField) {
          this.openChooseCrewDialog();
        } else if (estItem.getWbsItemAndFieldName(columnInfo.fieldName)) {
          this.showChooseWbsItemDialog();
        }
      }
    }

    return handled;
  }

  gridRowHeaderDblClicked(event: { event: MouseEvent; rowIndex: number }) {
    const row = this.viewState.getRowAtIndex(event.rowIndex);

    if (ViewRow.isDataItemRow(row)) {
      if (row.dataItem instanceof EstimateItem) {
        this.openItemExplorer();
      } else if (row.dataItem instanceof TotalsPageRowItem) {
        const totalsPageRowItem = row.dataItem as TotalsPageRowItem;
        this.setManageTotalsPagePanelVisibilty(true);
        this.selectedTotalsPageItemId = totalsPageRowItem.isCostTypeTotal
          ? totalsPageRowItem.estimate.totalsPageItemNetCostId
          : totalsPageRowItem.id;
      }
    }
  }

  gridRowHeaderClicked(event: boolean) {}

  gridClipboardChanged() {
    this.spreadSheetClipboardChanged();
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.F2: {
        const selection = this.viewState.getSelection();
        if (selection.isSingleCell) {
          //this.openChooseBoxDialog();
          this.showChooseWbsItemDialog();
        }

        break;
      }

      default: {
        this.estimateCommands.gridCommandKeyPressed(event);
        break;
      }
    }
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

  findTextInputEscaped() {
    this.findState.findIsExpanded = false;
    this.setFocusOnItem();
  }

  navigateToDrawingsPage() {
    const isAnyChildRegistered = this.multiWindowManager.isAnyChildRegistered();

    if (!isAnyChildRegistered) {
      this.estimatesFacade.openingCanvasTab(true);

      this.multiWindowManager.promoteToParent();

      const url = this.router.serializeUrl(
        this.router.createUrlTree(['/drawings'], { queryParams: { estimateId: this.estimate.id } })
      );
      window.open(url, '_blank');
    } else {
      this.showSnackbar(this.translation.translate('app.drawingsAlreadyOpened'), SnackbarEntryMessageType.Warning);
    }
  }

  get selectModalStyle(): { [key: string]: string } {
    return { width: '600px', left: 'calc(50% - 305px)', minheight: '484px', height: 'auto', top: 'calc(50% - 245px)' };
  }

  selectPopupApplyClicked(event: selectionInfo) {
    const modalAdapter = this.modalAdapters.find((mw) => mw.id == 'selectModal');
    if (modalAdapter) {
      modalAdapter.confirmClicked(event);
    }
  }

  getCopyOfViewName(name: string): string {
    return FieldUtils.getCopyOfName(
      name,
      this.views.map((v) => v.name),
      ViewInfo.constraints.name.maxLength,
      this.translation.translate('copyOf'),
      this.translation.translate('copyCountOf')
    );
  }

  queryWbsItemsInUse = (ids: string[]) => {
    return this.queryWbsItemsInUseInEstimate(this.estimate, ids);
  };

  queryWbsItemsInUseInEstimate(estimate: Estimate, ids: string[]): Observable<boolean> {
    let inUse = ids.some((id) => {
      const wbsItem = estimate.wbsItems.getById(id);
      const inUse =
        wbsItem != undefined &&
        estimate.estimateItems.some((ei) => ei.wbsItemsByCode[wbsItem.wbsType.code] === wbsItem);
      return inUse;
    });

    return of(inUse);
  }

  private setEstimateMetadata(estimate: MEPEstimateDto) {
    if (estimate.modifiedDate == undefined) {
      // New ones have null modifiedDate, so copy createdDate
      estimate.modifiedDate = estimate.createdDate;
    }

    this.estimate = new Estimate(estimate.id, estimate.name);
    this.estimate.setMepEstimateDto(estimate);
    // Copy some props for others like est info
    this.estimate.copyMepEstimateDates(estimate);
  }

  private selectLinkedItemsInSpreadsheet(annotationId: string): void {
    const visibleItems = this.getVisibleEstimateItems();
    let linkedItems: EstimateItem[] = [];
    for (const item of visibleItems) {
      if (this.estItemIsLinkedToAnnotationId(item, annotationId)) {
        linkedItems.push(item);
      }
    }

    if (linkedItems.length > 0) {
      const rowIndexes = this.getRowIndexesForItems(linkedItems);

      if (rowIndexes.length > 0) {
        //Set the selection twice in order to ensure proper spreadsheet rendering
        this.viewState.setSelectionToRowsByIndexes(rowIndexes);
        this.spreadSheetSelectionChanged();
      }
    } else {
      // Check if any items in the estimate, including non-visible ones, are linked to the annotation
      const allLinkedItems = this.getAllItemsLinkedToAnnotation(annotationId);
      if (allLinkedItems.length > 0) {
        // Items linked but are not in the current view
        this.multiWindowManager.sendMessageToChild('showLinkedItemsMessage', { messageKey: 'noLinkedItemsInView' });
      } else {
        // No items in the entire estimate are linked to this annotation
        this.multiWindowManager.sendMessageToChild('showLinkedItemsMessage', { messageKey: 'annotationNotLinked' });
      }
    }
  }

  private estItemIsLinkedToAnnotationId(estimateItem: EstimateItem, annotationId: string) {
    return Object.values(estimateItem.passesByNumber).some((pass) =>
      pass.values.some((value) => value.annotationId === annotationId)
    );
  }

  private getRowIndexesForItems(items: EstimateItem[]): number[] {
    const rowIndexes: number[] = [];
    const rowCount = this.viewState.getRowCount();

    // Collect all the row indexes we need to select
    for (let i = 0; i < rowCount; i++) {
      const row = this.viewState.getRowAtIndex(i);
      if (row && row.dataItem instanceof EstimateItem) {
        for (const item of items) {
          if (row.dataItem.id === item.id) {
            rowIndexes.push(i);
            break;
          }
        }
      }
    }

    return rowIndexes;
  }

  private getVisibleEstimateItems(): EstimateItem[] {
    // Get visible rows from the current view
    const estimateItems = [];
    const rowCount = this.viewState.getRowCount();

    // Only collect items if in estimate item view
    if (this.viewTypeIsEstimateItem) {
      // Process each visible row in the current view
      for (let i = 0; i < rowCount; i++) {
        const row = this.viewState.getRowAtIndex(i);
        if (row && row.dataItem instanceof EstimateItem) {
          const estimateItem = row.dataItem as EstimateItem;
          estimateItems.push(estimateItem);
        }
      }
    }
    return estimateItems;
  }

  private getAllItemsLinkedToAnnotation(annotationId: string): EstimateItem[] {
    return this.estimate.estimateItems.filter((estimateItem) =>
      this.estItemIsLinkedToAnnotationId(estimateItem, annotationId)
    );
  }

  // check to see if any of the given estItems are children of combinedTotalItem in the current view
  combinedTotalItemChildrenCheck(estimateItems: EstimateItem[]) {
    let combineLikeItemChildren = false;
    if (
      this.viewState.combineLikeItemsIsEnabled &&
      this.viewState.viewRecManager.viewRecTypeId === EstimateItem.typeId
    ) {
      const rowCount = this.viewState.getRowCount();
      for (let index = 0; index < rowCount; ++index) {
        const viewRow = this.viewState.getRowAtIndex(index);
        if (ViewRow.isDataItemRow(viewRow)) {
          const estimateItem = viewRow.dataItem;
          if (estimateItem.isCombinedTotalItem) {
            combineLikeItemChildren = estimateItem.childItems.some((childItem) =>
              estimateItems.some((ei) => ei.id === childItem.id)
            );
            if (combineLikeItemChildren) {
              break;
            }
          }
        }
      }
    }

    return combineLikeItemChildren;
  }
}
