import { Component, OnInit, EventEmitter, Input, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { HashMap, TranslocoService } from '@jsverse/transloco';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil, take, tap } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import {
  BrowserListItem,
  CostLibrary,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  ItemDto,
  CostLibraryService,
  CostLibraryItemService,
  CostLibraryDto,
  CostCenterDto,
  CostCenter,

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
  TranslationLanguageChanged,
} from '@hcworkspace/ecui/utils-common';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeDto, CosttypeService, CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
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
} from '@hcworkspace/ecui/ui-common';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsAddItemsToEstimateBrowser, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { BrowserListWbsItem, WbsHierarchy, WbsType, WbsItem, } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItemsBrowser } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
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
export class AddEstimateItemComponent implements OnInit, OnDestroy {
  @ViewChild('divTakeoffList') divTakeoffList: ElementRef;
  //@ViewChild('searchBox') searchBox: BsHierarchicalComboBoxComponent;
  @ViewChild('searchComboBox') searchComboBox: BsComboBoxComponent;
  @ViewChild('search') searchPanel: ElementRef;
  @Input() set attributeWbsTypeIds(value: string[]) {
    this._attributeWbsTypeIds = value ?? [];
    this.updateSelectedAttributes();
  }
  get attributeWbsTypeIds() {
    return this._attributeWbsTypeIds;
  }
  private _attributeWbsTypeIds: string[] = [];

  @Input() estimateId: string;
  @Input() projectId: string;
  @Input() singleSelectFromItemsOnly = false;
  @Input() singleSelectOnlyTitle = "";  
  @Input() libraryId: string;
  @Input() hideTakeoffSection = false;
  @Output() cancelClicked = new EventEmitter<{ takeoffItems?: BrowserListItem[], attributeWbsTypeIds?: string[]}>();
  @Output() okClicked = new EventEmitter<{ takeoffItems: BrowserListItem[], attributeWbsTypeIds?: string[], wbsItemId: string}>();
  @Output() selectedTakeoffItemEvent = new EventEmitter<BrowserListItem>();

  wbsHierarchies: WbsHierarchy[] = [];
  wbsHierarchiesAndNone: WbsHierarchy[] = [];
  costLibraryItems: BrowserListItem[] = [];
  costLibraryAssemblies: BrowserListItem[] = [];

  allCostLibraryItems: ItemDto[] = [];
  allCostLibraryItemsWithDeleted: ItemDto[] = [];
  allCostLibraryAssemblies: AssemblyDto[] = [];
  allCostLibraryAssembliesWithDeleted: AssemblyDto[] = [];

  costLibraries: CostLibraryDto[] = [];
  browsingByWbsHierarchy: WbsHierarchy;
  allWbsItems: WbsItem[];
  allCostTypeDtos: CostTypeDto[];
  showAttributeChoices = false;
  attributes: WbsAttribute[] = [];
  selectedCostLibraryId: string;
  selectedCostCenterId: string;

  set selectedWbsItemId(value: string) {
    if (this.browsingForItems) {
      this.selectedItemsWbsItemId = value;
    } else {
      this.selectedAssembliesWbsItemId = value;
    }    
  }

  get selectedWbsItemId(): string {
    return (this.browsingForItems) ? this.selectedItemsWbsItemId : this.selectedAssembliesWbsItemId;
  }

  set browseByWbsHierarchyId(value: string) {
    if (this.browsingForItems) {
      this.browseItemsByWbsHierarchyId = value;
    } else {
      this.browseAssembliesByWbsHierarchyId = value;
    }    
  }

  get browseByWbsHierarchyId(): string {
    return (this.browsingForItems) ? this.browseItemsByWbsHierarchyId : this.browseAssembliesByWbsHierarchyId;
  }

  browseItemsByWbsHierarchyId: string;
  selectedItemsWbsItemId: string;
  browseAssembliesByWbsHierarchyId: string;
  selectedAssembliesWbsItemId: string;

  wbsNone = "";
  wbsListLabel = "";
  searchResultsLabel = "";
  itemsAndAssembliesListResultsLabel = ""
  itemOrAssemblyListLabel = "";
  wbsListResultsLabel = ""
  showingWbsListSearchResults = false;
  showingItemsAndAssembliesListSearchResults = false;
  wbsItemsBrowser: WbsItemsBrowser;

  get selectedCostLibraryIdWithCostCenter(): string {
    return CostLibraryAndCenterIds.toString(this.selectedCostLibraryId, this.selectedCostCenterId);
  }

  set selectedCostLibraryIdWithCostCenter(value: string) {
    const ids = CostLibraryAndCenterIds.fromString(value);
    this.selectedCostLibraryId = ids.costLibraryId;
    this.selectedCostCenterId = ids.costCenterId;
  }

  displayedWbsItems: BrowserListWbsItem[] = [];
  displayedItemsOrAssemblies: BrowserListItem[] = [];
  flatWbsItems: BrowserListWbsItem[] = [];
  leafWbsHierarchyId: string;
  selectedWbsItem: BrowserListWbsItem;
  selectedParentWbsItems: BrowserListWbsItem[] = [];
  private unsubscribe = new Subject<void>();
  //private subjectCount = new Subject<number>();
  //private count = 0;
  public attributesCount = 0;
  itemsOrAssemblyLoaded = false;
  loadingAssemblies = false;
  loadingItems = false;
  loadedAssemblies = false;
  loadedItems = false;
  loadingObservableData = false;
  loadingInit = false;

  get loading() {
    return this.loadingAssemblies || this.loadingItems || this.loadingObservableData || this.loadingInit;
  }

  takeoffList: AddEstimateTakeoffItem[] = [];
  maxCharItemsOrAssemblies: string = "";
  itemCodeStyleWidth: number;
  selectedTakeoffItemIndex = -1;
  index = -1;
  readonly numberConfig = new NumberConfig();
  private duplicateItem: AddEstimateTakeoffItem;
  
