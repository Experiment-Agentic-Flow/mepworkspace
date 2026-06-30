import { Component, OnInit, EventEmitter, Input, Output, ViewChild, ElementRef, OnDestroy, AfterViewInit, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Subject, forkJoin } from 'rxjs';
import { takeUntil, take, combineLatestWith, map  } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { AssemblyMemberPicker} from './assembly-member-picker';

import {
  AssemblyMemberType,
  BrowserListItem,
  BrowserSingleSelectData,
  CostLibrary,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  ItemDto,
  CostLibraryService,
  CostLibraryItemService,
  CostLibraryDto,
  CostCenterDto,
  CostCenter,
  Item,
  Assembly
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  WbsTypeClients,
  WbsLoadSaveService
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsAttribute } from './attributes/models/wbs-attribute';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  FieldPath,
  FieldUtils,
  FileHelper,
  FocusHelper,
  FormatParse,
  TranslationLanguageChanged,
} from '@hcworkspace/ecui/utils-common';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto, CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import {
  BsComboBoxComponent,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TextInputLogic,
  TextInputLogicMode,
  BsConfirmModalComponent,
  NumberConfig,
  ConfirmModalData,
  KeyboardEventKey,
  SearchState,
  EmptyStateData,
  BsComponentModalComponent,

} from '@hcworkspace/ecui/ui-common';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsAddItemsToEstimateBrowser, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { BrowserListWbsItem, WbsHierarchy, WbsType, WbsItem, } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItemsBrowser } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { HttpErrorResponse } from '@angular/common/http';

// TODO:  This AddEstimateItemComponent component is not really named correctly.
//        It does not "add" EstimateItems.
//        It more properly allows the user to browse for a list of AddEstimateTakeoffItem which
//        is also an incorrect name.  That derives from BrowserListItem.
//        And a BrowserListItem can hold an cost library item or assembly.
//        Which can be converted to Estimate Items or Assemblies which can be added to an estimate
//        (with some optional additional information).  I also can be used to browse
//        for a single cost library item.  Should rename these things correctly some day.
//        Maybe BrowseForItemsAndAssembliesComponent and BrowserTakeoffItem
//        and instead of <twineworkspace-add-estimate-item>, maybe <browse-for-items-and-assemblies>