  //---------for Drag and Drop---------
  //draggedData: BrowserListItem;

  //-----------for Multiselect-----------
  //isSearchFieldOnFocus: boolean = false;
  selectedBrowserListItems: BrowserListItem[] = [];
  selectedTakeoffItems: AddEstimateTakeoffItem[] = [];
  previouslySelectedBrowserListItem: BrowserListItem;
  previouslySelectedTakeoffItems: AddEstimateTakeoffItem;
  costCenter: CostCenterDto;
  searchState = new SearchState();
  dropdownIndex = -1;
  browsingForItemsOrAssemblies: AddEstimateBrowseType;
  allAssemblies: AssemblyDto[] = [];
  accept = FileHelper.acceptImageExts;
  costTypeIconsInUse: string[] = [];
  costTypeCodeToIcons: { [costTypeCode: string]: string } = {};
  noneWbsHierarchyId = WbsHierarchy.noneWbsId;
  emptyStateDataForItemsAndAssemblies = new EmptyStateData();
  emptyStateDataForWbsItems = new EmptyStateData();
  private translationLanguageChanged: TranslationLanguageChanged;
  @ViewChild("duplicateItemModal") duplicateItemModal: BsConfirmModalComponent;

  constructor(
    private costLibraryService: CostLibraryService,
    private costLibraryItemService: CostLibraryItemService,
    private costTypeService: CosttypeService,
    private wbsLoadSave: WbsLoadSaveService,
    private userAppSettingManager: UserAppSettingManager,
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
  ) {
    this.loadingInit = true;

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
  }

  wbsLoadSaveSetup() {    
    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(update => {
      if (update)
        this.wbsHierarchyChangeNotified(update.wbsHierarchy.id, ChangeType.Update);
    });

    this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(update => {
      if (update)
        this.wbsTypeChangeNotified(update.wbsType.id, ChangeType.Update);
    });

    this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(update => {
      if (update)
        this.wbsItemChangeNotified(update.wbsItem.wbsType.id, update.wbsItem.id, ChangeType.Update);
    });

    this.wbsLoadSave.wbsHierarchyDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe(deleteId => {
      if (deleteId)
        this.wbsHierarchyChangeNotified(deleteId, ChangeType.Delete);
    });

    this.wbsLoadSave.wbsItemDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe(deleted => {
      if (deleted)
        this.wbsItemChangeNotified(deleted.wbsTypeId, deleted.wbsItemId, ChangeType.Delete);
    });
  }

  wbsHierarchyChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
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

  wbsTypeChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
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

  wbsItemChangeNotified(wbsTypeId: string, wbsItemId: string, changeType: ChangeType) {
    this.wbsLoadSave.getWbsHierarchies().subscribe(wbsHierarchies => {
      this.wbsItemChangeNotifiedUpdateWbsItems(wbsTypeId, changeType, wbsHierarchies);
    });
  }


  wbsItemChangeNotifiedUpdateWbsItems(wbsTypeId: string, changeType: ChangeType, wbsHierarchies: WbsHierarchy[]): boolean {
    let refreshAttributes = false;
    let refreshOrganizeBy = false;
    this.attributes.forEach(attribute => {
      if (attribute.wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id == wbsTypeId))
         refreshAttributes = true;
    });

    const wbsHierarchy = this.wbsHierarchies.firstOrDefault(wh => wh.id == this.browseByWbsHierarchyId);
    if (wbsHierarchy && wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id == wbsTypeId)) {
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

  ngOnInit() {
    console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.ngOnInit');

    // Need to use the service directly to get all the wbs types.
    // The facade/persist doesn't seem to support getting multiple wbs type hierarchies separately.
    //this.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
    const allCostlibraries$ = this.costLibraryService.getCostLibrariesWithCostCenters();
    const allCostTypes$ = this.costTypeService.getAllCostTypes();

    this.loadingObservableData = true;
    this.initializeEmptyState();

    forkJoin({
      costLibraries: allCostlibraries$.pipe(
        tap(libs => console.log(`${new Date().toLocaleTimeString()}`, 'ngOnInit', 'Cost Libraries emitted:', libs))
      ),
      wbsHierarchies: this.wbsLoadSave.getWbsHierarchies().pipe(
        tap(hierarchies => console.log(`${new Date().toLocaleTimeString()}`, 'ngOnInit', 'WBS Hierarchies emitted:', hierarchies))
      ),
      costTypes: allCostTypes$.pipe(
        tap(types => console.log(`${new Date().toLocaleTimeString()}`, 'ngOnInit', 'Cost Types emitted:', types))
      ),
      userDataModelValue: this.userAppSettingManager.getSettings().pipe(
        tap(settings => console.log(`${new Date().toLocaleTimeString()}`, 'ngOnInit', 'User Settings emitted:', settings))
      ),
      })
      .pipe(take(1))
      .subscribe({
        next: ({costLibraries, wbsHierarchies, costTypes, userDataModelValue}) => {
          console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.ngOnInit.forkJoin.subscribe.next');

          this.initializeFromWbsHierarchies(wbsHierarchies);
          this.initializeFromDtos(costLibraries, costTypes, userDataModelValue);
        },
        error: (error) => {
          this.loadingObservableData = false;
        }
      });

    this.costTypeIconsInUse = this.getIconInUseForSelectedItems();

    this.loadingInit = false;
    this.initializeEmptyState();
  }

  // This sets up the warning messages to the user, when the Wbs List or Items/Assemblies
  // list is empty.  We want to give the user accurate guidance on what to do to get 
  // the data they want into their lists.
  //
  initializeEmptyState() {
    this.emptyStateDataForItemsAndAssemblies = new EmptyStateData();
    
    if (this.loading) {
      this.emptyStateDataForItemsAndAssemblies.title = this.translate("loadingProgressText");
      this.emptyStateDataForItemsAndAssemblies.icon = EmptyStateData.noIcon;
    } else if (this.displayedItemsOrAssemblies.length == 0) {
      const forItems = this.browsingForItems;
      let key = forItems ? "noItemsSelected" : "noAssembliesSelected";
      let keyGuide = forItems ? "noItemsSelectedGuide" : "noAssembliesSelectedGuide";
      let icon = "left-panel.svg";

      if (this.showingItemsAndAssembliesListSearchResults) {
        key = forItems ? "noItemsMatchSearch": "noAssembliesMatchSearch";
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
      this.emptyStateDataForItemsAndAssemblies.innerHtml = this.translateBrowserKey(keyGuide);
      this.emptyStateDataForItemsAndAssemblies.icon = icon;
    }

    this.emptyStateDataForWbsItems = this.wbsItemsBrowser.initializeEmptyState(this.loading);    
  }  

  getItemsOrAssembliesByWbsItem(itemsOrAssemblies: BrowserListItem[], wbsTypeCode: string, browserListWbsItem: BrowserListWbsItem) {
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

  public onWbsItemDoubleClicked(clickedBrowserListWbsItem: BrowserListWbsItem) {
    this.selectedWbsItemChanged(clickedBrowserListWbsItem);
  }

  public onWbsItemClicked(clickedBrowserListWbsItem: BrowserListWbsItem) {
    this.selectedWbsItemChanged(clickedBrowserListWbsItem);
  }

  public selectedWbsItemChanged(newlySelectedWbsItem: BrowserListWbsItem) {

    const wbsTypeCode = this.browsingByWbsHierarchy.wbsTypes.last().code;

    this.selectedBrowserListItems = [];
    this.showingItemsAndAssembliesListSearchResults = false;
    
    if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
      this.takeoffList = [];
    }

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
      this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  
  initializeFromWbsHierarchies(wbsHierarchies: WbsHierarchy[]) {
    const allWbsItems = [];
    this.wbsHierarchies = wbsHierarchies.filter(wh => (wh.wbsTypeClient === WbsTypeClients.system && wh.isOnline) || (wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === this.estimateId));
    this.wbsHierarchies.forEach(wh => wh.wbsTypes.forEach(wt => wt.wbsItems.forEach(wi => allWbsItems.push(wi))));
    this.allWbsItems = allWbsItems;
  }

  initializeFromDtos(costLibraries: CostLibrary[], allCostTypeDtos: CostTypeDto[], userDataModelValue: UserDataModelValue) {
    console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.initializeFromDtos');

    this.costLibraries = this.singleSelectFromItemsOnly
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

    this.selectedCostLibraryChanged();

    this.refreshAttributesList();

    // Apply selected
    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
    this.loadingObservableData = false;
    this.initializeEmptyState();
  }

  loadAppDataSettings(userDataModelValue: UserDataModelValue) {
    console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.loadAppDataSettings');

    const appData = userDataModelValue?.addItemsToEstimateBrowser ?? {} as UserAppSettingsAddItemsToEstimateBrowser;

    this.selectedCostCenterId = appData.selectedCostCenterId ?? "";
    this.selectedCostLibraryId = appData.selectedCostLibraryId ?? "";
    if (this.singleSelectFromItemsOnly) {
      this.browsingForAssemblies = false;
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

  writeAppDataSettings() {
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

  refreshAttributesList() {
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

  browseByWbsHierarchy(wbsHierarchy: WbsHierarchy) {

    this.browsingByWbsHierarchy = wbsHierarchy;

    if (wbsHierarchy && wbsHierarchy.wbsTypes.length) {
      this.leafWbsHierarchyId = wbsHierarchy.wbsTypes.last().id;
    }

    this.wbsItemsBrowser.browseByWbsHierarchy(wbsHierarchy);
    this.displayedWbsItems = this.wbsItemsBrowser.displayedWbsItems;
    this.flatWbsItems = this.wbsItemsBrowser.flatWbsItems;
    
    // this selected wbsItem might be (probably is) not defined since we are switching wbsHierarchies.  But we might
    // be switching to the wbsHierarchy that we do have we have valid this.selectedWbsItemId
    const selectedBrowserListWbsItem = this.flatWbsItems.firstOrDefault(wi => wi.id === this.selectedWbsItemId);
    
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
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      } else if (this.browsingForAssemblies) {
        this.displayedItemsOrAssemblies = this.costLibraryAssemblies;
        this.costTypeIconsInUse = [];
      }
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  languageChanged() {
    this.numberConfig.logic.localeChanged();
    this.searchResultsLabel = this.translateBrowserKey("searchResultsLabel");
    this.wbsNone = this.translateBrowserKey("noneWbsItem");
    this.wbsItemsBrowser.languageChanged();   
  }

  private translate(key: string, params?: HashMap<any>, lang?: string) {
    if (this.translation)
      return this.translation.translate(key, params, lang);

    return key;
  }

  private translateBrowserKey(key: string, params?: HashMap<any>, lang?: string) {
    return this.translate("itemsOrAssembliesBrowser." + key, params, lang);
  }

  ngOnDestroy() {
    console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.ngOnDestroy');

    this.unsubscribe.next();
    this.unsubscribe.complete();
    if (this.translationLanguageChanged)
      this.translationLanguageChanged.destroy();
  }

  // this apprears to be primarily for Unit Tests
  clear() {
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

  parentWbsItemSelection(parentId: string) {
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
  onCostLibraryListSelectionChanged(event: string): void {
    const newIds = CostLibraryAndCenterIds.fromString(event);
    const changed = !newIds.same(this.selectedCostLibraryId, this.selectedCostCenterId);

    this.selectedCostLibraryId = newIds.costLibraryId;
    this.selectedCostCenterId = newIds.costCenterId;

    if (changed) {
      // Because this is a user change through the UI, write out the changes to user's app setting
      this.writeAppDataSettings();

      this.selectedCostLibraryChanged();
    }
  }

  selectedCostLibraryChanged() {
    const costLibrary = this.costLibraries.find((cl) => cl.id === this.selectedCostLibraryId);
    let wbsHierarchy: WbsHierarchy;


    if (costLibrary) {
      // Different cost libraries have references different sets of wbses, and which ones are stored as the lowest 
      // level wbsTypeId or the wbsHierarchyId.  It would be better if we just used wbsHierarchyId.  But the name of 
      // the property "workBreakdownTypeIds" says its wbsType ids.  Maybe fix this?
      const wbsHierarchiesThisCostLibrary = this.wbsHierarchies.filter(wh => costLibrary.workBreakdownTypeIds.indexOf(wh.id) >= 0 || costLibrary.workBreakdownTypeIds.indexOf(wh.wbsTypes.last().id) >= 0);
      this.wbsHierarchiesAndNone = [...wbsHierarchiesThisCostLibrary, this.wbsItemsBrowser.createNoneWbsHierarchy()];
      if (this.browseByWbsHierarchyId) {
        wbsHierarchy = this.wbsHierarchiesAndNone.find(wh => wh.id === this.browseByWbsHierarchyId);
      }

      if ( ! wbsHierarchy) {
        wbsHierarchy = this.wbsHierarchiesAndNone[0]; // if user's pref setting is invalid, pick the first entry
      }
      
      this.organizeByWbsChanged(wbsHierarchy.id, true);

      this.costLibraryItems = [];
      this.costLibraryAssemblies = [];
      this.loadedItems = false;
      this.loadedAssemblies = false;

      if (this.browsingForItems)
        this.loadCostLibraryItemsFromService(() => this.applyChangeCostLibrary());
      else
        this.loadCostLibraryAssembliesFromService(() => this.applyChangeCostLibrary());
    }
  }

  private applyChangeCostLibrary() {
    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();

    if (this.searchText)
      this.onSearchItemsOrAssemblies();
    else {
      if (this.selectedWbsItem) {
        this.selectedWbsItemChanged(this.selectedWbsItem);
      }

      if (this.flatWbsItems.length === 0) {
        this.displayedItemsOrAssemblies = [];
        this.filterCostLibraryItemsOrAssemblies();
      }
    }
  }

  loadCostLibraryAssembliesFromService(afterLoad?: () => void) {
    this.loadingAssemblies = true;
    this.initializeEmptyState();
    this.costLibraryService
      .getCostLibraryAssemblies(this.selectedCostLibraryId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(
        (allCostLibraryAssemblies) => {
          this.loadCostLibraryAssemblies(allCostLibraryAssemblies);
          this.loadedAssemblies = true;
          if (afterLoad)
            afterLoad();
        },
        (error) => {
          this.loadCostLibraryAssembliesFromServiceFailed(error);
        }
      );
  }

  loadCostLibraryAssembliesFromServiceFailed(error) {
    this.loadingAssemblies = false;
    this.initializeEmptyState();

    // handle errors - show snackbar
    if (error) {
      this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
    }
  }

  loadCostLibraryAssemblies(allCostLibraryAssemblies: AssemblyDto[]) {
    if (!allCostLibraryAssemblies?.length) {
      this.loadingAssemblies = false;
    } else {
      if (allCostLibraryAssemblies?.length > 0) {
        allCostLibraryAssemblies.forEach((assemblyDto) => {
          Object.setPrototypeOf(assemblyDto, AssemblyDto.prototype);

          this.costLibraryAssemblies.push(
            BrowserListItem.createFromAssemblyDto(assemblyDto, this.selectedCostCenterId)
          );
        });
      }

      // don't allow deleted library assemblies
      this.allCostLibraryAssemblies = allCostLibraryAssemblies.filter((assembly) => !assembly.isDeleted);
      // allow deleted library assemblies
      this.allCostLibraryAssembliesWithDeleted = allCostLibraryAssemblies;

      this.loadingAssemblies = false;

      if (this.wbsHierarchiesAndNone.length === 0) {
        this.displayedItemsOrAssemblies = this.costLibraryAssemblies;
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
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

  loadCostLibraryItemsFromService(afterLoad?: () => void) {
    this.loadingItems = true;
    this.initializeEmptyState();
    this.costLibraryItemService.getItemsByLibraryId(this.selectedCostLibraryId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(
        (allCostLibraryItems) => {
          this.loadCostLibraryItems(allCostLibraryItems);
          this.loadedItems = true;
          if (afterLoad)
            afterLoad();
        },
        (error) => {
          this.loadCostLibraryItemsFromServiceFailed(error);
        }
      );
  }

  loadCostLibraryItemsFromServiceFailed(error) {
    this.loadingItems = false;
    this.initializeEmptyState();

    // handle errors - show snackbar
    if (error) {
      this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
    }
  }

  loadCostLibraryItems(allCostLibraryItems: ItemDto[]) {
    if (allCostLibraryItems && allCostLibraryItems.length > 0) {
      allCostLibraryItems.forEach((item) => {
        Object.setPrototypeOf(item, ItemDto.prototype);
        // get rid of any "empty" costs
        const costs = item.costs;
        item.costs = {};
        Object.keys(costs).forEach((costTypeCode) => {
            if (costs[costTypeCode].costTypeId)
              item.costs[costTypeCode] = costs[costTypeCode];
        });
      });

      // don't allow deleted library items
      this.allCostLibraryItems = allCostLibraryItems.filter((item) => !item.isDeleted);
      // allow deleted library items
      this.allCostLibraryItemsWithDeleted = allCostLibraryItems;
      if (this.allCostLibraryItems?.length > 0) {
        this.allCostLibraryItems.forEach((itemDto, idx, items) => {
          this.costLibraryItems.push(BrowserListItem.createFromItemDto(itemDto, this.selectedCostCenterId));
          if (idx === items.length - 1) {
            this.loadingItems = false;
          }
        });
      } else {
        this.loadingItems = false;
      }

      if (this.browsingForItems) {
        if (this.wbsHierarchiesAndNone.length === 0) {
          this.displayedItemsOrAssemblies = this.costLibraryItems;
          //this.getCostTypeInUseForSelectedWBS();
          this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
        } else {
          if (this.browseByWbsHierarchyId === this.noneWbsHierarchyId) {
            this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
          }
        }
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      }
    } else {
      this.loadingItems = false;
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

  organizeByWbsChanged(wbsHierarchyId: string, refresh: boolean = false) {
    //clear the search dropdown while changing the CL/WBS from the CL/WBS dropdown
    this.searchTextClear();
    if (this.browseByWbsHierarchyId === wbsHierarchyId && !refresh) {
      return;
    }

    const wbsHierarchy = this.wbsHierarchies.firstOrDefault((wh) => wh.id === wbsHierarchyId);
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
          if ( ! wt.wbsItems)
            wt.wbsItems = this.allWbsItems.filter(wi => wi.wbsType.id == wt.id);
        });
        this.browseByWbsHierarchy(wbsHierarchy);
      }
    } else {
      this.filterCostLibraryItemsOrAssemblies();
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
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

  updateSelectedAttributes() {
    /* This only includes. We must both include or exclude this.attributes based on contents of this.attributeWbsTypeIds
    if (this.attributeWbsTypeIds && this.attributeWbsTypeIds.length) {
      this.attributeWbsTypeIds.forEach(tid => {
        let attr = this.attributes.firstOrDefault(at => at.wbsType && at.wbsType.id === tid);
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

  updateSelectedAttributesCount() {
    let c = 0;

    if (!this.attributes) return;

    this.attributes.forEach((choice) => {
      if (choice.included) {
        ++c;
      }
    });

    this.attributesCount = c;
  }

  updateAttributeWbsTypeIds() {
    let index = 0;

    if (!this.attributes) return;

    this.attributes.forEach((choice) => {
      if (choice.included) {
        this.attributeWbsTypeIds[index] = choice.wbsHierarchy.id;
        ++index;
      }
    });

    this.attributeWbsTypeIds.splice(index);
  }

  handleClickAttribute(index: number) {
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

  handleAttributeKeydown(event: KeyboardEvent, elementOrId: HTMLElement | string) {
    const element = typeof elementOrId === 'string' ? document.getElementById(elementOrId) : elementOrId;
    if (element) {
      event.preventDefault();
      event.stopPropagation();
      event.cancelBubble = true;
      element.focus();
    }
  }

  onKeyDownAttribute(event: KeyboardEvent, index: number) {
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

  onAddAttributes() {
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

  onKeyAddAttributes(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (event.preventDefault) event.preventDefault();
      if (event.stopPropagation) event.stopPropagation();
      this.onAddAttributes();
    }
  }

  onBlurAttributeChoice() {
    setTimeout(() => {
      const focusedElement = document.activeElement;
      if (focusedElement && !focusedElement.id.startsWith('attribute-choice')) {
        this.showAttributeChoices = false;
      }
    }, 20);
  }

  lookupItemByIdAndClone(id: string, itemGotDeleted: boolean): ItemDto {
    let costLibraryItem: ItemDto;

    if (itemGotDeleted) {
      costLibraryItem = this.allCostLibraryItemsWithDeleted.firstOrDefault((i) => i.id === id);
      if (costLibraryItem)
        costLibraryItem = cloneDeep(costLibraryItem);

      return costLibraryItem;
    }

    costLibraryItem = this.allCostLibraryItems.firstOrDefault((i) => i.id === id);
    if (costLibraryItem)
      costLibraryItem = cloneDeep(costLibraryItem);

    return costLibraryItem;
  }

  addItemToTakeoffList(items: BrowserListItem[]) {
    const costLibraryId = this.selectedCostLibraryId;

    items = items.filter((item) => !item.isWbsItemHeader);

    if (items.length) {
      if (items.any((item) => item.isAssembly) && !this.loadedItems) {
        this.loadCostLibraryItemsFromService(() => this.resolveAndLookupItems(items, costLibraryId));
      } else {
        this.resolveAndLookupItems(items, costLibraryId);
      }
    }
  }

  resolveAndLookupItems(items: BrowserListItem[], costLibraryId: string) {
    this.takeoffList.push(
      ...items.map((item) => {
        const result: AddEstimateTakeoffItem = AddEstimateTakeoffItem.createFromBrowserListItem(
          item,
          costLibraryId,
          (id: string, itemGotDeleted: boolean) => this.lookupItemByIdAndClone(id, itemGotDeleted)
        );

        result.code = item.code;
        result.descriptionLogic.setInitialValue(result.description);
        return result;
      })
    );

    setTimeout(() => {
      if (this.divTakeoffList && this.divTakeoffList.nativeElement) {
        const element = this.divTakeoffList.nativeElement as HTMLElement;
        if (element) {
          element.scrollTop = element.scrollHeight;
        }
      }
    }, 0);
  }

  onKeypressPreventDefault(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onKeyupSelectedBrowserListItems(event: KeyboardEvent, item: BrowserListItem, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (this.selectedBrowserListItems === undefined || this.selectedBrowserListItems.length === 0)
        this.onRowSelection(event, item);

      if (item.isWbsItemHeader) {
        this.onSearchResultsHeaderInvoked(item);
      } else {
        this.addItemToTakeoffList(this.selectedBrowserListItems);
      }
    }

    if (event.key === KeyboardEventKey.ArrowUp || (event.shiftKey && event.key === KeyboardEventKey.Tab)) {
      if (index > 0) {
        event.preventDefault();
        const selectedCostLibraryItem = this.displayedItemsOrAssemblies[index - 1];
        if ((event.shiftKey && event.key !== KeyboardEventKey.Tab) || event.ctrlKey) {
          this.onRowSelection(event, this.displayedItemsOrAssemblies[index - 1]);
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

    if (event.key === KeyboardEventKey.ArrowDown || (event.key === KeyboardEventKey.Tab && !event.shiftKey)) {
      if (index < this.displayedItemsOrAssemblies.length - 1) {
        event.preventDefault();
        if (this.displayedItemsOrAssemblies && index < this.displayedItemsOrAssemblies.length) {
          const selectedCostLibraryItem = this.displayedItemsOrAssemblies[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onRowSelection(event, this.displayedItemsOrAssemblies[index + 1]);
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

  onKeyupSelectedTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeoffItem, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (this.selectedTakeoffItems === undefined || this.selectedTakeoffItems.length === 0)
        this.onTakeoffRowSelection(item, event);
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
  onDragBrowserListItem(event: DragEvent, item: BrowserListItem) {
    //event.dataTransfer.addElement(item.length);
    event.dataTransfer.dropEffect = 'copy';
    if (this.selectedBrowserListItems.indexOf(item) === -1) {
      this.selectedBrowserListItems = [];
      this.selectedBrowserListItems.push(item);
    }
  }

  dropBrowserListItem(event: DragEvent) {
    event.preventDefault();
    if (this.selectedBrowserListItems && this.selectedBrowserListItems.length > 0) {
      this.addItemToTakeoffList(this.selectedBrowserListItems);
      this.selectedBrowserListItems = [];
    }
  }

  allowDropBrowserListItem(ev) {
    ev.preventDefault();
  }

  clearTakeoffSelection() {
    this.selectedTakeoffItems = [];
    this.takeoffList?.forEach((item) => {
      item.isRowSelected = false;
    });
  }

  //-----------for Multiselect------------
  onRowSelection(event: KeyboardEvent, item: BrowserListItem) {
    this.clearTakeoffSelection();
    if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
      this.selectedBrowserListItems = [];
      this.takeoffList = [];
      this.selectedBrowserListItems = [item];
      this.previouslySelectedBrowserListItem = item;
      this.addItemToTakeoffList(this.selectedBrowserListItems);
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

  onTakeoffRowSelection(item: AddEstimateTakeoffItem, event) {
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

  browserListItemDoubleClick(item: BrowserListItem) {
    if (item.isWbsItemHeader) {
      this.onSearchResultsHeaderInvoked(item);
    } else {
      this.addItemToTakeoffList([item]);
      if (this.singleSelectFromItemsOnly)
        this.onConfirmDialog();
    }
  }

  getRemovedTakeoffItem(item: AddEstimateTakeoffItem) {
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

  deleteAttribute(wbsTypeId: string) {
    this.attributeWbsTypeIds.remove(wbsTypeId);
    const attibute = this.attributes.firstOrDefault((wa) => wa.wbsHierarchy.matchesAnyId(wbsTypeId));
    if (attibute)
      this.attributes.remove(attibute);

    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
  }

  onRemoveAttribute(wbsTypeId: string) {
    this.attributeWbsTypeIds.remove(wbsTypeId);

    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
  }

  onExpandAttribute(wbsTypeId: string) {
    this.selectedTakeoffItems = [...this.selectedTakeoffItems];
    //do something if you want
    this.attributes.forEach((attribute) => {
      if (attribute.wbsHierarchy.id !== wbsTypeId) {
        attribute.expanded = false;
      }
    });
  }

  onCollapseAttribute() {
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

  onConfirmDialog() {
    if (this.takeoffList && this.takeoffList.length > 0) {
      // MEPTW-2050 bug fix. On adding items for the second time, attribute selection is not getting updated
      this.selectedTakeoffItemIndex = -1;
      // Save WBS type ids of selected choices in attributeWbsTypeIds
      const selected = this.attributes.filter((a) => a.included);
      if (selected.length) {
        this.attributeWbsTypeIds = [];
        selected.forEach((s) => this.attributeWbsTypeIds.push(s.wbsHierarchy.id));
      }

      this.takeoffList.forEach((item) => {
        if (item.costItemsByCode) {
          const costObj = {};
          for (const key in item.costItemsByCode) {
            if (item.costItemsByCode[key].costCenterId && item.costCenterId) {
              const cost = item.costItemsByCode[key];
              if (cost.costCenterId === item.costCenterId) {
                const ctCode = CostCenter.removeCostCenterFromCostKey(key);
                costObj[ctCode] = cost;
              }
            } else {
              costObj[key] = item.costItemsByCode[key];
            }
          }
          item.costItemsByCode = costObj;
        }

      });

      // To be updated in estimate's info
      this.okClicked.emit({ takeoffItems: this.takeoffList, attributeWbsTypeIds: this.attributeWbsTypeIds, wbsItemId: ""});
      this.takeoffList = [];
      this.previouslySelectedTakeoffItems = undefined;
      if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
        this.selectedBrowserListItems = [];
        this.previouslySelectedBrowserListItem = undefined;
      }
    }
  }

  onCancelDialog() {
    this.cancelClicked.emit({ attributeWbsTypeIds: this.attributeWbsTypeIds});
    //this.searchTextClear();
  }

  get addButtonDisabled() {
    if (this.takeoffList && this.takeoffList.length > 0) {
      return this.takeoffList.any((t) => t.descriptionLogic.hasError);
    }
    return true;
  }

  clearSelection(data?: string) {
    if (!this.singleSelectFromItemsOnly) {
      if (data !== 'removeTakeoffPaneSelection') {
        this.selectedTakeoffItems = [];
      }
      this.selectedBrowserListItems = [];
      this.previouslySelectedBrowserListItem = undefined;
      //this.removeFocusOfTakeoff();

      const dropDown = document.getElementById('searchComboBox');
      if (dropDown?.classList.contains('show')) 
        dropDown.classList.remove('show');
    }
    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = undefined;
      this.selectedBrowserListItems = undefined;
    }
  }

  // this will take the settings (ids) and apply them to
  // what is actually availble in the cost libraries.  So if the ids ar in some way not valid,
  // reasonable fallback will be selected
  applyUserAppData() {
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

  getDuplicatedTakeoffItem(item: AddEstimateTakeoffItem) {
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

  duplicateItemOk() {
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

  duplicateItemCancel() {
    this.duplicateItem = undefined;
  }
  
  formatWbsListLabels() {
    if (this.browseByWbsHierarchyId == this.noneWbsHierarchyId) {
      this.wbsListLabel = this.wbsNone;
    } else {
      const wbsHierarchy = this.wbsHierarchies.firstOrDefault((wh) => wh.id === this.browseByWbsHierarchyId);
      this.wbsListLabel = wbsHierarchy ? wbsHierarchy.name : "";
    }

    if (this.showingWbsListSearchResults) 
      this.wbsListResultsLabel = this.searchResultsLabel;
    else 
      this.wbsListResultsLabel = "";
  }

  formatItemOrAssemblyListLabels() {
    let keyCount = this.browsingForItems ? "itemCountOfLabel" : "assemblyCountOfLabel";
    let ofLength = this.browsingForItems ? this.costLibraryItems.length : this.allAssemblies.length;
    
    if (this.displayedItemsOrAssemblies.length === 0 && ofLength === 0) {
      keyCount = this.browsingForItems ? "itemCountLabel" : "assemblyCountLabel";
    } else if (this.displayedItemsOrAssemblies.length === ofLength) {
      keyCount = this.browsingForItems ? "itemCountAllOfLabel" : "assemblyCountAllOfLabel";
    } 

    this.itemOrAssemblyListLabel = this.translateBrowserKey(keyCount, { count: this.displayedItemsOrAssemblies.length, ofCount: ofLength });

    this.itemsAndAssembliesListResultsLabel = "";
    if (this.showingItemsAndAssembliesListSearchResults)
      this.itemsAndAssembliesListResultsLabel = this.searchResultsLabel;
    else if (this.selectedWbsItem)
      this.itemsAndAssembliesListResultsLabel = this.selectedWbsItem.title;
  }

  onSearchResultsHeaderInvoked(item: BrowserListItem) {
    if (item.isWbsItemHeader) {
      let browserListWbsItem = this.flatWbsItems.firstOrDefault(w => w.id === item.id);
      if (browserListWbsItem && this.browseByWbsHierarchyId) {
        this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
        // the list might have been rebuilt by organizeByWbsChanged, find again
        browserListWbsItem = this.flatWbsItems.firstOrDefault(w => w.id === item.id);
        if (browserListWbsItem)
          this.selectedWbsItemChanged(browserListWbsItem);
      }
    }
  }

  get searchText(): string {
    return this.searchState.searchInputText;
  }

  set searchText(value: string) {
    this.searchState.searchInputText = value;
  }

  onSearchGo() {
    if (this.searchText.trim()) {
      this.searchState.addToRecentText(this.searchText);
      this.onSearchWbsItems();
      this.onSearchItemsOrAssemblies();
      this.initializeEmptyState();
    }
  }

  onSearchWbsItems() {

    this.displayedWbsItems = this.wbsItemsBrowser.setSearchState(this.searchState);
    this.showingWbsListSearchResults = true;
    this.wbsListResultsLabel = this.searchResultsLabel;
  }

  onSearchItemsOrAssemblies() {
    let searchText = this.searchText;

    if ( ! this.searchState.matchCase)
      searchText = FieldUtils.toLocaleLowerCase(searchText);    

    this.searchItemsOrAssemblies(searchText, this.searchState.matchCase, this.searchState.matchWholeWord);
    this.showingItemsAndAssembliesListSearchResults = true;
    this.itemsAndAssembliesListResultsLabel = this.searchResultsLabel;
  }

  compareBrowserListItems(elem1: BrowserListItem, elem2: BrowserListItem, wbsTypeCode: string): number {
    const wbsItemId1 = elem1.workBreakDownIds[wbsTypeCode];
    const wbsItemId2 = elem2.workBreakDownIds[wbsTypeCode];

    if (wbsItemId1 === wbsItemId2)
      return 0;

    const wbsItem1 = this.flatWbsItems.firstOrDefault(wi => wi.id === wbsItemId1);
    const wbsItem2 = this.flatWbsItems.firstOrDefault(wi => wi.id === wbsItemId2);

    if ( ! wbsItem1 && ! wbsItem2)
      return 0;

    if ( ! wbsItem1 && wbsItem2)
      return -1;

    if (wbsItem1 && ! wbsItem2)
      return 1;

    let cmp = FieldUtils.compareCodeAndName(wbsItem1, wbsItem2);
    if (cmp === 0)
      cmp = FieldUtils.compareStrings(elem1.code, elem2.code);

    return cmp;
  }

  searchItemsOrAssemblies(searchText: string, matchCase: boolean, matchWholeWord: boolean) {
    if (searchText) {
      const itemsOrAssemblies = this.browsingForItems ? this.costLibraryItems : this.costLibraryAssemblies;
      let matchedItems: BrowserListItem[] = [];
      itemsOrAssemblies.forEach((item) => {
        if (
          FieldUtils.findTextIn(item.description, searchText, matchCase, matchWholeWord) ||
          FieldUtils.findTextIn(item.partNumber, searchText, matchCase, matchWholeWord) ||
          FieldUtils.findTextIn(item.code, searchText, matchCase, matchWholeWord)
        )
          matchedItems.push(item);
      });

      const wbsTypeCode = this.browsingByWbsHierarchy.wbsTypes.last().code;
      matchedItems.sort((elem1: BrowserListItem, elem2: BrowserListItem) =>
        this.compareBrowserListItems(elem1, elem2, wbsTypeCode)
      );

      if (this.isBrowseByWbsNone)
        this.displayedItemsOrAssemblies = matchedItems;
      else
        this.displayedItemsOrAssemblies = this.insertWbsHeaderListItems(matchedItems, this.flatWbsItems, this.browsingByWbsHierarchy.wbsTypes.last());

      this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
    }

    this.initializeEmptyState();
    this.formatItemOrAssemblyListLabels();
  }

  insertWbsHeaderListItems(
    sortedItems: BrowserListItem[],
    browserWbsListItems: BrowserListWbsItem[],
    wbsType: WbsType
  ): BrowserListItem[] {
    let results: BrowserListItem[] = [];
    if (sortedItems.length) {
      let insertHeader: BrowserListItem;
      const wbsTypeCode = wbsType.code;
      const id = sortedItems[0].workBreakDownIds[wbsTypeCode];
      const browserWbsListItem = browserWbsListItems.firstOrDefault(wi => wi.id === id);
      const wbsItemDto = browserWbsListItem?.wbsItemDto ? browserWbsListItem.wbsItemDto : this.wbsItemsBrowser.createNoneWbsItem(wbsType).wbsItemDto;
      insertHeader = BrowserListItem.createFromWbsItemDto(wbsItemDto);
      results.push(insertHeader);

      let ix = 0;
      let lastItem: BrowserListItem;
      while (ix < sortedItems.length) {
        const item = sortedItems[ix];

        if (item && lastItem && item.workBreakDownIds[wbsTypeCode] != lastItem.workBreakDownIds[wbsTypeCode]) {
          const wbsItem = browserWbsListItems.firstOrDefault((wi) => wi.id === item.workBreakDownIds[wbsTypeCode]);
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

  get searchButtonDisabled(): boolean {
    return !this.searchText?.trim();
  }

  get searchClearButtonDisabled(): boolean {
    return !(this.showingItemsAndAssembliesListSearchResults || this.showingWbsListSearchResults);
  }

  deselectSelectedItem() {
    this.selectedBrowserListItems = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = [];
    }
  }

  deselectSelectedSearchItem() {
    //this.isSearchFieldOnFocus = true;
    this.selectedBrowserListItems = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = [];
    }
  }

  onSearchClear() {
    this.searchTextClear();

    if (this.browseByWbsHierarchyId)
        this.organizeByWbsChanged(this.browseByWbsHierarchyId, true);
  }

  searchTextClear() {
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

  get browsingForItems() {
    return this.browsingForItemsOrAssemblies == AddEstimateBrowseType.Item;
  }
  get browsingForAssemblies() {
    return this.browsingForItemsOrAssemblies == AddEstimateBrowseType.Assembly;
  }
  set browsingForItems(value: boolean) {
    console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.browsingForItems.setter');
    this.browsingForItemsOrAssemblies = value ? AddEstimateBrowseType.Item : AddEstimateBrowseType.Assembly;
  }
  set browsingForAssemblies(value: boolean) {
    console.log(`${new Date().toLocaleTimeString()}`, 'AddEstimateItemComponent.browsingForAssemblies.setter');
    this.browsingForItemsOrAssemblies = value ? AddEstimateBrowseType.Assembly : AddEstimateBrowseType.Item;
  }

  onBrowseForItems() {
    this.onBrowseForItemsOrAssembliesChanged(AddEstimateBrowseType.Item);
  }

  onBrowseForAssemblies() {
    this.onBrowseForItemsOrAssembliesChanged(AddEstimateBrowseType.Assembly);
  }

  onBrowseForItemsOrAssembliesChanged(type: AddEstimateBrowseType) {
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

    if (this.searchText)
      this.onSearchItemsOrAssemblies();
    else {
      if (this.selectedWbsItem) {
        this.selectedWbsItemChanged(this.selectedWbsItem);
      }

      if (this.flatWbsItems.length <= 0) {
        this.displayedItemsOrAssemblies = [];
        this.filterCostLibraryItemsOrAssemblies();
      }
    }
  }

  filterCostLibraryItemsOrAssemblies() {
    if (this.browseByWbsHierarchyId === this.noneWbsHierarchyId) {
      if (this.browsingForItems && this.costLibraryItems) {
        this.displayedItemsOrAssemblies = this.costLibraryItems;
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      } else if (this.browsingForAssemblies && this.allAssemblies) {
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
      this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
    }
  }

  /*
  getCostTypeInUseForSelectedWBS() {
    this.costTypesInUse = [];
    this.selectedCostLibraryItemsOrAssemblies.forEach(item => {
      Object.keys(item.costs).forEach(key => {
        if (this.costTypesInUse.findIndex(x => key.indexOf(x.name) >-1 ) === -1 && item.costs[key].costTypeId) {
          this.costTypesInUse.push(this.costTypeTemplate.firstOrDefault(item => key.indexOf(item.name) > -1));
        }
      });
    });
    this.costTypesInUse.sort((a, b) => {
      return FieldUtils.compareValues(a.order, b.order);
    });
  }
*/
  initializeCostTypeCodeToIcons(costTypes: CostTypeDto[]) {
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

  getIconInUseForSelectedItems(): string[] {
    const costCodes: string[] = [];

    this.displayedItemsOrAssemblies.forEach((item) => {
      if (item.costItemsByCode !== undefined && item.costItemsByCode !== null && !item.isWbsItemHeader) {
        Object.keys(item.costItemsByCode).forEach((costCode) => {
          const parts = CostType.decomposeCostKey(costCode);

          if (costCodes.indexOf(parts[0]) < 0)
            costCodes.push(parts[0]);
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
        if (iconsUsed.indexOf(ct.iconName) < 0)
            iconsUsed.push(ct.iconName);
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
      if (this.itemCodeStyleWidth > 109) this.itemCodeStyleWidth = 109;
    }
    return iconsUsed;
  }

  get isBrowseByWbsNone(): boolean {
    return this.browseByWbsHierarchyId === this.noneWbsHierarchyId;
  }
  
  narrowWbsPanel = false;
  
  toggleNarrowWbsPanel() {
    this.narrowWbsPanel = ! this.narrowWbsPanel;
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
    if (costLibraryId !== this.costLibraryId)
      return false;

    if (!costCenterId)
      costCenterId = "";

    return costCenterId === this.costCenterId;
  }
}