@Component({
  selector: 'twineworkspace-add-estimate-item',
  templateUrl: './add-estimate-item.component.html',
  styleUrls: ['./add-estimate-item.component.scss'],
  standalone: false
})
export class AddEstimateItemComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild("duplicateItemModal") public duplicateItemModal: BsConfirmModalComponent;
  @ViewChild(CdkVirtualScrollViewport, { static: false }) private viewPort: CdkVirtualScrollViewport
  @ViewChild('divTakeoffList') public divTakeoffList: ElementRef;

  @ViewChild("pickBrowserModal") private pickBrowserModal: BsComponentModalComponent;
  @ViewChild("divWbsAndItemsHeader") private divWbsAndItemsHeader: ElementRef;
  @ViewChild("divWbsAndItemsLabels") private divWbsAndItemsLabels: ElementRef;
  @ViewChild("divWbsAndItemsFooter") private divWbsAndItemsFooter: ElementRef;
  @Input() public set attributeWbsTypeIds(value: string[]) {
    this._attributeWbsTypeIds = value ?? [];
    this.updateSelectedAttributes();
  }
  public get attributeWbsTypeIds() {
    return this._attributeWbsTypeIds;
  }
  private _attributeWbsTypeIds: string[] = [];

  @Input() public estimateId: string;
  @Input() public projectId: string;
  @Input() public dialogTitle: string;
  @Input() public dialogMidTitle: string;
  @Input() public dialogSubTitle: string;
  @Input() public singleSelectData: BrowserSingleSelectData;
  @Input() public noBrowseForItems = false;
  @Input() public noBrowseForAssemblies = false;
  @Input() public libraryId: string;

  protected dialogTitleArg: string;
  protected dialogMidTitleArg: string;
  protected dialogSubTitleArg: string;

  protected confirmButtonLabel: string;
  protected cancelButtonLabel: string;
  private closeButtonLabel: string;

  @Output() public cancelClicked = new EventEmitter<{ takeoffItems?: BrowserListItem[], attributeWbsTypeIds?: string[], wbsItemId?: string}>();
  @Output() public okClicked = new EventEmitter<{ takeoffItems?: BrowserListItem[], attributeWbsTypeIds?: string[], wbsItemId?: string}>();
  @Output() public backClicked = new EventEmitter();
  @Output() public closeClicked = new EventEmitter();

  @Output() public selectedTakeoffItemEvent = new EventEmitter<BrowserListItem>();

  public singleSelect = false;
  protected noBrowseForWbsItems = false;
  private existingCostLibraryItems: (Item | ItemDto)[]  = [];
  private existingCostLibraryAssemblies: (Assembly | AssemblyDto)[] = [];
  private initializeToItemId = "";
  protected showBackButton = false;
  protected showCancelButton = false;
  protected showCloseDialogButton = false;
  protected showSearchBar = true;

  public wbsHierarchies: WbsHierarchy[] = [];
  public wbsHierarchiesAndNone: WbsHierarchy[] = [];
  public costLibraryItems: BrowserListItem[] = [];
  public costLibraryAssemblies: BrowserListItem[] = [];

  public allCostLibraryItems: ItemDto[] = [];
  public allCostLibraryItemsWithDeleted: ItemDto[] = [];
  public allCostLibraryAssemblies: AssemblyDto[] = [];
  public allCostLibraryAssembliesWithDeleted: AssemblyDto[] = [];

  public costLibraries: CostLibraryDto[] = [];
  public browsingByWbsHierarchy: WbsHierarchy;
  public allWbsItems: WbsItem[];
  public allCostTypeDtos: CostTypeDto[];
  public showAttributeChoices = false;
  public attributes: WbsAttribute[] = [];
  public selectedCostLibraryId: string;
  public selectedCostCenterId: string;

  private set selectedWbsItemId(value: string) {
    if (this.browsingForItems) {
      this.selectedItemsWbsItemId = value;
    } else {
      this.selectedAssembliesWbsItemId = value;
    }
  }

  private get selectedWbsItemId(): string {
    return (this.browsingForItems) ? this.selectedItemsWbsItemId : this.selectedAssembliesWbsItemId;
  }

  public set browseByWbsHierarchyId(value: string) {
    if (this.noBrowseForWbsItems)
      return;

    if (this.browsingForItems) {
      this.browseItemsByWbsHierarchyId = value;
    } else {
      this.browseAssembliesByWbsHierarchyId = value;
    }
  }

  public get browseByWbsHierarchyId(): string {
    if (this.noBrowseForWbsItems)
      return this.noneWbsHierarchyId;

    return (this.browsingForItems) ? this.browseItemsByWbsHierarchyId : this.browseAssembliesByWbsHierarchyId;
  }

  public browseItemsByWbsHierarchyId: string;
  private selectedItemsWbsItemId: string;
  public browseAssembliesByWbsHierarchyId: string;
  private selectedAssembliesWbsItemId: string;


  protected get searchPlaceholder(): string {
    if (this.singleSelectData?.searchPlaceholder) {
      return this.singleSelectData?.searchPlaceholder;
    }

    return this.translate(this.browsingForItems ? "addFromCostLibraryBrowser.searchBarPlaceholderItems" : "addFromCostLibraryBrowser.searchBarPlaceholderAssemblies");
  }

  protected get idPrefix(): string {
    return this.singleSelect ? 'single-' : 'add-item-';
  }

  protected get headerAndLabelsHeight(): number {
    let height = 0;
    if (this.divWbsAndItemsHeader && this.divWbsAndItemsHeader.nativeElement) {
      const element = this.divWbsAndItemsHeader.nativeElement as HTMLElement;
      if (element) {
        height += element.clientHeight;
      }
    }

    if (this.divWbsAndItemsLabels && this.divWbsAndItemsLabels.nativeElement) {
      const element = this.divWbsAndItemsLabels.nativeElement as HTMLElement;
      if (element) {
        height += element.clientHeight;
      }
    }

    return height;
  }

  protected get footerHeight(): number {
    let height = 0;
    if (this.divWbsAndItemsFooter && this.divWbsAndItemsFooter.nativeElement) {
      const element = this.divWbsAndItemsFooter.nativeElement as HTMLElement;
      if (element) {
        height = element.clientHeight;
      }
    }

    return height;
  }

  protected get showCostLibrarySelect() {
    return !this.singleSelect;
  }

  protected get showBrowseByHierarchySelect() {
    return ! this.noBrowseForWbsItems;
  }

  protected get showItemOrAssemblyRadios() {
    return !this.noBrowseForItems && !this.noBrowseForAssemblies;
  }

  private wbsNone = "";
  private wbsListLabel = "";
  private searchResultsLabel = "";
  public itemsAndAssembliesListResultsLabel = ""
  public itemOrAssemblyListLabel = "";
  protected wbsListResultsLabel = ""
  public showingWbsListSearchResults = false;
  public showingItemsAndAssembliesListSearchResults = false;
  public wbsItemsBrowser: WbsItemsBrowser;

  private units: UnitWithCode[] = [];
  protected showingPickBrowserDialog = false;
  protected narrowWbsPanel = false;
  protected get narrowWbsPanelChevrons(): string { return this.narrowWbsPanel ? ">>" : "<<"; }
  private currentPickUnitTypeName: string;
  private backButtonVisible = false;
  protected backButtonDisabled = false;

  protected assemblyMemberPicker: AssemblyMemberPicker;

  public get selectedCostLibraryIdWithCostCenter(): string {
    return CostLibraryAndCenterIds.toString(this.selectedCostLibraryId, this.selectedCostCenterId);
  }

  public set selectedCostLibraryIdWithCostCenter(value: string) {
    const ids = CostLibraryAndCenterIds.fromString(value);
    this.selectedCostLibraryId = ids.costLibraryId;
    this.selectedCostCenterId = ids.costCenterId;
  }

  public displayedWbsItems: BrowserListWbsItem[] = [];
  public displayedItemsOrAssemblies: BrowserListItem[] = [];
  public flatWbsItems: BrowserListWbsItem[] = [];
  protected leafWbsHierarchyId: string;
  public selectedWbsItem: BrowserListWbsItem;
  public selectedParentWbsItems: BrowserListWbsItem[] = [];
  private unsubscribe = new Subject<void>();
  private focusHelper = new FocusHelper();
  public attributesCount = 0;
  private itemsOrAssemblyLoaded = false;
  public loadingAssemblies = false;
  public loadingItems = false;
  public loadedAssemblies = false;
  public loadedItems = false;
  public loadingObservableData = false;
  private loadingInit = false;
  private loadingFailed = false;
  protected isDialogDisabled = false;

  public get loading() {
    return this.loadingAssemblies || this.loadingItems || this.loadingObservableData || this.loadingInit;
  }

  public takeoffList: AddEstimateTakeoffItem[] = [];

  // this is the set of items to be added to the takeoffList including data for resolving assemblies (pickAssemblyMembers) which might be an empty array of no resoltion needed
  private takeoffResolveList: {takeoffItem: AddEstimateTakeoffItem, pickAssemblyMembers: {takeoffItem: AddEstimateTakeoffItem, memberIndex: number, memberType: AssemblyMemberType}[]}[] = [];
  private takeoffResolveListIndex = 0;

  protected maxCharItemsOrAssemblies: string = "";
  public itemCodeStyleWidth: number;
  private selectedTakeoffItemIndex = -1;
  private index = -1;
  public readonly numberConfig = new NumberConfig();
  private duplicateItem: AddEstimateTakeoffItem;

  //---------for Drag and Drop---------
  //draggedData: BrowserListItem;

  //-----------for Multiselect-----------
  //isSearchFieldOnFocus: boolean = false;
  public selectedBrowserListItems: BrowserListItem[] = [];
  public selectedTakeoffItems: AddEstimateTakeoffItem[] = [];
  public previouslySelectedBrowserListItem: BrowserListItem;
  public previouslySelectedTakeoffItems: AddEstimateTakeoffItem;
  private costCenter: CostCenterDto;
  public searchState = new SearchState();
  private dropdownIndex = -1;
  public browsingForItemsOrAssemblies: AddEstimateBrowseType;
  private accept = FileHelper.acceptImageExts;
  public costTypeIconsInUse: string[] = [];
  protected costTypeCodeToIcons: { [costTypeCode: string]: string } = {};
  public noneWbsHierarchyId = WbsHierarchy.noneWbsId;
  public emptyStateDataForItemsAndAssemblies = new EmptyStateData();
  public emptyStateDataForWbsItems = new EmptyStateData();
  private translationLanguageChanged: TranslationLanguageChanged;

  private browserSingleSelectData$ = new BehaviorSubject<BrowserSingleSelectData>(undefined);
  private wbsLoaded$ = new BehaviorSubject<WbsHierarchy[]>(undefined);
  private costLibraryItemsLoaded$ = new BehaviorSubject<ItemDto[]>(undefined);
  private viewInitialized$ = new BehaviorSubject<boolean>(undefined);

  // True once the view has been destroyed; guards detectChanges() against a
  // destroyed view (the forkJoin is not torn down by takeUntil and can resolve
  // after the dialog is closed).
  private viewDestroyed = false;
  private scrollPollIntervalId: ReturnType<typeof setInterval> | undefined;

  constructor(
    private costLibraryService: CostLibraryService,
    private costLibraryItemService: CostLibraryItemService,
    private costTypeService: CosttypeService,
    private wbsLoadSave: WbsLoadSaveService,
    private userAppSettingManager: UserAppSettingManager,
    private translation: TranslocoService,
    private readonly unitRepository: UnitRepository,    
    private readonly _snackbarService: SnackbarService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {
    this.loadingInit = true;

    this.dialogTitle = this.translate("addFromCostLibraryBrowser.addItemsToEstimateTitle");

    this.unitRepository.getUnits().subscribe(units => {
      this.units = units;
    });    

    this.wbsItemsBrowser = new WbsItemsBrowser(translation);

    this.initializeEmptyState();

    this.numberConfig.minimumValue = 1;
    this.numberConfig.maximumValue = 10;
    this.numberConfig.incrementalMaxValue = this.numberConfig.maximumValue + 1;
    this.numberConfig.logic = new TextInputLogic(TextInputLogicMode.Integer);
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);
    this.numberConfig.logic.numberMinimumValue = this.numberConfig.minimumValue;
    this.numberConfig.logic.numberMaximumValue = this.numberConfig.maximumValue;

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.wbsLoadSaveSetup();
    
    this.browserSingleSelectData$.pipe(combineLatestWith(this.wbsLoaded$),combineLatestWith(this.costLibraryItemsLoaded$),combineLatestWith(this.viewInitialized$),takeUntil(this.unsubscribe)).subscribe((arr) => {
      const [[[select, wbsHierarchies], items], viewInitialized] = arr;
      // when all these things have happened, we can attempt to select an item from the Items list.  And because
      // multiple picks for an assembly are implemented as a single window, we will get multiple calls here as we move through 
      if (select && select.initializeToItemId && wbsHierarchies && items && viewInitialized) {
        this.initializeSelectionToItemId(select.initializeToItemId);
      }
    });
  }

  public ngOnInit() {
    this.applySingleSelectData(this.singleSelectData);

    this.focusHelper.requestFocusOnId(this.idPrefix + "search-combobox" + "TextInput");  

    // Need to use the service directly to get all the wbs types.
    // The facade/persist doesn't seem to support getting multiple wbs type hierarchies separately.
    //this.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
    const allCostlibraries$ = this.costLibraryService.getCostLibrariesWithCostCenters();
    const allCostTypes$ = this.costTypeService.getAllCostTypes();

    this.loadingObservableData = true;
    this.initializeEmptyState();

    forkJoin({
      costLibraries: allCostlibraries$,
      wbsHierarchies: this.wbsLoadSave.getWbsHierarchies(),
      costTypes: allCostTypes$,
      userDataModelValue: this.userAppSettingManager.getSettings(),
      })
      .pipe(take(1))
      .subscribe( {
        next: ({costLibraries, wbsHierarchies, costTypes, userDataModelValue}) => {
          this.initializeFromWbsHierarchies(wbsHierarchies);
          this.initializeFromDtos(costLibraries, costTypes, userDataModelValue)
          this.wbsLoaded$.next(wbsHierarchies);
          this.loadingObservableData = false;
          this.refreshView();
        },
        error: (error) => {
          this.loadObservablesFailed(error);
          this.refreshView();
        }
      });

    this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();

    this.loadingObservableData = false;
    this.loadingInit = false;
    this.initializeEmptyState();
  }

  public ngOnDestroy() {
    this.viewDestroyed = true;
    this.clearScrollPollInterval();
    this.unsubscribe.next();
    this.unsubscribe.complete();
    if (this.translationLanguageChanged) {
      this.translationLanguageChanged.destroy();
    }
  }

  public ngAfterViewInit() {
    // in the rare case that we want to initialize selection to an itemId and the item is scrolled off the list, we want
    // to scroll the list tpo bring it into view.  But we can't do that until the view is actually available.  
    // So ngAfterViewInit is part of our things-to-wait-for.
    this.viewInitialized$.next(true);
  }

  public ngOnChanges(changes: SimpleChanges) {
    const keySingleSelectData = FieldPath.nameof<AddEstimateItemComponent>("singleSelectData");  

    let change = changes[keySingleSelectData];
    if (change && ! change.firstChange) {
      this.singleSelectData = change.currentValue as BrowserSingleSelectData;
      this.applySingleSelectData(this.singleSelectData);
    }
  }

  public ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }  

  public wbsLoadSaveSetup() {
    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(update => {
      if (update) {
        this.wbsHierarchyChangeNotified(update.wbsHierarchy.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(update => {
      if (update) {
        this.wbsTypeChangeNotified(update.wbsType.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(update => {
      if (update) {
        this.wbsItemChangeNotified(update.wbsItem.wbsType.id, update.wbsItem.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsHierarchyDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe(deleteId => {
      if (deleteId) {
        this.wbsHierarchyChangeNotified(deleteId, ChangeType.Delete);
      }
    });

    this.wbsLoadSave.wbsItemDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe(deleted => {
      if (deleted) {
        this.wbsItemChangeNotified(deleted.wbsTypeId, deleted.wbsItemId, ChangeType.Delete);
      }
    });
  }

  public wbsHierarchyChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
    // we assume that this will be an estimate-level wbs
    if (changeType == ChangeType.Delete) {
      this.deleteAttribute(wbsHierarchyId);
    } else if (changeType == ChangeType.Add || changeType == ChangeType.Update) {
      this.wbsLoadSave.getWbsHierarchies().subscribe(wbsHierarchies => {
        this.initializeFromWbsHierarchies(wbsHierarchies);
        this.refreshAttributesList();
        this.updateSelectedAttributes();
        this.updateSelectedAttributesCount();
      });
    }
  }

  public wbsTypeChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
    // we assume that this will be an estimate-level wbs
    if (changeType == ChangeType.Update) {
      this.wbsLoadSave.getWbsHierarchies().subscribe(wbsHierarchies => {
        this.initializeFromWbsHierarchies(wbsHierarchies);
        this.refreshAttributesList();
        this.updateSelectedAttributes();
        this.updateSelectedAttributesCount();
      });
    }
  }

  private wbsItemChangeNotified(wbsTypeId: string, wbsItemId: string, changeType: ChangeType) {
    this.wbsLoadSave.getWbsHierarchies().subscribe(wbsHierarchies => {
      this.wbsItemChangeNotifiedUpdateWbsItems(wbsTypeId, changeType, wbsHierarchies);
    });
  }


  public wbsItemChangeNotifiedUpdateWbsItems(wbsTypeId: string, changeType: ChangeType, wbsHierarchies: WbsHierarchy[]): boolean {
    let refreshAttributes = false;
    let refreshOrganizeBy = false;
    this.attributes.forEach(attribute => {
      if (attribute.wbsHierarchy.wbsTypes.find(wt => wt.id == wbsTypeId)) {
        refreshAttributes = true;
      }
    });

    const wbsHierarchy = this.wbsHierarchies.find(wh => wh.id == this.browseByWbsHierarchyId);
    if (wbsHierarchy && wbsHierarchy.wbsTypes.find(wt => wt.id == wbsTypeId)) {
      refreshOrganizeBy = true;
    }

    this.initializeFromWbsHierarchies(wbsHierarchies);

    if (refreshAttributes) {
      this.refreshAttributesList();
    }

    if (refreshOrganizeBy) {
      this.organizeByWbsChanged(wbsHierarchy.id, true);
    }

    return refreshAttributes || refreshOrganizeBy;
  }

  private loadObservablesFailed(error: HttpErrorResponse) {
    this.loadingObservableData = false;
    this.loadingFailed = true;
    this.initializeEmptyState();

    // handle errors - show snackbar
    if (error) {
      this.showSnackbar(this.translate("errorMessageForServiceFailures.loadingData"), SnackbarEntryMessageType.Error);
    }
  }

  private applySingleSelectData(singleSelectData: BrowserSingleSelectData) {
    if (singleSelectData) {
      this.dialogTitle = singleSelectData.dialogTitle;
      this.dialogMidTitle = singleSelectData.dialogMidTitle;
      this.dialogSubTitle = singleSelectData.dialogSubTitle;

      this.dialogTitleArg = singleSelectData.dialogTitleArg;
      this.dialogMidTitleArg = singleSelectData.dialogMidTitleArg;
      this.dialogSubTitleArg = singleSelectData.dialogSubTitleArg;

      this.singleSelect = true;
      this.noBrowseForWbsItems = singleSelectData.noBrowseForWbsItems;
      this.existingCostLibraryItems = singleSelectData.costLibraryItems as (Item | ItemDto)[];
      this.existingCostLibraryAssemblies = singleSelectData.costLibraryAssemblies as (Assembly | AssemblyDto)[];
      this.initializeToItemId = singleSelectData.initializeToItemId;
      this.showBackButton = singleSelectData.showBackButton;
      this.showCancelButton = singleSelectData.showCancelButton;
      this.showCloseDialogButton = singleSelectData.showCloseButton;
      this.showSearchBar = !singleSelectData.noSearchBar;
    } else {
      this.singleSelect = false;
      this.noBrowseForWbsItems = false;
      this.existingCostLibraryItems = [];
      this.existingCostLibraryAssemblies = [];
      this.initializeToItemId = undefined;
      this.showBackButton = false;
      this.showCancelButton = false;
      this.showCloseDialogButton = false;
      this.showSearchBar = true;
    }

    if (singleSelectData?.initializeToItemId || singleSelectData?.costLibraryItems) {
      this.selectedCostLibraryChanged(false, singleSelectData.costLibraryId);
    }    

    if (singleSelectData && singleSelectData?.costLibraryItems) {
      this.browserSingleSelectData$.next(singleSelectData);
    }
  }

  private selectSingleItem(item: BrowserListItem) {
    this.selectedBrowserListItems = [];
    this.takeoffList = [];
    this.selectedBrowserListItems = [item];
    this.previouslySelectedBrowserListItem = item;
    if (this.singleSelectData) {
      this.singleSelectData.singleSelectStatusMessage = "";
      if (this.singleSelectData.unitTypeName) {
        const itemUnit = this.units.find(unit => unit.code === item.unit);
        const itemUnitTypeName = itemUnit?.unitTypeDisplayName ?? "";
        if (itemUnitTypeName != this.singleSelectData?.unitTypeName) {
          this.singleSelectData.singleSelectStatusMessage = this.translate("addFromCostLibraryBrowser.pickUnitMismatch", { unitTypeItem: itemUnitTypeName, unitTypeMember: this.singleSelectData?.unitTypeName });
        }
      }
    }
  }

  // This sets up the warning messages to the user, when the Wbs List or Items/Assemblies
  // list is empty.  We want to give the user accurate guidance on what to do to get
  // the data they want into their lists.
  //
  private initializeEmptyState() {
    this.emptyStateDataForItemsAndAssemblies = new EmptyStateData();

    if (this.loadingFailed) {
      this.emptyStateDataForItemsAndAssemblies.title = this.translateBrowserKey("loadingFailed");
      this.emptyStateDataForItemsAndAssemblies.icon = "sad-faces.svg";
    } else if (this.loading) {
      this.emptyStateDataForItemsAndAssemblies.title = this.translate("loadingProgressText");
      this.emptyStateDataForItemsAndAssemblies.icon = EmptyStateData.noIcon;
    } else if (this.displayedItemsOrAssemblies.length == 0) {
      const forItems = this.browsingForItems;
      let key = forItems ? "noItemsSelected" : "noAssembliesSelected";
      let keyGuide = forItems ? "noItemsSelectedGuide" : "noAssembliesSelectedGuide";
      let icon = "left-panel.svg";

      if (this.showingItemsAndAssembliesListSearchResults) {
        key = forItems ? "noItemsMatchSearch" : "noAssembliesMatchSearch";
        keyGuide = forItems ? "noItemsMatchSearchGuide" : "noAssembliesMatchSearchGuide";
        icon = "no-search-results.svg";
      } else if (this.selectedWbsItem) {
        if (this.selectedWbsItem.isUnassigedWbsItem) {
          key = forItems ? "wbsItemNoneNoItems" : "wbsItemNoneNoAssemblies";
        } else {
          key = forItems ? "wbsItemHasNoAttachedItems" : "wbsItemHasNoAttachedAssemblies";
        }

        keyGuide = forItems ? "wbsItemHasNoAttachedItemsGuide" : "wbsItemHasNoAttachedAssembliesGuide";
        icon = "left-panel.svg";
      }

      this.emptyStateDataForItemsAndAssemblies.title = this.translateBrowserKey(key);
      this.emptyStateDataForItemsAndAssemblies.innerText = this.translateBrowserKey(keyGuide);
      this.emptyStateDataForItemsAndAssemblies.icon = icon;
    }

    this.emptyStateDataForWbsItems = this.wbsItemsBrowser.initializeEmptyState(this.loading);
  }

  public getItemsOrAssembliesByWbsItem(itemsOrAssemblies: BrowserListItem[], wbsTypeCode: string, browserListWbsItem: BrowserListWbsItem) {
    let byWbsItem: BrowserListItem[] = [];
    if (!wbsTypeCode) {
      byWbsItem = itemsOrAssemblies;
    } else if (browserListWbsItem.isUnassignedWbsItem) {
      byWbsItem = itemsOrAssemblies.filter((item) => {
        return !item.workBreakDownIds[wbsTypeCode];
      });
    } else {
      byWbsItem = itemsOrAssemblies.filter((item) => {
        return item.workBreakDownIds[wbsTypeCode] === browserListWbsItem.id;
      });
    }

    return byWbsItem;
  }

  protected onWbsItemDoubleClicked(clickedBrowserListWbsItem: BrowserListWbsItem) {
    this.clearSelection();
    this.selectedWbsItemChanged(clickedBrowserListWbsItem);
  }

  public onWbsItemClicked(clickedBrowserListWbsItem: BrowserListWbsItem) {
    this.clearSelection();
    this.selectedWbsItemChanged(clickedBrowserListWbsItem);
  }

  private selectedWbsItemChanged(newlySelectedWbsItem: BrowserListWbsItem) {

    const wbsTypeCode = this.browsingByWbsHierarchy.wbsTypes.last().code;

    this.selectedBrowserListItems = [];
    this.showingItemsAndAssembliesListSearchResults = false;
/*
    if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
      this.takeoffList = [];
    }
*/
    this.previouslySelectedBrowserListItem = undefined;

    if (this.selectedWbsItem) {
      this.selectedWbsItem.isSelected = false;
    }

    this.selectedParentWbsItems.forEach((spw) => (spw.isSelected = false));
    if (newlySelectedWbsItem.parentWbsItemId) {
      this.parentWbsItemSelection(newlySelectedWbsItem.parentWbsItemId);
    }

    newlySelectedWbsItem.isSelected = true;

    this.selectedWbsItem = newlySelectedWbsItem;
    this.selectedWbsItemId = this.selectedWbsItem.id;

    this.writeAppDataSettings();

    const itemsOrAssemblies = this.browsingForItems ? this.costLibraryItems : this.costLibraryAssemblies;
    this.displayedItemsOrAssemblies = this.getItemsOrAssembliesByWbsItem(itemsOrAssemblies, wbsTypeCode, this.selectedWbsItem);
    if (this.browsingForItems) {
      this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  public initializeFromWbsHierarchies(wbsHierarchies: WbsHierarchy[]) {
    const allWbsItems = [];
    this.wbsHierarchies = wbsHierarchies.filter(wh => (wh.wbsTypeClient === WbsTypeClients.system && wh.isOnline) || (wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === this.estimateId));
    this.wbsHierarchies.forEach(wh => wh.wbsTypes.forEach(wt => wt.wbsItems.forEach(wi => allWbsItems.push(wi))));
    this.allWbsItems = allWbsItems;
    this.wbsHierarchiesAndNone = [...this.wbsHierarchies, this.wbsItemsBrowser.createNoneWbsHierarchy()];    
  }

  public initializeFromDtos(costLibraries: CostLibraryDto[], allCostTypeDtos: CostTypeDto[], userDataModelValue: UserDataModelValue) {
   
    costLibraries.forEach((dto) => {
      if (!dto.costCenters)
        dto.costCenters = [];
  
      if (!dto.workBreakdownTypeIds)
        dto.workBreakdownTypeIds = [];
    });

    this.costLibraries = this.singleSelect && this.libraryId
      ? costLibraries
        .filter((oc) => oc.id === this.libraryId)
        .sort((a, b) => FieldUtils.compareStrings(a.name, b.name))
      : costLibraries
        .filter((oc) => oc.isOnline === true)
        .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));

    CostType.cleanupCostTypes(allCostTypeDtos);

    this.allCostTypeDtos = allCostTypeDtos;
    this.initializeCostTypeCodeToIcons(this.allCostTypeDtos);

    if (userDataModelValue) {
      this.loadAppDataSettings(userDataModelValue);
      this.applyUserAppData();
    }

    // Pass false to preserve the user's saved browseByWbsHierarchyId (loaded from app settings) instead of resetting it to noneWbsHierarchyId
    this.selectedCostLibraryChanged(false, this.selectedCostLibraryId);
    this.refreshAttributesList();

    // Apply selected
    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
    this.loadingObservableData = false;
    this.initializeEmptyState();
  }

  public loadAppDataSettings(userDataModelValue: UserDataModelValue) {
    const appData = userDataModelValue?.addItemsToEstimateBrowser ?? {} as UserAppSettingsAddItemsToEstimateBrowser;

    this.selectedCostCenterId = appData.selectedCostCenterId ?? "";
    this.selectedCostLibraryId = appData.selectedCostLibraryId ?? "";
    if (this.noBrowseForAssemblies) {
      this.browsingForAssemblies = false;
    } else if (this.noBrowseForItems) {
      this.browsingForAssemblies = true;
    } else {
      this.browsingForAssemblies = appData.browsingForAssemblies ?? false;
    }

    this.browseItemsByWbsHierarchyId = appData.browseItemsByWbsHierarchyId ?? "";
    this.selectedItemsWbsItemId = appData.selectedItemsWbsItemId ?? "";
    this.browseAssembliesByWbsHierarchyId = appData.browseAssembliesByWbsHierarchyId ?? "";
    this.selectedAssembliesWbsItemId = appData.selectedAssembliesWbsItemId ?? "";

    this.searchState.matchCase = appData?.search?.matchCase ?? false;
    this.searchState.matchWholeWord = appData?.search?.matchWholeWord ?? false;
    this.searchState.recentTexts = appData?.search?.recentTexts ?? [];
  }

  public writeAppDataSettings() {
    const userDataModelValue = {} as UserDataModelValue; // this variable is here for convenience, to access the properties.
    userDataModelValue.addItemsToEstimateBrowser = {
      selectedCostLibraryId: this.selectedCostLibraryId,
      selectedCostCenterId: this.selectedCostCenterId,

      browseItemsByWbsHierarchyId: this.browseItemsByWbsHierarchyId,
      selectedItemsWbsItemId: this.selectedItemsWbsItemId,
      browseAssembliesByWbsHierarchyId: this.browseAssembliesByWbsHierarchyId,
      selectedAssembliesWbsItemId: this.selectedAssembliesWbsItemId,

      browsingForAssemblies: this.browsingForAssemblies,
      search: {
        matchCase: this.searchState.matchCase,
        matchWholeWord: this.searchState.matchWholeWord,
        recentTexts: this.searchState.recentTexts
      }
    };

    // we are sending only the addItemsToEstimateBrowser part for updating.
    this.userAppSettingManager.setSettingByKeys(
      userDataModelValue.addItemsToEstimateBrowser,
      FieldPath.nameof<UserDataModelValue>("addItemsToEstimateBrowser")
    );
  }

  public refreshAttributesList() {
    this.attributes = [];
    this.wbsHierarchies.forEach((wbsHierarchy) => {
      if (wbsHierarchy.isOnline === true || wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate) {
        const attribute = new WbsAttribute(wbsHierarchy);
        attribute.included = false; //TODO: include if this wbs type is in saved list
        this.attributes.push(attribute);
      }
    });

    // Fix for build server error: An error was thrown in afterAll
    this.attributes.sort((a, b) =>
      a && a.wbsHierarchy && a.wbsHierarchy.name && b && b.wbsHierarchy && b.wbsHierarchy.name
        ? FieldUtils.compareStrings(a.wbsHierarchy.name, b.wbsHierarchy.name)
        : 0
    );
  }

  private browseByWbsHierarchy(wbsHierarchy: WbsHierarchy) {

    this.browsingByWbsHierarchy = wbsHierarchy;

    if (wbsHierarchy && wbsHierarchy.wbsTypes.length) {
      this.leafWbsHierarchyId = wbsHierarchy.wbsTypes.last().id;
    }

    this.wbsItemsBrowser.browseByWbsHierarchy(wbsHierarchy);
    this.displayedWbsItems = this.wbsItemsBrowser.displayedWbsItems;
    this.flatWbsItems = this.wbsItemsBrowser.flatWbsItems;

    // this selected wbsItem might be (probably is) not defined since we are switching wbsHierarchies.  But we might
    // be switching to the wbsHierarchy that we do have we have valid this.selectedWbsItemId
    const selectedBrowserListWbsItem = this.flatWbsItems.find(wi => wi.id === this.selectedWbsItemId);

    // delesect the old selection
    if (this.selectedWbsItem) {
      this.selectedWbsItem.isSelected = false;
    }

    // deselect any parents
    this.selectedParentWbsItems.forEach((spw) => (spw.isSelected = false));

    this.selectedWbsItem = selectedBrowserListWbsItem;

    if ( ! selectedBrowserListWbsItem) {
      this.selectedWbsItemId = "";
    } else {
      // reselect
      selectedBrowserListWbsItem.isSelected = true;

      // reselect parents
      if (selectedBrowserListWbsItem.parentWbsItemId) {
        this.parentWbsItemSelection(selectedBrowserListWbsItem.parentWbsItemId);

        // remember this setting
        this.selectedWbsItemId = selectedBrowserListWbsItem.id;
        this.writeAppDataSettings();
      }
    }

    if ( ! selectedBrowserListWbsItem) {
      if (this.browsingForItems) {
        this.displayedItemsOrAssemblies = this.costLibraryItems;
        this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
      } else if (this.browsingForAssemblies) {
        this.displayedItemsOrAssemblies = this.costLibraryAssemblies;
        this.costTypeIconsInUse = [];
      }
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  private languageChanged() {
    this.numberConfig.logic.localeChanged();
    this.searchResultsLabel = this.translateBrowserKey("searchResultsLabel");
    this.wbsNone = this.translateBrowserKey("noneWbsItem");
    this.wbsItemsBrowser.languageChanged();

    this.confirmButtonLabel = this.translation?.translate("addFromCostLibraryBrowser.addItemsToEstimateButton");
    this.cancelButtonLabel = this.translation?.translate("cancel");
    this.closeButtonLabel = this.translation?.translate("close");
  }

  private translate(key: string, params?: Record<string, unknown>, lang?: string) {
    if (this.translation) {
      return this.translation.translate(key, params, lang);
    }

    return key;
  }

  private translateBrowserKey(key: string, params?: Record<string, unknown>, lang?: string) {
    return this.translate("itemsOrAssembliesBrowser." + key, params, lang);
  }

  // this apprears to be primarily for Unit Tests
  public clear() {
    this.costLibraryItems = [];
    this.costLibraryAssemblies = [];
    this.costLibraries = [];

    //this.allTopWbsTypes = [];
    this.wbsHierarchiesAndNone = [];

    //this.addEstimateItemUserAppData = new AddEstimateItemUserAppData();
    this.selectedCostLibraryId = undefined;
    this.selectedCostCenterId = undefined;
    this.browseByWbsHierarchyId = undefined;

    this.displayedItemsOrAssemblies = [];

    this.displayedItemsOrAssemblies = [];
    this.displayedWbsItems = [];

    this.leafWbsHierarchyId = undefined;
    this.takeoffList = [];
    //this.draggedData = undefined;
  }

  public parentWbsItemSelection(parentId: string) {
    const parentEstWbsItem = this.flatWbsItems.find((fw) => fw.id === parentId);
    if (parentEstWbsItem) {
      this.selectedParentWbsItems.push(parentEstWbsItem);
      parentEstWbsItem.isSelected = true;
      parentEstWbsItem.isExpanded = true;
      if (parentEstWbsItem.parentWbsItemId) {
        this.parentWbsItemSelection(parentEstWbsItem.parentWbsItemId);
      }
    }
  }

  // this is the "onItem" selection changed handler for the Cost Library droplist
  public onCostLibraryListSelectionChanged(event: string): void {
    const newIds = CostLibraryAndCenterIds.fromString(event);
    const changed = !newIds.same(this.selectedCostLibraryId, this.selectedCostCenterId);

    this.selectedCostLibraryId = newIds.costLibraryId;
    this.selectedCostCenterId = newIds.costCenterId;

    if (changed) {
      // Because this is a user change through the UI, write out the changes to user's app setting
      this.writeAppDataSettings();

      this.selectedCostLibraryChanged(false, this.selectedCostLibraryId);
      
      this.clearSelection();
    }
  }

  public selectedCostLibraryChanged(initialLoading: boolean, costLibraryId = "") {
    const costLibrary = this.costLibraries.find((cl) => cl.id === costLibraryId);
    let wbsHierarchy: WbsHierarchy;

    if (costLibrary) {
      // Different cost libraries have references different sets of wbses, and which ones are stored as the lowest 
      // level wbsTypeId or the wbsHierarchyId.  It would be better if we just used wbsHierarchyId.  But the name of 
      // the property "workBreakdownTypeIds" says its wbsType ids.  Maybe fix this?
      const wbsHierarchiesThisCostLibrary = this.wbsHierarchies.filter(wh => costLibrary.workBreakdownTypeIds.indexOf(wh.id) >= 0 || costLibrary.workBreakdownTypeIds.indexOf(wh.wbsTypes.last().id) >= 0);
      this.wbsHierarchiesAndNone = [...wbsHierarchiesThisCostLibrary, this.wbsItemsBrowser.createNoneWbsHierarchy()];
      if (this.noBrowseForWbsItems) {
        this.browseByWbsHierarchyId = this.wbsHierarchiesAndNone.last().id;
      }
      
      if (this.browseByWbsHierarchyId) {
        wbsHierarchy = this.wbsHierarchiesAndNone.find(wh => wh.id === this.browseByWbsHierarchyId);
      }

      if ( ! wbsHierarchy) {
        wbsHierarchy = this.wbsHierarchiesAndNone[0]; // if user's pref setting is invalid, pick the first entry
      }

      this.organizeByWbsChanged(wbsHierarchy.id, true);
    }

    if (costLibraryId || (this.browsingForItems && this.existingCostLibraryItems || this.browsingForAssemblies && this.existingCostLibraryAssemblies)) {
      this.costLibraryItems = [];
      this.costLibraryAssemblies = [];
      this.loadedItems = false;
      this.loadedAssemblies = false;

      if (this.browsingForItems)
        this.loadCostLibraryItemsFromService(() => this.applyChangeCostLibrary(initialLoading));
      else
        this.loadCostLibraryAssembliesFromService(() => this.applyChangeCostLibrary(initialLoading));
    }
  }

  private applyChangeCostLibrary(initialLoading: boolean) {
    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();

    if (this.searchText) {
      this.onSearchItemsOrAssemblies();
    } else {
      if (this.selectedWbsItem) {
        this.selectedWbsItemChanged(this.selectedWbsItem);
      }

      if (this.flatWbsItems.length === 0) {
        this.displayedItemsOrAssemblies = [];
        this.filterCostLibraryItemsOrAssemblies();
      }
    }
  }

  private loadCostLibraryAssembliesFromService(afterLoad?: () => void) {
    if (this.existingCostLibraryAssemblies?.length) {
      this.loadCostLibraryAssemblies(this.existingCostLibraryAssemblies.map(assembly => assembly instanceof Assembly ? assembly.toDto() : assembly as AssemblyDto));
      this.loadedAssemblies = true;
      if (afterLoad) {
        afterLoad();
      }
    } else {    
      this.loadingAssemblies = true;
      this.initializeEmptyState();
      this.costLibraryService
        .getCostLibraryAssemblies(this.selectedCostLibraryId)
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (allCostLibraryAssemblies) => {
            this.loadCostLibraryAssemblies(allCostLibraryAssemblies);
            this.loadedAssemblies = true;
            if (afterLoad) {
              afterLoad();
            }
            this.refreshView();
        },
          error: (error) => {
            this.loadCostLibraryAssembliesFromServiceFailed(error);
            this.loadingAssemblies = false;
            this.refreshView();
        }
        });
    }
  }

  private loadCostLibraryAssembliesFromServiceFailed(error: Error) {
    this.loadingFailed = true;
    this.initializeEmptyState();

    this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
  }

  public loadCostLibraryAssemblies(allCostLibraryAssemblies: AssemblyDto[]) {
    this.costLibraryAssemblies = [];
    if (!allCostLibraryAssemblies?.length) {
      this.loadingAssemblies = false;
    } else {
        allCostLibraryAssemblies.forEach((assemblyDto) => {
          Object.setPrototypeOf(assemblyDto, AssemblyDto.prototype);

          this.costLibraryAssemblies.push(
            BrowserListItem.createFromAssemblyDto(assemblyDto, this.selectedCostCenterId)
          );
        });

      // don't allow deleted library assemblies
      this.allCostLibraryAssemblies = allCostLibraryAssemblies.filter((assembly) => !assembly.isDeleted);
      // allow deleted library assemblies
      this.allCostLibraryAssembliesWithDeleted = allCostLibraryAssemblies;

      this.loadingAssemblies = false;

      if (this.wbsHierarchiesAndNone.length === 0) {
        this.displayedItemsOrAssemblies = this.costLibraryAssemblies;
        this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
      } else {
        if (this.browseByWbsHierarchyId === this.noneWbsHierarchyId) {
          this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
        }
      }
      this.costTypeIconsInUse = [];
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  private loadCostLibraryItemsFromService(afterLoad?: () => void) {
    this.initializeEmptyState();

    if (this.existingCostLibraryItems?.length) {
      const itemDtos = this.existingCostLibraryItems.map(item => item instanceof Item ? item.toDto() : item as ItemDto);
      this.loadCostLibraryItems(itemDtos)
      this.loadedItems = true;
      this.costLibraryItemsLoaded$.next(itemDtos);
      if (afterLoad)
        afterLoad();
    } else {
      this.loadingItems = true;
      this.initializeEmptyState();
      this.costLibraryItemService.getItemsByLibraryId(this.selectedCostLibraryId)
        .pipe(takeUntil(this.unsubscribe))
        .subscribe({
          next: (allCostLibraryItems) => {
            allCostLibraryItems.forEach((item) => {
              Item.cleanupItemDto(item);
            });

            this.loadCostLibraryItems(allCostLibraryItems);
            this.loadedItems = true;
            this.costLibraryItemsLoaded$.next(allCostLibraryItems);          
            if (afterLoad) {
              afterLoad();
            }
            this.refreshView();
        },
          error: (error) => {
            this.loadCostLibraryItemsFromServiceFailed(error);
            this.refreshView();
        }
        });
      }
  }

  private loadCostLibraryItemsFromServiceFailed(error: Error) {
    this.loadingItems = false;
    this.loadingFailed = true;    
    this.initializeEmptyState();

    this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
  }

  public loadCostLibraryItems(allCostLibraryItems: ItemDto[]) {
    this.costLibraryItems = [];
    if (!allCostLibraryItems?.length) {
      this.loadingItems = false;
    } else {
      // don't allow deleted library items
      this.allCostLibraryItems = allCostLibraryItems.filter((item) => !item.isDeleted);
      // allow deleted library items
      this.allCostLibraryItemsWithDeleted = allCostLibraryItems;

      if (this.allCostLibraryItems?.length > 0) {
        this.allCostLibraryItems.forEach((itemDto, idx, items) => {
          this.costLibraryItems.push(BrowserListItem.createFromItemDto(itemDto, this.selectedCostCenterId));
        });
      }
      
      this.loadingItems = false;

      if (this.browsingForItems) {
        if (this.wbsHierarchiesAndNone.length === 0) {
          this.displayedItemsOrAssemblies = this.costLibraryItems;
          //this.getCostTypeInUseForSelectedWBS();
          this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
        } else {
          if (this.browseByWbsHierarchyId === this.noneWbsHierarchyId) {
        this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
      }
        }
        this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
      }
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  // Snackbar stuff
  public showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this._snackbarService.show('Cost Library', messageType, message, actionType);
  }

  public organizeByWbsChanged(wbsHierarchyId: string, refresh: boolean = false) {
    //clear the search dropdown while changing the CL/WBS from the CL/WBS dropdown
    this.searchTextClear();

    if (this.browseByWbsHierarchyId === wbsHierarchyId && !refresh) {
      return;
    }

    const wbsHierarchy = this.wbsHierarchies.find((wh) => wh.id === wbsHierarchyId);
    this.wbsListLabel = wbsHierarchy ? wbsHierarchy.name : '';

    this.browseByWbsHierarchyId = wbsHierarchyId;
    this.writeAppDataSettings();

    this.displayedItemsOrAssemblies = [];
    this.selectedWbsItem = undefined;
    this.selectedBrowserListItems = [];
    this.previouslySelectedBrowserListItem = undefined;
    this.flatWbsItems = [];

    this.formatWbsListLabels();

    if (wbsHierarchyId !== this.noneWbsHierarchyId) {
      if (wbsHierarchy) {
        wbsHierarchy.wbsTypes.forEach(wt => {
          if ( ! wt.wbsItems) {
            wt.wbsItems = this.allWbsItems.filter(wi => wi.wbsType.id == wt.id);
          }
        });
        this.browseByWbsHierarchy(wbsHierarchy);
      }
    } else {
      this.filterCostLibraryItemsOrAssemblies();
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
    this.refreshWbsItemsForCurrentOrganizeBy();
  }

  //Don't delete it useful for responsive design
  // get addEstimateItemTitleHeight(): number {

  //   if (this.addEstimateItemTitle && this.dropDownFilter) {
  //     const addEstimateItemTitle = (this.addEstimateItemTitle.nativeElement as HTMLElement);
  //     const dropDownFilter = (this.dropDownFilter.nativeElement as HTMLElement);

  //     if (addEstimateItemTitle && dropDownFilter) {
  //       return addEstimateItemTitle.clientHeight + dropDownFilter.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  // get TakeoffTitleHeight(): number {
  //   if (this.TakeoffTitle) {
  //     const TakeoffTitle = (this.TakeoffTitle.nativeElement as HTMLElement);

  //     if (TakeoffTitle) {
  //       return TakeoffTitle.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  // get attributesTitleHeight(): number {
  //   if (this.attributesTitle && this.btnAddCancel) {
  //     const attributesTitle = (this.attributesTitle.nativeElement as HTMLElement);
  //     const btnAddCancel = (this.btnAddCancel.nativeElement as HTMLElement);

  //     if (attributesTitle && btnAddCancel) {
  //       return attributesTitle.clientHeight + btnAddCancel.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  public updateSelectedAttributes() {
    /* This only includes. We must both include or exclude this.attributes based on contents of this.attributeWbsTypeIds
    if (this.attributeWbsTypeIds && this.attributeWbsTypeIds.length) {
      this.attributeWbsTypeIds.forEach(tid => {
        let attr = this.attributes.find(at => at.wbsType && at.wbsType.id === tid);
        if (attr) {
          attr.included = true;
        }
      });
    }
    */

    if (this.attributes) {
      this.attributes.forEach((a) => {
        a.included = this.attributeWbsTypeIds && this.attributeWbsTypeIds.includes(a.wbsHierarchy.id);
      });
    }
  }

  public updateSelectedAttributesCount() {
    let c = 0;

    if (!this.attributes) {
      return;
    }

    this.attributes.forEach((choice) => {
      if (choice.included) {
        ++c;
      }
    });

    this.attributesCount = c;
  }

  public updateAttributeWbsTypeIds() {
    let index = 0;

    if (!this.attributes) {
      return;
    }

    this.attributes.forEach((choice) => {
      if (choice.included) {
        this.attributeWbsTypeIds[index] = choice.wbsHierarchy.id;
        ++index;
      }
    });

    this.attributeWbsTypeIds.splice(index);
  }

  public handleClickAttribute(index: number) {
    const attribute = this.attributes[index];
    attribute.included = !attribute.included;

    //newly added ones should be initially expanded
    if (attribute.included) {
      attribute.expanded = true;

      //scroll it to the top
      window.setTimeout(() => {
        //scroll it to the top of the container
        const container = document.getElementById('attribute-container');
        if (container) {
          const att = document.getElementById('attribute' + attribute.wbsHierarchy.id);
          if (att) {
            const top = att.offsetTop;
            container.scrollTop = top;
          }
        }
      }, 100);
    }

    this.updateAttributeWbsTypeIds();
    this.updateSelectedAttributesCount();
    this.showAttributeChoices = false;
  }

  public handleAttributeKeydown(event: KeyboardEvent, elementOrId: HTMLElement | string) {
    const element = typeof elementOrId === 'string' ? document.getElementById(elementOrId) : elementOrId;
    if (element) {
      event.preventDefault();
      event.stopPropagation();
      event.cancelBubble = true;
      element.focus();
    }
  }

  public onKeyDownAttribute(event: KeyboardEvent, index: number) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.handleClickAttribute(index);
    } else if (event.key === KeyboardEventKey.ArrowDown && index < this.attributes.length - 1) {
      this.handleAttributeKeydown(event, 'attribute-choice-' + (index + 1));
    } else if (event.key === KeyboardEventKey.ArrowUp && index > 0) {
      this.handleAttributeKeydown(event, 'attribute-choice-' + (index - 1));
    } else if (event.key === KeyboardEventKey.Escape) {
      this.showAttributeChoices = false;
    }
  }

  public onAddAttributes() {
    this.showAttributeChoices = !this.showAttributeChoices;

    // close the opened accordion
    this.attributes.forEach((attribute) => {
      attribute.expanded = false;
    });

    setTimeout(() => {
      const ac = document.getElementById('attribute-choice-0');
      if (ac) {
        ac.focus();
      }
    }, 200);
  }

  public onKeyAddAttributes(event: KeyboardEvent) {
    if (this.isDialogDisabled)
      return;

    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (event.preventDefault) {
        event.preventDefault();
      }
      if (event.stopPropagation) {
        event.stopPropagation();
      }
      this.onAddAttributes();
    }
  }

  public onBlurAttributeChoice() {
    setTimeout(() => {
      const focusedElement = document.activeElement;
      if (focusedElement && !focusedElement.id.startsWith('attribute-choice')) {
        this.showAttributeChoices = false;
      }
    }, 20);
  }

  public lookupItemByIdAndClone(id: string, itemGotDeleted: boolean): ItemDto {
    let costLibraryItem: ItemDto;

    if (itemGotDeleted) {
      costLibraryItem = this.allCostLibraryItemsWithDeleted.find((i) => i.id === id);
      if (costLibraryItem) {
        costLibraryItem = cloneDeep(costLibraryItem);
      }

      return costLibraryItem;
    }

    costLibraryItem = this.allCostLibraryItems.find((i) => i.id === id);
    if (costLibraryItem) {
      costLibraryItem = cloneDeep(costLibraryItem);
    }

    return costLibraryItem;
  }

  private resolveNextAssembly() {
    this.assemblyMemberPicker = new AssemblyMemberPicker(this.takeoffResolveList[this.takeoffResolveListIndex].pickAssemblyMembers, this.translation, this.units, this.allCostLibraryItems, this.allCostLibraryItemsWithDeleted, this.selectedCostLibraryId);

    if (this.assemblyMemberPicker.pickAssemblyMembers.length) {
      // if pick browser is not open already, open it
      if ( ! this.showingPickBrowserDialog) {
        this.openPickDialog()
      }
    }
  }

  public addItemToTakeoffList(items: BrowserListItem[]) {
    const costLibraryId = this.selectedCostLibraryId;

    this.takeoffResolveList = [];

    items = items.filter((item) => !item.isWbsItemHeader);

    if (items.length) {
      if (items.some((item) => item.isAssembly) && !this.loadedItems) {
        this.loadCostLibraryItemsFromService(() => this.resolveAndLookupItems(items, costLibraryId));
      } else {
        this.resolveAndLookupItems(items, costLibraryId);
      }
    }
  }

  private resolveAndLookupItems(items: BrowserListItem[], costLibraryId: string) {
    this.takeoffResolveList = [];
    this.takeoffResolveListIndex = 0;

    for (const item of items) {
      const takeoffItem: AddEstimateTakeoffItem = this.createFromBrowserListItem(item, costLibraryId);
      const resolveEntry = { takeoffItem: takeoffItem, pickAssemblyMembers: []};
      const specVariables = takeoffItem.getAssemblySpecVariables();
      const members = takeoffItem.getAssemblyMembers();
      takeoffItem.code = item.code;
      takeoffItem.descriptionLogic.setInitialValue(takeoffItem.description);
      
      specVariables.forEach((v, index) => {
        takeoffItem.assemblySpecVariablesResolved[index] = undefined;
        resolveEntry.pickAssemblyMembers.push({takeoffItem: takeoffItem, memberIndex: index, memberType: AssemblyMemberType.Lookup});
        const choice = v.choices.find((c) => c.code === v.initialValue);
        if (choice) {
          takeoffItem.assemblySpecVariablesResolved[index] = choice.code;
        }
      });

      members.forEach((member, index) => {
        if (member.memberType === AssemblyMemberType.PickItem) {
          resolveEntry.pickAssemblyMembers.push({takeoffItem: takeoffItem, memberIndex: index, memberType: member.memberType});
        } else if (member.memberType === AssemblyMemberType.PickList) {
          // if there isn't more than one item in the picklist, then there is nothing to pick
          if (member.items.length > 1)
            resolveEntry.pickAssemblyMembers.push({takeoffItem: takeoffItem, memberIndex: index, memberType: member.memberType});
        }          
      });

      this.takeoffResolveList.push(resolveEntry);
    }

    const nextToResolve = this.takeoffResolveList.find((entry) => entry.pickAssemblyMembers.length > 0);

    if (nextToResolve) {
      this.takeoffResolveListIndex = this.takeoffResolveList.indexOf(nextToResolve);
      this.resolveNextAssembly();
    } else {
      const nothingToResolveList = this.takeoffResolveList.map((entry) => entry.takeoffItem);
      this.takeoffList = [...this.takeoffList, ...nothingToResolveList];
      setTimeout(() => {
        if (this.divTakeoffList && this.divTakeoffList.nativeElement) {
          const element = this.divTakeoffList.nativeElement as HTMLElement;
          if (element) {
            element.scrollTop = element.scrollHeight;
          }
        }
      }, 0);
    }
  }

  private onAddSelectedToTakeoffItems() {
    if (this.selectedBrowserListItems?.length) {
      this.addItemToTakeoffList(this.selectedBrowserListItems);
    }
  }

  public onKeypressPreventDefault(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  public onKeyDownSelectedBrowserListItems(event: KeyboardEvent, item: BrowserListItem, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (this.selectedBrowserListItems === undefined || this.selectedBrowserListItems.length === 0) {
        this.rowSelected(event, item);
      }

      if (item.isWbsItemHeader) {
        this.onSearchResultsHeaderInvoked(item);
      } else if (!this.singleSelect) {
        this.addItemToTakeoffList(this.selectedBrowserListItems);
      }
    }

    if (event.key === KeyboardEventKey.ArrowUp) { //} || (event.shiftKey && event.key === KeyboardEventKey.Tab)) {
      if (index > 0) {
        event.preventDefault();
        const selectedCostLibraryItem = this.displayedItemsOrAssemblies[index - 1];
        //if ((event.shiftKey && event.key !== KeyboardEventKey.Tab) || event.ctrlKey) {
        if (event.shiftKey || event.ctrlKey) {
          this.rowSelected(event, this.displayedItemsOrAssemblies[index - 1]);
        } else {
          this.selectedBrowserListItems = [selectedCostLibraryItem];
          this.previouslySelectedBrowserListItem = selectedCostLibraryItem;
        }
        const element = selectedCostLibraryItem.divElement;
        if (element) {
          element.nativeElement.focus();
        }
      }
    }

    if (event.key === KeyboardEventKey.ArrowDown) {// || (event.key === KeyboardEventKey.Tab && !event.shiftKey)) {
      if (index < this.displayedItemsOrAssemblies.length - 1) {
        event.preventDefault();
        if (this.displayedItemsOrAssemblies && index < this.displayedItemsOrAssemblies.length) {
          const selectedCostLibraryItem = this.displayedItemsOrAssemblies[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.rowSelected(event, this.displayedItemsOrAssemblies[index + 1]);
          } else {
            this.selectedBrowserListItems = [selectedCostLibraryItem];
            this.previouslySelectedBrowserListItem = selectedCostLibraryItem;
          }
          const element = selectedCostLibraryItem.divElement;

          if (element) {
            element.nativeElement.focus();
          }
        }
      } else {
        if (this.takeoffList.length > 0) {
          this.selectedTakeoffItems = [];
          this.selectedTakeoffItems.push(this.takeoffList[0]);
        }
      }
    }

    this.initializeEmptyState();
  }

  public onKeyDownSelectedTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeoffItem, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (this.selectedTakeoffItems === undefined || this.selectedTakeoffItems.length === 0) {
        this.onTakeoffRowSelection(item, event);
      }
    }

    if (event.key === KeyboardEventKey.ArrowUp || (event.shiftKey && event.key === KeyboardEventKey.Tab)) {
      this.clearTakeoffSelection();
      if (index > 0) {
        event.preventDefault();
        const selectedTakeoffItem = this.takeoffList[index - 1];
        if ((event.shiftKey && event.key !== KeyboardEventKey.Tab) || event.ctrlKey) {
          this.onTakeoffRowSelection(this.takeoffList[index - 1], event);
        } else {
          this.selectedTakeoffItems = [selectedTakeoffItem];
          this.previouslySelectedTakeoffItems = selectedTakeoffItem;
        }
        const element = selectedTakeoffItem.divElement;
        if (element) {
          element.nativeElement.focus();
        }
      }
    }

    if (event.key === KeyboardEventKey.ArrowDown || (event.key === KeyboardEventKey.Tab && !event.shiftKey)) {
      if (index < this.takeoffList.length - 1) {
        event.preventDefault();
        if (this.takeoffList && index < this.takeoffList.length) {
          const selectedTakeoffItem = this.takeoffList[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onTakeoffRowSelection(this.takeoffList[index + 1], event);
          } else {
            this.selectedTakeoffItems = [selectedTakeoffItem];
            this.previouslySelectedTakeoffItems = selectedTakeoffItem;
          }
          const element = selectedTakeoffItem.divElement;

          if (element) {
            element.nativeElement.focus();
          }
        }
      }
    }
  }

  //---------for Drag and Drop---------
  public onDragBrowserListItem(event: DragEvent, item: BrowserListItem) {
    //event.dataTransfer.addElement(item.length);
    event.dataTransfer.dropEffect = 'copy';
    if (this.selectedBrowserListItems.indexOf(item) === -1) {
      this.selectedBrowserListItems = [];
      this.selectedBrowserListItems.push(item);
    }
  }

  public dropBrowserListItem(event: DragEvent) {
    event.preventDefault();
    if (this.selectedBrowserListItems && this.selectedBrowserListItems.length > 0) {
      this.addItemToTakeoffList(this.selectedBrowserListItems);
      this.selectedBrowserListItems = [];
    }
  }

  public allowDropBrowserListItem(ev) {
    ev.preventDefault();
  }

  private clearTakeoffSelection() {
    this.selectedTakeoffItems = [];
    this.takeoffList?.forEach((item) => {
      item.isRowSelected = false;
    });
  }

  protected onBrowserListItemClicked(event: PointerEvent, item: BrowserListItem) {
    this.rowSelected(event, item)  
  }

  //-----------for Multiselect------------
  public rowSelected(event: { shiftKey: boolean, ctrlKey: boolean}, item: BrowserListItem) {
    
    // ignore all selection?
    if (this.singleSelect && this.singleSelectData.noSelect)
      return;

    this.clearTakeoffSelection();
    if (this.singleSelect) {
      this.selectSingleItem(item);
    } else {
      if (event.shiftKey) {
        const firstIndex = this.displayedItemsOrAssemblies.indexOf(
          this.previouslySelectedBrowserListItem !== undefined
            ? this.previouslySelectedBrowserListItem
            : this.displayedItemsOrAssemblies[0]
        );
        const lastIndex = this.displayedItemsOrAssemblies.indexOf(item);
        this.selectedBrowserListItems = [];
        this.selectedBrowserListItems = this.displayedItemsOrAssemblies.slice(
          firstIndex > lastIndex ? lastIndex : firstIndex,
          lastIndex > firstIndex ? lastIndex + 1 : firstIndex + 1
        );
      } else if (event.ctrlKey) {
        if (this.selectedBrowserListItems.indexOf(item) === -1) {
          this.selectedBrowserListItems.push(item);
          this.previouslySelectedBrowserListItem = item;
        } else {
          this.selectedBrowserListItems.remove(item);
          this.selectedBrowserListItems = [...this.selectedBrowserListItems];
        }
      } else {
        this.selectedBrowserListItems = [];
        this.selectedBrowserListItems.push(item);
        this.previouslySelectedBrowserListItem = item;
      }
    }
  }

  public onTakeoffRowSelection(item: AddEstimateTakeoffItem, event) {
    if (event.shiftKey) {
      const firstIndex = this.takeoffList.indexOf(
        this.previouslySelectedTakeoffItems !== undefined ? this.previouslySelectedTakeoffItems : this.takeoffList[0]
      );
      const lastIndex = this.takeoffList.indexOf(item);
      this.selectedTakeoffItems = [];
      this.selectedTakeoffItems = this.takeoffList.slice(
        firstIndex > lastIndex ? lastIndex : firstIndex,
        lastIndex > firstIndex ? lastIndex + 1 : firstIndex + 1
      );
    } else if (event.ctrlKey) {
      if (this.selectedTakeoffItems.indexOf(item) === -1) {
        this.selectedTakeoffItems.push(item);
        this.previouslySelectedTakeoffItems = item;
      } else {
        this.selectedTakeoffItems.remove(item);
      }
      this.selectedTakeoffItems = [...this.selectedTakeoffItems];
    } else {
      this.selectedTakeoffItems = [];
      this.selectedTakeoffItems.push(item);
      this.previouslySelectedTakeoffItems = item;
      this.takeoffList?.forEach((i) => {
        i.isRowSelected = false;
      });
      item.isRowSelected = true;
    }
  }

  public onBrowserListItemDoubleClicked(item: BrowserListItem) {
    if (item.isWbsItemHeader) {
      this.onSearchResultsHeaderInvoked(item);
    } else if (!(this.singleSelect && this.singleSelectData.noSelect)) {
      this.addItemToTakeoffList([item]);
      if (this.singleSelect) {
        this.onConfirmDialog();
      }
    }
  }

  public getRemovedTakeoffItem(item: AddEstimateTakeoffItem) {
    if (item) {
      //if you delete the selected row, there is no row selected
      // if (item.isRowSelected) {
      // commenting this one for multi-select Takeoff
      // this.selectedTakeoffItemIndex = -1;
      // }
      this.selectedTakeoffItems.remove(item);
      this.selectedTakeoffItems = [...this.selectedTakeoffItems];
      this.takeoffList.remove(item);

      if (this.previouslySelectedTakeoffItems === item) {
        this.previouslySelectedTakeoffItems = undefined;
      }
    }
  }

  //This method is not used
  // onSelectedTakeoffItem(item: AddEstimateTakeoffItem) {
  //   if (item && this.takeoffList) {
  //     this.selectedTakeoffItemIndex = this.takeoffList.indexOf(item);
  //   } else {
  //     this.selectedTakeoffItemIndex = -1;
  //   }
  // }

  public deleteAttribute(wbsTypeId: string) {
    this.attributeWbsTypeIds.remove(wbsTypeId);
    const attibute = this.attributes.find((wa) => wa.wbsHierarchy.matchesAnyId(wbsTypeId));
    if (attibute) {
      this.attributes.remove(attibute);
    }

    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
  }

  public onRemoveAttribute(wbsTypeId: string) {
    this.attributeWbsTypeIds.remove(wbsTypeId);

    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
  }

  public onExpandAttribute(wbsTypeId: string) {
    this.selectedTakeoffItems = [...this.selectedTakeoffItems];
    //do something if you want
    this.attributes.forEach((attribute) => {
      if (attribute.wbsHierarchy.id !== wbsTypeId) {
        attribute.expanded = false;
      }
    });
  }

  public onCollapseAttribute() {
    this.selectedTakeoffItems = [...this.selectedTakeoffItems];
  }

  //This method is not used
  // onKeyDownSelectedTakeoffItems(event: KeyboardEvent, index: number) {
  //   if (event.keyCode === Key.Up) {
  //     if (index > 0) {
  //       let element = this.takeoffList[index - 1].divElement;

  //       if (element) {
  //         element.nativeElement.focus();
  //       }
  //     }
  //   }

  //   if (event.keyCode === Key.Down) {
  //     if (this.takeoffList && index < this.takeoffList.length) {
  //       let element = this.takeoffList[index + 1].divElement;

  //       if (element) {
  //         element.nativeElement.focus();
  //       }
  //     }
  //   }
  // }

  private resolveItemCostCenters(item: BrowserListItem) {
    if (item.costItemsByCode) {
      const costItemsByCodeResolved = {};
      Object.keys(item.costItemsByCode).forEach((key) => {
        let costItem = item.costItemsByCode[key];
        if (costItem.costCenterId && item.costCenterId) {
          if (costItem.costCenterId === item.costCenterId) {
            const ctCode = CostCenter.removeCostCenterFromCostKey(key);
            costItemsByCodeResolved[ctCode] = costItem;
          }
        } else {
          costItemsByCodeResolved[key] = costItem;
        }
      });

      item.costItemsByCode = costItemsByCodeResolved;
    }    
  }

  protected closePickDialogButtonClicked() {
    // this is meant as cancel the whole picker and discard the changes
    // so we need to do that
    this.closePickDialog();
  }

  protected onCloseDialogButton() {
    this.closeClicked.emit();
  }

  public onConfirmDialog() {
    if (this.singleSelect && this.selectedBrowserListItems.length) {
      this.addItemToTakeoffList(this.selectedBrowserListItems);
    }

    if (this.takeoffList.length > 0 || (this.singleSelect && this.singleSelectData.noSelect)) {
      // MEPTW-2050 bug fix. On adding items for the second time, attribute selection is not getting updated
      this.selectedTakeoffItemIndex = -1;
      // Save WBS type ids of selected choices in attributeWbsTypeIds
      const selected = this.attributes.filter((a) => a.included);
      if (selected.length) {
        this.attributeWbsTypeIds = [];
        selected.forEach((s) => this.attributeWbsTypeIds.push(s.wbsHierarchy.id));
      }

      this.takeoffList.forEach((takeoffItem) => {
        if (takeoffItem.assemblyHasLookupMembers) {
          AssemblyMemberPicker.resolveLookupMembers(takeoffItem, this.allCostLibraryItems);
        }

        // the pick process will leave an empty itemDto or undefined in places where a skip occured.  Strip those out.
        if (takeoffItem.isAssembly && takeoffItem.assemblyMembersResolved.length) {
          takeoffItem.assemblyMembersResolved = takeoffItem.assemblyMembersResolved.filter(member => !!member?.id);
        }

        this.resolveItemCostCenters(takeoffItem);
      });

      // To be updated in estimate's info
      this.okClicked.emit({ takeoffItems: this.takeoffList, attributeWbsTypeIds: this.attributeWbsTypeIds, wbsItemId: ""});
      this.takeoffList = [];
      this.previouslySelectedTakeoffItems = undefined;
      if (this.singleSelect) {
        this.selectedBrowserListItems = [];
        this.previouslySelectedBrowserListItem = undefined;
      }
    }
  }

  protected get cancelButtonDisabled(): boolean {
    return this.isDialogDisabled;
  }

  protected onBackDialog() {
    this.backClicked.emit();
  }

  public onCancelDialog() {
    this.cancelClicked.emit({ attributeWbsTypeIds: this.attributeWbsTypeIds});
  }

  protected get confirmButtonDisabled(): boolean {
    if (this.isDialogDisabled)
      return true;

    if (this.singleSelect && this.singleSelectData.noSelect) {
      return false;
    }

    if (this.singleSelect) {
      return !this.selectedBrowserListItems || this.selectedBrowserListItems.length === 0;
    }
    
    if (this.takeoffList.length > 0) {
      return this.takeoffList.some((t) => t.descriptionLogic.hasError);
    }
    return true;
  }

  public clearSelection(data?: string) {
    if (!this.singleSelect) {
      if (data !== 'removeTakeoffPaneSelection') {
        this.selectedTakeoffItems = [];
      }

      this.selectedBrowserListItems = [];
      this.previouslySelectedBrowserListItem = undefined;
    
      if (this.singleSelect) {
        this.takeoffList = [];
        this.selectedBrowserListItems = [];
      }
    }
  }

  // this will take the settings (ids) and apply them to
  // what is actually availble in the cost libraries.  So if the ids ar in some way not valid,
  // reasonable fallback will be selected
  public applyUserAppData() {
    if (this.costLibraries && this.costLibraries.length > 0) {
      let selectedCostLibrary: CostLibraryDto;
      let costCenter: CostCenterDto;

      if (this.selectedCostLibraryId) {
        selectedCostLibrary = this.costLibraries.find((cl) => cl.id === this.selectedCostLibraryId);
      }

      if (!selectedCostLibrary) {
        selectedCostLibrary = this.costLibraries.find((cl) => cl.isDefault);

        if (!selectedCostLibrary) {
          selectedCostLibrary = this.costLibraries[0];
        }
      }

      if (selectedCostLibrary.costCenters && selectedCostLibrary.costCenters.length > 0) {
        if (this.selectedCostCenterId) {
          costCenter = selectedCostLibrary.costCenters.find((cc) => cc.id === this.selectedCostCenterId);
        }

        if (!costCenter) {
          costCenter = selectedCostLibrary.costCenters[0];
        }
      }

      this.selectedCostLibraryId = selectedCostLibrary.id;
      this.selectedCostCenterId = costCenter ? costCenter.id : undefined;
    }
  }

  // commenting this out - while assigning attributes, we want to show the user which Takeoff item is selected even when it loses focus
  // removeFocusOfTakeoff(){
  //   this.takeoffList.map(x=> x.isRowSelected = false);
  // }

  // Duplicate

  public getDuplicatedTakeoffItem(item: AddEstimateTakeoffItem) {
    this.duplicateItem = item;
    // Reset
    this.numberConfig.logic.clearError();
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);

    const data = new ConfirmModalData();
    const keyTitle = (item?.isAssembly ? "duplicateAssemblyTitle" : "duplicateItemTitle");
    const keyCount = (item?.isAssembly ? "duplicateAssemblyCount" : "duplicateItemCount");

    data.width = "460px";
    data.title = this.translate("addFromCostLibraryBrowser." + keyTitle);
    data.paragraphs = [this.translate("addFromCostLibraryBrowser." + keyCount)];

    data.cancelText = this.translate("cancel");
    data.okText = this.translate("duplicate");
    data.confirmText = "";
    data.inputLength = 2;

    this.duplicateItemModal.init(data);
    this.duplicateItemModal.show();
  }

  protected duplicateItemOk() {
    if (this.duplicateItem) {
      for (let i = 0; i < this.numberConfig.logic.integerValue; i++) {
        const result: AddEstimateTakeoffItem = AddEstimateTakeoffItem.duplicate(this.duplicateItem);
        //result.id = Guid.create().toString();
        result.descriptionLogic.errorCode = "";
        result.descriptionLogic.setInitialValue(result.description);
        this.takeoffList.push(result);
      }
    }
    this.duplicateItemCancel();
  }

  protected duplicateItemCancel() {
    this.duplicateItem = undefined;
  }

  private formatWbsListLabels() {
    if (this.browseByWbsHierarchyId == this.noneWbsHierarchyId) {
      this.wbsListLabel = this.wbsNone;
    } else {
      const wbsHierarchy = this.wbsHierarchies.find((wh) => wh.id === this.browseByWbsHierarchyId);
      this.wbsListLabel = wbsHierarchy ? wbsHierarchy.name : "";
    }

    if (this.showingWbsListSearchResults) {
      this.wbsListResultsLabel = this.searchResultsLabel;
    } else {
      this.wbsListResultsLabel = "";
    }
  }

  private formatItemOrAssemblyListLabels() {
    let keyCount = this.browsingForItems ? "itemCountOfLabel" : "assemblyCountOfLabel";
    let ofLength = this.browsingForItems ? this.costLibraryItems.length : this.costLibraryAssemblies.length;

    if (this.displayedItemsOrAssemblies.length === 0 && ofLength === 0) {
      keyCount = this.browsingForItems ? "itemCountLabel" : "assemblyCountLabel";
    } else if (this.displayedItemsOrAssemblies.length === ofLength) {
      keyCount = this.browsingForItems ? "itemCountAllOfLabel" : "assemblyCountAllOfLabel";
    }

    this.itemOrAssemblyListLabel = this.translateBrowserKey(keyCount, { count: this.displayedItemsOrAssemblies.length, ofCount: ofLength });

    this.itemsAndAssembliesListResultsLabel = "";
    if (this.showingItemsAndAssembliesListSearchResults) {
      this.itemsAndAssembliesListResultsLabel = this.searchResultsLabel;
    } else if (this.selectedWbsItem && !(this.isBrowseByWbsNone || this.noBrowseForWbsItems)) {
      this.itemsAndAssembliesListResultsLabel = this.selectedWbsItem.title;
    }
  }

  public onSearchResultsHeaderInvoked(item: BrowserListItem) {
    if (item.isWbsItemHeader) {
      let browserListWbsItem = this.flatWbsItems.find(w => w.id === item.id);
      if (browserListWbsItem && this.browseByWbsHierarchyId) {
        this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
        // the list might have been rebuilt by organizeByWbsChanged, find again
        browserListWbsItem = this.flatWbsItems.find(w => w.id === item.id);
        if (browserListWbsItem) {
          this.selectedWbsItemChanged(browserListWbsItem);
        }
      }
    }
  }

  public get searchText(): string {
    return this.searchState.searchInputText;
  }

  public set searchText(value: string) {
    this.searchState.searchInputText = value;
  }

  public onSearchGo() {
    if (this.searchText.trim()) {
      this.searchState.addToRecentText(this.searchText);
    }
     
    this.onSearchWbsItems();
    this.onSearchItemsOrAssemblies();
    this.initializeEmptyState();
  }

  private onSearchWbsItems() {
    this.displayedWbsItems = this.wbsItemsBrowser.setSearchState(this.searchState);
    this.showingWbsListSearchResults = true;
    this.wbsListResultsLabel = this.searchResultsLabel;
  }

  private onSearchItemsOrAssemblies() {
    let searchText = this.searchText;

    if ( ! this.searchState.matchCase) {
      searchText = FieldUtils.toLocaleLowerCase(searchText);
    }

    this.searchItemsOrAssemblies(searchText, this.searchState.matchCase, this.searchState.matchWholeWord);
    this.showingItemsAndAssembliesListSearchResults = true;
    this.itemsAndAssembliesListResultsLabel = this.searchResultsLabel;
  }

  public compareBrowserListItems(elem1: BrowserListItem, elem2: BrowserListItem, wbsTypeCode: string): number {
    const wbsItemId1 = elem1.workBreakDownIds[wbsTypeCode];
    const wbsItemId2 = elem2.workBreakDownIds[wbsTypeCode];

    if (wbsItemId1 === wbsItemId2) {
      return 0;
    }

    const wbsItem1 = this.flatWbsItems.find(wi => wi.id === wbsItemId1);
    const wbsItem2 = this.flatWbsItems.find(wi => wi.id === wbsItemId2);

    if ( ! wbsItem1 && ! wbsItem2) {
      return 0;
    }

    if ( ! wbsItem1 && wbsItem2) {
      return -1;
    }

    if (wbsItem1 && ! wbsItem2) {
      return 1;
    }

    let cmp = FieldUtils.compareCodeAndName(wbsItem1, wbsItem2);
    if (cmp === 0) {
      cmp = FieldUtils.compareStrings(elem1.code, elem2.code);
    }

    return cmp;
  }

  private searchItemsOrAssemblies(searchText: string, matchCase: boolean, matchWholeWord: boolean) {
    if (searchText) {
      const itemsOrAssemblies = this.browsingForItems ? this.costLibraryItems : this.costLibraryAssemblies;
      let matchedItems: BrowserListItem[] = [];
      itemsOrAssemblies.forEach((item) => {
        if (
          FieldUtils.findTextIn(item.description, searchText, matchCase, matchWholeWord) ||
          FieldUtils.findTextIn(item.partNumber, searchText, matchCase, matchWholeWord) ||
          FieldUtils.findTextIn(item.code, searchText, matchCase, matchWholeWord)
        ) {
          matchedItems.push(item);
        }
      });

      if (this.isBrowseByWbsNone) {
        this.displayedItemsOrAssemblies = matchedItems;
      } else {
        const wbsTypeLast = this.browsingByWbsHierarchy.wbsTypes.last();
        const wbsTypeCode = wbsTypeLast.code;

        matchedItems.sort((elem1: BrowserListItem, elem2: BrowserListItem) =>
          this.compareBrowserListItems(elem1, elem2, wbsTypeCode)
        );

        this.displayedItemsOrAssemblies = this.insertWbsHeaderListItems(matchedItems, this.flatWbsItems, this.browsingByWbsHierarchy.wbsTypes.last());
      }

      this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  public insertWbsHeaderListItems(
    sortedItems: BrowserListItem[],
    browserWbsListItems: BrowserListWbsItem[],
    wbsType: WbsType
  ): BrowserListItem[] {
    let results: BrowserListItem[] = [];
    if (sortedItems.length) {
      let insertHeader: BrowserListItem;
      const wbsTypeCode = wbsType.code;
      const id = sortedItems[0].workBreakDownIds[wbsTypeCode];
      const browserWbsListItem = browserWbsListItems.find(wi => wi.id === id);
      const wbsItemDto = browserWbsListItem?.wbsItemDto ? browserWbsListItem.wbsItemDto : this.wbsItemsBrowser.createNoneWbsItem(wbsType).wbsItemDto;
      insertHeader = BrowserListItem.createFromWbsItemDto(wbsItemDto);
      results.push(insertHeader);

      let ix = 0;
      let lastItem: BrowserListItem;
      while (ix < sortedItems.length) {
        const item = sortedItems[ix];

        if (item && lastItem && item.workBreakDownIds[wbsTypeCode] != lastItem.workBreakDownIds[wbsTypeCode]) {
          const wbsItem = browserWbsListItems.find((wi) => wi.id === item.workBreakDownIds[wbsTypeCode]);
          const wbsItemDto = wbsItem?.wbsItemDto ? wbsItem.wbsItemDto : this.wbsItemsBrowser.createNoneWbsItem(wbsType).wbsItemDto;
          insertHeader = BrowserListItem.createFromWbsItemDto(wbsItemDto);
          results.push(insertHeader);
        }

        results.push(item);
        lastItem = item;
        ++ix;
      }
    }

    return results;
  }

  protected onDialogKeyUp(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Escape:
        if (this.singleSelect) {
          this.onCancelDialog();
        }
        break;
    }
  }  

  protected get searchButtonDisabled(): boolean {
    return !this.searchText?.trim() || this.isDialogDisabled;
  }

  protected get searchClearButtonDisabled(): boolean {
    return !(this.showingItemsAndAssembliesListSearchResults || this.showingWbsListSearchResults) || this.isDialogDisabled;
  }

  public deselectSelectedItem() {
    this.selectedBrowserListItems = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelect) {
      this.takeoffList = [];
    }
  }

  protected deselectSelectedSearchItem() {
    //this.isSearchFieldOnFocus = true;
    this.selectedBrowserListItems = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelect) {
      this.takeoffList = [];
    }
  }

  public onSearchClear() {
    this.searchTextClear();

    if (this.browseByWbsHierarchyId) {
      this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
    }
  }

  private searchTextClear() {
    if (this.searchText) {
      this.searchText = "";
      this.deselectSelectedSearchItem();
    }

    if (this.showingItemsAndAssembliesListSearchResults) {
      this.showingItemsAndAssembliesListSearchResults = false;
      this.displayedItemsOrAssemblies = [];
      this.formatItemOrAssemblyListLabels();
    }

    if (this.showingWbsListSearchResults) {
      this.showingWbsListSearchResults = false;
      this.formatWbsListLabels();
    }

    this.initializeEmptyState();
  }

  public get browsingForItems() {
    return this.browsingForItemsOrAssemblies == AddEstimateBrowseType.Item;
  }
  public get browsingForAssemblies() {
    return this.browsingForItemsOrAssemblies == AddEstimateBrowseType.Assembly;
  }
  public set browsingForItems(value: boolean) {
    this.browsingForItemsOrAssemblies = value ? AddEstimateBrowseType.Item : AddEstimateBrowseType.Assembly;
  }
  public set browsingForAssemblies(value: boolean) {
    this.browsingForItemsOrAssemblies = value ? AddEstimateBrowseType.Assembly : AddEstimateBrowseType.Item;
  }

  public onBrowseForItems() {
    if ( ! this.isDialogDisabled) {
      this.onBrowseForItemsOrAssembliesChanged(AddEstimateBrowseType.Item);
    }
  }

  public onBrowseForAssemblies() {
    if ( ! this.isDialogDisabled) {
      this.onBrowseForItemsOrAssembliesChanged(AddEstimateBrowseType.Assembly);
    }
  }

  private onBrowseForItemsOrAssembliesChanged(type: AddEstimateBrowseType) {
    this.browsingForItemsOrAssemblies = type;
    this.writeAppDataSettings();

    if (this.browsingForItems && !this.loadedItems) {
      this.loadCostLibraryItemsFromService(() => this.applyChangeBrowsingFor());
    } else if (this.browsingForAssemblies && !this.loadedAssemblies) {
      this.loadCostLibraryAssembliesFromService(() => this.applyChangeBrowsingFor());
    } else {
      this.applyChangeBrowsingFor();
    }
  }

  private applyChangeBrowsingFor() {
    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
    this.displayedItemsOrAssemblies = [];
    
    if (this.searchText) {
      this.onSearchItemsOrAssemblies();
    } else {
      this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);

      if (this.selectedWbsItem && this.selectedWbsItem.wbsType?.wbsHierarchyId === this.browseByWbsHierarchyId) {
        this.selectedWbsItemChanged(this.selectedWbsItem);
      }

      if (this.flatWbsItems.length <= 0) {
        this.displayedItemsOrAssemblies = [];
        this.filterCostLibraryItemsOrAssemblies();
      }

      this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
      this.formatItemOrAssemblyListLabels();      
    }
  }

  public filterCostLibraryItemsOrAssemblies() {
    if (this.browseByWbsHierarchyId === this.noneWbsHierarchyId) {
      if (this.browsingForItems && this.costLibraryItems) {
        this.displayedItemsOrAssemblies = this.costLibraryItems;
        this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
      } else if (this.browsingForAssemblies && this.costLibraryAssemblies) {
        this.displayedItemsOrAssemblies = this.costLibraryAssemblies;
        this.costTypeIconsInUse = [];
      }
    }

    if (
      this.wbsHierarchies.length === 1 &&
      this.wbsHierarchies[0].id === this.noneWbsHierarchyId &&
      this.browsingForItems
    ) {
      this.displayedItemsOrAssemblies = this.costLibraryItems;
      this.costTypeIconsInUse = this.getIconInUseForDisplayedItems();
    }
  }

  /*
  getCostTypeInUseForSelectedWBS() {
    this.costTypesInUse = [];
    this.selectedCostLibraryItemsOrAssemblies.forEach(item => {
      Object.keys(item.costs).forEach(key => {
        if (this.costTypesInUse.findIndex(x => key.indexOf(x.name) >-1 ) === -1 && item.costs[key].costTypeId) {
          this.costTypesInUse.push(this.costTypeTemplate.find(item => key.indexOf(item.name) > -1));
        }
      });
    });
    this.costTypesInUse.sort((a, b) => {
      return FieldUtils.compareValues(a.order, b.order);
    });
  }
*/
  private initializeCostTypeCodeToIcons(costTypes: CostTypeDto[]) {
    this.costTypeCodeToIcons = {};
    costTypes.forEach((ct) => (this.costTypeCodeToIcons[ct.code] = ct.iconName));
  }

  // this will assemble a list of iconNames.  The names will be in the order of the costTypes order.
  // If there are multiple cost types that use the same icon, there will not be multiple  entries for
  // that iconName.  The first costType that has that icon will be used as far as ordering is concerned.
  // so if we have cost types like:
  //
  // {name: "Field Labor", iconName: "user", order: 1},
  // {name: "Material", iconName: "box", order: 2},
  // {name: "Subcontractor", iconName: "hat", order: 3},
  // {name: "Office Labor", iconName: "user", order: 4},
  //
  // the expected array of icons will be ["user", "box", "hat"]
  //
  // and then when we display the icons for an item in the EstimateClItemRowComponent, if an item has
  // either Field Labor or Office Labor or both, then there will be a "user" icon in the
  // first position for that item.  I icon to represent that there is some sort of Labor involved.
  // If someday we allow users to specify the icons, they might choose two different icons for
  // the two kinds of labor.  In that case the code here and in EstimateClItemRowComponent should
  // work exactly as expected - different icons will cause two separate icon positions to become
  // avalailable to be displayed as the user would expect

  public getIconInUseForDisplayedItems(): string[] {
    const costCodes: string[] = [];

    this.displayedItemsOrAssemblies.forEach((item) => {
      if (item.costItemsByCode !== undefined && item.costItemsByCode !== null && !item.isWbsItemHeader) {
        Object.keys(item.costItemsByCode).forEach((costCode) => {
          const parts = CostType.decomposeCostKey(costCode);

          if (costCodes.indexOf(parts[0]) < 0) {
            costCodes.push(parts[0]);
          }
        });
      }
    });

    // OK, now costCodes is an array of unique codes like "OfficeLabor", "FieldLabor", "Material", etc.
    // we need to distil this down to just the icons in use by the items.  And the list of icons should be
    // odred according way the cost types are ordered
    const iconsUsed: string[] = [];
    const iconsOrder: string[] = this.allCostTypeDtos?.map((ct) => ct.iconName);

    this.allCostTypeDtos
      ?.filter((ct) => costCodes.indexOf(ct.code) >= 0)
      .forEach((ct) => {
        if (iconsUsed.indexOf(ct.iconName) < 0) {
          iconsUsed.push(ct.iconName);
        }
      });

    let itemCode: string[] = [];
    let itemFlag: boolean = true;
    iconsUsed.sort((a, b) => iconsOrder.indexOf(a) - iconsOrder.indexOf(b));
    this.displayedItemsOrAssemblies.forEach((item) => {
      if (!item.isWbsItemHeader) {
        itemCode.push(item.code);
        itemFlag = false;
      }
    });

    if (!itemFlag) {
      this.maxCharItemsOrAssemblies = itemCode.reduce((a, b) => {
        return a.length > b.length ? a : b;
      });

      //calculation for itemcodewidth
      const width = 7.266;
      this.itemCodeStyleWidth = width * this.maxCharItemsOrAssemblies.length + 15;
      if (this.itemCodeStyleWidth > 109) {
        this.itemCodeStyleWidth = 109;
      }
    }
    return iconsUsed;
  }

  protected get isBrowseByWbsNone(): boolean {
    return this.browseByWbsHierarchyId === this.noneWbsHierarchyId;
  }

  protected toggleNarrowWbsPanel() {
    this.narrowWbsPanel = ! this.narrowWbsPanel;
  }

  private refreshWbsItemsForCurrentOrganizeBy() {
    const wbsHierarchy = this.wbsHierarchies.find(wh => wh.id == this.browseByWbsHierarchyId);
    if (wbsHierarchy) {
      this.wbsItemsBrowser.browseByWbsHierarchy(wbsHierarchy);
      this.displayedWbsItems = this.wbsItemsBrowser.displayedWbsItems;
      this.flatWbsItems = this.wbsItemsBrowser.flatWbsItems;
      this.selectedWbsItem = this.flatWbsItems.find(wi => wi.id === this.selectedWbsItemId);
      this.displayedItemsOrAssemblies = this.browsingForItems ? this.costLibraryItems : this.costLibraryAssemblies;
    }
  }
  
  private openPickDialog() {
    this.isDialogDisabled = true;
    this.showingPickBrowserDialog = true;
    this.pickBrowserModal.show();
  }

  private closePickDialog() {
    this.isDialogDisabled = false;
    this.showingPickBrowserDialog = false;
    this.pickBrowserModal.hide();
  }

  private moveToNextAssembly() {  
    this.takeoffResolveList[this.takeoffResolveListIndex].pickAssemblyMembers.clear();
    const nextToResolve = this.takeoffResolveList.find((entry) => entry.pickAssemblyMembers.length > 0);
    if (nextToResolve) {
      this.takeoffResolveListIndex = this.takeoffResolveList.indexOf(nextToResolve);
      this.resolveNextAssembly();
    } else {
      // we are done!
      const takeoffItems = this.takeoffResolveList.map((entry) => entry.takeoffItem);

      this.takeoffList = [...this.takeoffList, ...takeoffItems];
      this.closePickDialog();    

      setTimeout(() => {
        if (this.divTakeoffList && this.divTakeoffList.nativeElement) {
          const element = this.divTakeoffList.nativeElement as HTMLElement;
          if (element) {
            element.scrollTop = element.scrollHeight;
          }
        }
      }, 0);
    }
  }

  protected pickChooseButtonClicked(event: { takeoffItems: BrowserListItem[] }) {
    this.assemblyMemberPicker.pickCurrentMember(event.takeoffItems[0]?.id);

    if (!this.assemblyMemberPicker.moveToNextAssemblyPickMember()) {
      this.moveToNextAssembly();
    }
  }

  protected skipButtonClicked() {
    this.assemblyMemberPicker.skipCurrentMember();
    if (!this.assemblyMemberPicker.moveToNextAssemblyPickMember()) {
      this.moveToNextAssembly();      
    }
  }

  protected backButtonClicked() {
    this.assemblyMemberPicker.moveToPreviousMember();
  }

  // borrowed this code from similar cases elsewhere
  private scrollItemsOrAssemblyListToIndex(index: number) {
    const intervalMilli = 500;
    let count = 5000 / intervalMilli;
    // Guard against stacking: each wizard step can re-trigger this, so clear any poll already running.
    this.clearScrollPollInterval();
    this.scrollPollIntervalId = setInterval(() => {
      if (this.viewPort || count <= 0) {
        this.clearScrollPollInterval();
        if (this.viewPort)
          this.viewPort.scrollToIndex(index ? index-1 : index, "smooth");
        }
        --count;
    }, intervalMilli);
  }

  private clearScrollPollInterval() {
    if (this.scrollPollIntervalId !== undefined) {
      clearInterval(this.scrollPollIntervalId);
      this.scrollPollIntervalId = undefined;
    }
  }

  private initializeSelectionToItemId(initializeToItemId: string) {
    const costLibraryItem = this.allCostLibraryItems.find((item) => item.id === initializeToItemId);

    if (costLibraryItem) {
      let browserListItem = this.displayedItemsOrAssemblies.find(bli => bli.id === initializeToItemId);
      if (!browserListItem) {
        if (this.browsingByWbsHierarchy) {
          const wbsTypeCode = this.browsingByWbsHierarchy.wbsTypes.last().code;        
          const wbsItemId = costLibraryItem.workBreakDownIds[wbsTypeCode];
          if (wbsItemId) {
            const selectedBrowserListWbsItem = this.flatWbsItems.find(wi => wi.id === wbsItemId);
            if (selectedBrowserListWbsItem) {
              this.selectedWbsItemChanged(selectedBrowserListWbsItem);
              browserListItem = this.displayedItemsOrAssemblies.find(bli => bli.id === initializeToItemId);
            }
          } else {
            const selectedBrowserListWbsItem = this.flatWbsItems.find(wi => wi.id === WbsHierarchy.noneWbsId);
            if (selectedBrowserListWbsItem) {
              this.selectedWbsItemChanged(selectedBrowserListWbsItem);
              browserListItem = this.displayedItemsOrAssemblies.find(bli => bli.id === initializeToItemId);
            }
          }
        }
      }

      if (browserListItem) {
        this.selectedBrowserListItems = [browserListItem];
        const index = this.displayedItemsOrAssemblies.indexOf(browserListItem);
        if (index >= 0) {
          this.scrollItemsOrAssemblyListToIndex(index);
        }
      }
    }
  }

  private createFromBrowserListItem(
    browserListItem: BrowserListItem,
    costLibraryId: string,
  ): AddEstimateTakeoffItem {
    let takeoffItem = new AddEstimateTakeoffItem();
    takeoffItem.loadFromBrowserListItem(browserListItem);

    //deep clone the Takeoff item
    takeoffItem = cloneDeep(takeoffItem);

    takeoffItem.costLibraryId = costLibraryId;
    if (takeoffItem.isAssembly) {
      const members = takeoffItem.getAssemblyMembers();
      takeoffItem.assemblyMembersResolved =[...members.map((member) => undefined)];
      members.forEach((member, index) => {
        if (member.items && member.items.length > 0) {
          if (member.memberType === AssemblyMemberType.Item || member.memberType === AssemblyMemberType.PickItem || member.memberType === AssemblyMemberType.PickList) {
            let itemId = member.items[0].itemId;
            let itemDto: ItemDto;
            if (itemId) {
              itemDto = this.lookupItemByIdAndClone(member.items[0].itemId, false);
              if ( ! itemDto) {
                itemDto = this.lookupItemByIdAndClone(member.items[0].itemId, true); // true - cost library item got deleted in CL items page (source)
              }
            }

            if (itemDto)
              takeoffItem.assemblyMembersResolved[index] = itemDto;
          }
        }
      });
    } 

    if (browserListItem.workBreakDownIds)
      Object.assign(takeoffItem.workBreakDownIds, browserListItem.workBreakDownIds);

    return takeoffItem;
  }

  /**
   * Forces this dialog to refresh its own view. The dialog can be hosted inside
   * an OnPush component (e.g. the lookup-table editor) that projects it via
   * <ng-content>; in that case the dialog's view is not reliably re-checked when
   * an async load finishes, leaving the loading spinner spinning even though the
   * data is ready. Refreshing directly here makes the dialog independent of how
   * its host runs change detection.
   */
  private refreshView() {
    if (!this.viewDestroyed) {
      this.changeDetectorRef.detectChanges();
    }
  }
}

export enum AddEstimateBrowseType {
  Item = "Item",
  Assembly = "Assembly",
}

// simple class to manage composing and decomposing @ separated ids
class CostLibraryAndCenterIds {
  constructor(public costLibraryId = "", public costCenterId = "") {
  }

  static toString(costLibraryId: string, costCenterId: string) {
    return costCenterId ? costLibraryId + "@" + costCenterId : costLibraryId;
  }

  static fromString(value: string): CostLibraryAndCenterIds {
    const parts = value.split("@");
    const costLibraryId = parts[0];
    const costCenterId = parts.length > 1 ? parts[1] : "";
    return new CostLibraryAndCenterIds(costLibraryId, costCenterId);
  }

  toString() {
    return CostLibraryAndCenterIds.toString(this.costLibraryId, this.costCenterId);
  }

  fromString(value: string) {
    const parts = value.split("@");
    this.costLibraryId = parts[0];
    this.costCenterId = parts.length > 1 ? parts[1] : "";
  }

  same(costLibraryId: string, costCenterId: string): boolean {
    if (costLibraryId !== this.costLibraryId) {
      return false;
    }

    if (!costCenterId) {
      costCenterId = "";
    }

    return costCenterId === this.costCenterId;
  }
}