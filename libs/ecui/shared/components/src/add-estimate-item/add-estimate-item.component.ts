import { Component, OnInit, EventEmitter, Input, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { HashMap, TranslocoService } from '@ngneat/transloco';
import { Subject, combineLatest, Observable, Subscription } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import * as cloneDeep from 'lodash/cloneDeep';
import {
  CostLibrariesFacade,
  AssembliesFacade,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  ItemDto,
  CostLibraryService,
  CostLibraryDto,
  CostCenterDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsTypeClients, WbsTypeDto, WbsDto, WbsType, WbsHierarchy, Wbs } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsAttribute } from './attributes/models/wbs-attribute';
//TODO: import should be start with '@hcworkspace/ecui/'
import { WbsTypeService } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbstype.service';
import { WbsService } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbs.service';
import { BrowserListItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  AddEstimateTakeoffItem,
  BrowserListWbsItem,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { ChangeType, FieldPath, FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import {
  TextInputLogic,
  TextInputLogicMode,
} from '../../../../ui-common/src/lib/components/textinput/logic/text-input-logic';
import { BsHierarchicalComboBoxComponent } from '../../../../ui-common/src/lib/components/bs-combobox/bs-hierarchical-combobox/bs-hierarchical-combobox.component';
import {
  ConfirmModalData,
  NumberConfig,
  BsConfirmModalComponent,
} from '../../../../ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { HierarchicalItem } from '../../../../ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { FileHelper } from 'libs/ecui/utils-common/src/lib/components/file-helper/file-helper';
import { KeyboardEventKey } from '../../../../ui-common/src/lib/components/common/keyboard';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeDto, CosttypeService, CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { Router } from '@angular/router';
import { CostLibrary } from "libs/ecui/shared/cost-library/data-access/src/lib/+state/costlibraries/costlibraries.reducer";
import { UserAppSettingManager } from "../user-appsettings/user-appsettings-manager";
import { UserDataModelValue } from "../models/user-app-data-model";
import { WbsHierarchyNotifier, WbsTypeNotifier, WbsItemNotifier } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";

@Component({
  selector: 'twineworkspace-add-estimate-item',
  templateUrl: './add-estimate-item.component.html',
  styleUrls: ['./add-estimate-item.component.scss'],
})
export class AddEstimateItemComponent implements OnInit, OnDestroy {
  //Title - Mostly used for checking dynamic height
  // @ViewChild('addEstimateItemTitle', { static: false }) addEstimateItemTitle: ElementRef;
  // @ViewChild('dropDownFilter', { static: false }) dropDownFilter: ElementRef;
  // @ViewChild('TakeoffTitle', { static: false }) TakeoffTitle: ElementRef;
  // @ViewChild('attributesTitle', { static: false }) attributesTitle: ElementRef;
  // @ViewChild('btnAddCancel', { static: false }) btnAddCancel: ElementRef;
  @ViewChild('divTakeoffList') divTakeoffList: ElementRef;
  @ViewChild('searchBox') searchBox: BsHierarchicalComboBoxComponent;
  @ViewChild('search') searchPanel: ElementRef;
  @Input() set attributeWbsTypeIds(value: string[]) {
    this._attributeWbsTypeIds = value;
    this.updateSelectedAttributes();
  }
  get attributeWbsTypeIds() {
    return this._attributeWbsTypeIds;
  }
  private _attributeWbsTypeIds: string[] = [];

  @Input() estimateId: string;
  @Input() projectId: string;
  @Input() singleSelectFromItemsOnly = false;
  @Input() libraryId: string;
  @Input() hideTakeoffSection = false;
  @Output() cancelClicked = new EventEmitter<[AddEstimateTakeoffItem[], string[]]>();
  @Output() okClicked = new EventEmitter<[AddEstimateTakeoffItem[], string[]]>();
  @Output() selectedTakeoffItemEvent = new EventEmitter<AddEstimateTakeoffItem>();

  wbsHierarchies: WbsHierarchy[] = [];
  wbsHierarchiesAndNone: WbsHierarchy[] = [];
  costLibraryItems: BrowserListItem[] = [];
  allCostLibraryItems: ItemDto[] = [];
  allCostLibraryItemsWithDeleted: ItemDto[] = [];
  costLibraries: CostLibraryDto[] = [];
  wbsTypeLevels: WbsType[];
  //allTopWbsTypes: WbsTypeDto[];
  //allWbsTypes: WbsTypeDto[];
  allWbsDtos: WbsDto[];
  allCostTypeDtos: CostTypeDto[];
  showAttributeChoices = false;
  attributes: WbsAttribute[] = [];
  //wbsHierarchyDtos: WbsTypeDto[];
  //addEstimateItemUserAppData: AddEstimateItemUserAppData = new AddEstimateItemUserAppData();

  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsHierarchyId: string;
  get selectedCostLibraryIdWithCostCenter(): string { return this.selectedCostCenterId ? (this.selectedCostLibraryId + "@" + this.selectedCostCenterId) : this.selectedCostLibraryId; }
  set selectedCostLibraryIdWithCostCenter(value: string) { this.selectedCostLibraryId = value.split("@")[0]; this.selectedCostCenterId = value.split("@")[1]; }

  //userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  selectedCostLibraryItemsOrAssemblies: BrowserListItem[] = [];
  flatWbses: BrowserListWbsItem[] = [];
  wbses: BrowserListWbsItem[] = [];
  leafWbsHierarchyId: string;
  selectedBrowserListWbsItem: BrowserListWbsItem;
  selectedParentBrowserListWbsItems: BrowserListWbsItem[] = [];
  private unsubscribe = new Subject<void>();
  private subjectCount = new Subject<Number>();
  private count = 0;
  public attributesCount = 0;
  itemsOrAssemblyLoaded = false;
  loading = false;
  takeoffList: AddEstimateTakeoffItem[] = [];
  maxCharItemsOrAssemblies: string = '';
  itemCodeStyleWidth: number;
  //allWbsTypes$: Observable<WbsTypeDto[]>;
  //allWbsDtos$: Observable<WbsDto[]>;
  selectedTakeoffItemIndex = -1;
  index = -1;
  readonly numberConfig = new NumberConfig();
  private duplicateItem: AddEstimateTakeoffItem;
  private wbsHierarchyChangedSubscription: Subscription;
  private wbsTypeChangedSubscription: Subscription;
  private wbsItemChangedSubscription: Subscription;
  
  //---------for Drag and Drop---------
  //draggedData: BrowserListItem;

  //-----------for Multiselect-----------
  isSearchFieldOnFocus: boolean = false;
  selectedBrowserListItems: BrowserListItem[] = [];
  selectedTakeoffItems: AddEstimateTakeoffItem[] = [];
  previouslySelectedBrowserListItem: BrowserListItem;
  previouslySelectedTakeoffItems: AddEstimateTakeoffItem;
  costCenter: CostCenterDto;
  searchSource: { id: string; name: string; childList: { id: string; name: string; iconName: string }[] }[] = [];
  showNoDataFound = false;
  searchedInputText: string;
  wbsHeadingCode: string;
  dropdownIndex = -1;
  browsingForItemsOrAssemblies: string;
  allAssemblies: AssemblyDto[];
  accept = FileHelper.acceptImageExts;
  //costTypeTemplate: CostTypeDto[];
  costTypeIconsInUse: string[] = [];
  costTypeCodeToIcons: { [costTypeCode: string]: string } = {};
  noneWbsId: string;

  private translationLanguageChanged: TranslationLanguageChanged;
  @ViewChild('duplicateItemModal') duplicateItemModal: BsConfirmModalComponent;

  constructor(
    //private systemWbsesFacade: SystemwbsesFacade,
    private costLibraryFacade: CostLibrariesFacade,
    private costLibraryService: CostLibraryService,
    private costTypeService: CosttypeService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService,
    private wbsHierarchyNotifier: WbsHierarchyNotifier,
    private wbsTypeNotifier: WbsTypeNotifier,
    private wbsItemNotifier: WbsItemNotifier,
    private userAppSettingManager: UserAppSettingManager,
    private translation: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private readonly _snackbarService: SnackbarService,
    private router: Router,
  ) {
    this.numberConfig.minimumValue = 1;
    this.numberConfig.maximumValue = 10;
    this.numberConfig.incrementalMaxValue = this.numberConfig.maximumValue + 1;
    this.numberConfig.logic = new TextInputLogic(TextInputLogicMode.Integer);
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);
    this.numberConfig.logic.numberMinimumValue = this.numberConfig.minimumValue;
    this.numberConfig.logic.numberMaximumValue = this.numberConfig.maximumValue;

    if (translation)
        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    if (this.wbsHierarchyNotifier)
      this.wbsHierarchyChangedSubscription = this.wbsHierarchyNotifier.itemsUpdated.subscribe(data => { this.wbsHierarchyChangeNotified(data.wbsHierarchyId, data.changeType)});

    if (this.wbsTypeNotifier)
      this.wbsTypeChangedSubscription = this.wbsTypeNotifier.itemsUpdated.subscribe(data => { this.wbsTypeChangeNotified(data.wbsTypeId, data.changeType)});

    if (this.wbsItemNotifier)
      this.wbsItemChangedSubscription = this.wbsItemNotifier.itemsUpdated.subscribe(data => { this.wbsItemChangeNotified(data.wbsTypeId, data.changeType)});

  }

  wbsHierarchyChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
    // we assume that this will be an estimate-level wbs
    if (changeType == ChangeType.Delete) {
        this.deleteAttribute(wbsHierarchyId);
    } else if (changeType == ChangeType.Add || changeType == ChangeType.Update) {
        this.wbsTypeService.getWbsTypes().subscribe(wbsTypeDtos => {
            this.setupWbsHierarchiesFromWbsTypeDtos(wbsTypeDtos);
            this.refreshAttributesList();
            this.updateSelectedAttributes();
            this.updateSelectedAttributesCount();
        });
    }
  }

  wbsTypeChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
    // we assume that this will be an estimate-level wbs
    if (changeType == ChangeType.Update) {
        this.wbsTypeService.getWbsTypes().subscribe(wbsTypeDtos => {
            this.setupWbsHierarchiesFromWbsTypeDtos(wbsTypeDtos);
            this.refreshAttributesList();
            this.updateSelectedAttributes();
            this.updateSelectedAttributesCount();
        });
    }
  }

  wbsItemChangeNotified(wbsTypeId: string, changeType: ChangeType) {
      this.wbsService.getWbses().subscribe(allWbsDtos => {
          this.wbsItemChangeNotifiedUpdateWbsItems(wbsTypeId, changeType, allWbsDtos);
      });
  }


  wbsItemChangeNotifiedUpdateWbsItems(wbsTypeId: string, changeType: ChangeType, allWbsDtos: WbsDto[]): boolean {
      let refreshAttributes = false;
      let refreshOrganizeBy = false;
      this.attributes.forEach(attribute => {
          if (attribute.wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id == wbsTypeId))
             refreshAttributes = true;
      });

      const wbsHierarchy = this.wbsHierarchies.firstOrDefault(wh => wh.id == this.selectedWbsHierarchyId);
      if (wbsHierarchy && wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id == wbsTypeId)) {
        refreshOrganizeBy = true;
      }

      this.allWbsDtos = allWbsDtos;

      if (refreshAttributes) {
          this.refreshAttributesList();
      }

      if (refreshOrganizeBy) {
         this.organizeByWbsChanged(wbsHierarchy.id, true);
      }

      return refreshAttributes || refreshOrganizeBy;
  }


  private getCostCenterIdFromLibraryId(libraryId: string): string {
    let costCenterId = '';
    if (libraryId) {
      const parts = libraryId.split('@');
      if (parts.length > 1)
        costCenterId = parts[1];
    }

    return costCenterId;
  }
/*
  stringifyWbsType(wt: WbsType) {
    const fields = {name: wt.name, id: wt.id, parentWorkBreakDownTypeId: wt.parentWorkBreakDownTypeId};
    return JSON.stringify(fields);
  }

  stringifyWbsTypeArray(wbsTypes: WbsType[]) {
    const parts = wbsTypes.map(wt => this.stringifyWbsType(wt));
    return "[ " + parts.join(", ") + " ]";
  }

  stringifyWbsHierarchy(wbsHierarchy: WbsHierarchy) {
    const fields = {name: wbsHierarchy.name, id: wbsHierarchy.id, isOnline: wbsHierarchy.isOnline};
    return JSON.stringify(fields) + this.stringifyWbsTypeArray(wbsHierarchy.wbsTypes);
  }
  */
  setupWbsHierarchiesFromWbsTypeDtos(allWbsTypeDtos : WbsTypeDto[]) {
    const wbsTypes = allWbsTypeDtos.map(dto => WbsType.fromDto(dto));

    // by default, the view model wt.wbses is set to [] but we set it to undefined here so other code later will know it needs filling in
    wbsTypes.forEach(wt => wt.wbses = undefined);

    const wbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypes(wbsTypes);

    this.wbsHierarchies = wbsHierarchies.filter(wh => (wh.wbsTypeClient == WbsTypeClients.system && wh.isOnline) || (wh.wbsTypeClient == WbsTypeClients.estimate && wh.clientId == this.estimateId));
  }

  ngOnInit() {
    // Need to use the service directly to get all the wbs types.
    // The facade/persist doesn't seem to support getting multiple wbs type hierarchies separately.
    this.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
    const allCostlibraries$ = this.costLibraryService.getCostLibrariesWithCostCenters();
    const allWbsTypes$ = this.wbsTypeService.getWbsTypes();
    const allWbsDtos$ = this.wbsService.getWbses();
    const allCostTypes$ = this.costTypeService.getAllCostTypes();

    this.costLibraryFacade.costLibrariesWithCostCenters();

    combineLatest([
      allCostlibraries$,
      allWbsTypes$,
      allWbsDtos$,
      allCostTypes$,
      this.userAppSettingManager.getSettings()//this.applicationSettingsFacade.userAppData$
    ])
      .pipe(take(1))
      .subscribe(([costLibraries, /*wbsTypes, */allWbsTypeDtos, allWbsDtos, allCostTypeDtos, userDataModelValue]) => {
        this.initializeFromDtos(costLibraries, allWbsTypeDtos, allWbsDtos, allCostTypeDtos, userDataModelValue)
      });

    this.costLibraryFacade.loadError$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });

        // this.onCancelAddItems();
        this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
        if (this.costLibraryFacade.clearCostLibraryError)
            this.costLibraryFacade.clearCostLibraryError();
      }
    });

    BrowserListWbsItem.wbsItemClicked$.pipe(takeUntil(this.unsubscribe)).subscribe((browserListWbsItem) => { this.wbsItemClicked(browserListWbsItem);});

    this.subjectCount.pipe(takeUntil(this.unsubscribe)).subscribe((value) => {
      this.itemsOrAssemblyLoaded = value > 0;
    });

    this.assembliesFacade.loadAllAssemblies();
    this.assembliesFacade.allAssemblies$.subscribe((allAssemblies) => {
      if (allAssemblies) {
        this.allAssemblies = allAssemblies;
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
        // this.onCancelAddItems();
        this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
        this.assembliesFacade.clearAssemblyError();
      }
    });
    this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
  }

  wbsItemClicked(browserListWbsItem) {
    this.selectedBrowserListItems = [];
    if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
      this.takeoffList = [];
    }
    this.previouslySelectedBrowserListItem = undefined;
    if (this.selectedBrowserListWbsItem) {
      this.selectedBrowserListWbsItem.isSelected = false;
    }

    this.selectedParentBrowserListWbsItems.forEach((spw) => (spw.isSelected = false));
    if (browserListWbsItem.parentWorkBreakDownId) {
      this.parentWbsItemSelection(browserListWbsItem.parentWorkBreakDownId);
    }

    browserListWbsItem.isSelected = true;
    this.selectedBrowserListWbsItem = browserListWbsItem;

    if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Item) {
      this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems.filter((clItem) => {
        const workBreakDownIds = [];
        Object.keys(clItem.workBreakDownIds).forEach((key) => {
          const wbsId = clItem.workBreakDownIds[key];
          workBreakDownIds.push(wbsId);
        });
        return workBreakDownIds.indexOf(this.selectedBrowserListWbsItem.id) > -1;
      });
      //this.getCostTypeInUseForSelectedWBS();
      this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
    }
    if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Assembly) {
      const libraryIdWithCostCenter = this.selectedCostLibraryIdWithCostCenter;
      const libraryId = this.selectedCostLibraryId;
      const assemblies = this.allAssemblies.filter((assembly) => {
        return assembly.libraryId === libraryIdWithCostCenter || assembly.libraryId === libraryId;
      });

      const selectedAssemblies = assemblies.filter((assemblyDto) => {
        let workBreakDownIds = {};
        if (assemblyDto.workBreakDownIds)
          workBreakDownIds = assemblyDto.workBreakDownIds;
        else if (assemblyDto['wbses'])
          workBreakDownIds = assemblyDto['wbses'];

        const ids = workBreakDownIds ? Object.values(workBreakDownIds) : [];
        return ids.indexOf(this.selectedBrowserListWbsItem.id) > -1;
      });

      const costCenterId = this.getCostCenterIdFromLibraryId(libraryIdWithCostCenter);

      this.selectedCostLibraryItemsOrAssemblies = selectedAssemblies.map((assemblyDto) =>
        BrowserListItem.createFromAssemblyDto(assemblyDto, costCenterId)
      );
    }
  }

  initializeFromDtos(costLibraries: CostLibrary[], allWbsTypeDtos: WbsTypeDto[], allWbsDtos: WbsDto[], allCostTypeDtos: CostTypeDto[], userDataModelValue: UserDataModelValue) {
   
    this.costLibraries = this.singleSelectFromItemsOnly
      ? costLibraries
          .filter((oc) => oc.id === this.libraryId)
          .sort((a, b) => FieldUtils.compareStrings(a.name, b.name))
      : costLibraries
          .filter((oc) => oc.isOnline === true)
          .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));

    this.setupWbsHierarchiesFromWbsTypeDtos(allWbsTypeDtos);

    this.allWbsDtos = allWbsDtos;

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
  }

  loadAppDataSettings(userDataModelValue: UserDataModelValue) {
      const componentAppData = userDataModelValue?.addItemsToEstimateBrowser;

      this.selectedCostCenterId = componentAppData?.selectedCostCenterId;
      this.selectedCostLibraryId = componentAppData?.selectedCostLibraryId;
      this.selectedWbsHierarchyId = componentAppData?.selectedWbsHierarchyId;
  }

  writeAppDataSettings() {
    const userDataModelValue = {} as UserDataModelValue; // this variable is here for convenience, to access the properties. 

    userDataModelValue.addItemsToEstimateBrowser = { selectedCostLibraryId: this.selectedCostLibraryId, selectedCostCenterId: this.selectedCostCenterId, selectedWbsHierarchyId: this.selectedWbsHierarchyId};

    // we are sending only the addItemsToEstimateBrowser part for updating. 
    this.userAppSettingManager.setSettingByKeys(userDataModelValue.addItemsToEstimateBrowser, FieldPath.nameof<UserDataModelValue>("addItemsToEstimateBrowser"));    
  }

  refreshAttributesList() {
    this.attributes = [];
    this.wbsHierarchies.forEach((wbsHierarchy) => {
      if (wbsHierarchy.isOnline === true || wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate) {
        const attribute = new WbsAttribute(wbsHierarchy, this.allWbsDtos);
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

  organizeByWbsSetSelectedWbsTypes (selectedWbsTypes: WbsType[]) {
    this.subjectCount.next(--this.count);
    if (selectedWbsTypes && selectedWbsTypes.length > 0) {
      this.wbsTypeLevels = selectedWbsTypes;

      if (this.wbsTypeLevels && this.wbsTypeLevels.length > 0) {
        this.leafWbsHierarchyId = this.wbsTypeLevels.last().id;
      }

      this.flatWbses = [];
      let parentWbsIds: string[] = [];
      const wbsTypeLevelsWithWbsItems = this.wbsTypeLevels
        .filter((t) => t.wbses != undefined && t.wbses.length > 0)
        .sort((a, b) => b.order - a.order);

      if (
        wbsTypeLevelsWithWbsItems &&
        wbsTypeLevelsWithWbsItems.length > 0 &&
        wbsTypeLevelsWithWbsItems[0].id === this.leafWbsHierarchyId
      ) {
        wbsTypeLevelsWithWbsItems.forEach((t) => {
          let t_wbses = t.wbses;

          if (parentWbsIds && parentWbsIds.length > 0) {
            t_wbses = t_wbses.filter((wbs) => parentWbsIds.indexOf(wbs.id) > -1);
            parentWbsIds = [];
          }

          t_wbses.forEach((wbs) => {
            this.flatWbses.push(new BrowserListWbsItem(wbs));

            if (wbs.parentWorkBreakDownId != undefined) {
              parentWbsIds.push(wbs.parentWorkBreakDownId);
            }
          });
        });
      }

      if (this.flatWbses.length > 0) {
        this.wbses = this.formWbses(this.flatWbses);
      } else {
        if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Item) {
          //MEPTW-2479
          // if (!this.singleSelectFromItemsOnly) {
          this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
          this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
          //this.getCostTypeInUseForSelectedWBS();
          // }
        } else if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Assembly) {
          const selectedAssemblies = this.allAssemblies.filter(
            (assemblies) =>
              assemblies.libraryId === this.selectedCostLibraryIdWithCostCenter
          );

          const costCenterId = this.getCostCenterIdFromLibraryId(
            this.selectedCostLibraryIdWithCostCenter
          );
          this.selectedCostLibraryItemsOrAssemblies = selectedAssemblies.map((assemblyDto) =>
            BrowserListItem.createFromAssemblyDto(assemblyDto, costCenterId)
          );
        }
      }
    }
  }

  languageChanged() {
    this.numberConfig.logic.localeChanged();
  }

  private translate(key: string, params?: HashMap<any>, lang?: string) {
    if (this.translation)
      return this.translation.translate(key, params, lang);

    return key;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    if (this.translationLanguageChanged)
      this.translationLanguageChanged.destroy();

    if (this.wbsHierarchyChangedSubscription) {
      this.wbsHierarchyChangedSubscription.unsubscribe();
      this.wbsHierarchyChangedSubscription = undefined;
    }

    if (this.wbsTypeChangedSubscription) {
      this.wbsTypeChangedSubscription.unsubscribe();
      this.wbsTypeChangedSubscription = undefined;
    }

    if (this.wbsItemChangedSubscription) {
      this.wbsItemChangedSubscription.unsubscribe();
      this.wbsItemChangedSubscription = undefined;
    }

  }

  initialize() {
    setTimeout(() => {
      const button = document.getElementById('addEstimateItemCostLibrariesButton');
      if (button) {
        button.focus();
      }
    }, 0);
  }

  // this apprears to be primarily for Unit Tests
  clear() {
    this.costLibraryItems = [];
    this.costLibraries = [];
    this.wbsTypeLevels = [];
    //this.allTopWbsTypes = [];
    this.wbsHierarchiesAndNone = [];

    //this.addEstimateItemUserAppData = new AddEstimateItemUserAppData();
    this.selectedCostLibraryId = undefined;
    this.selectedCostCenterId = undefined;
    this.selectedWbsHierarchyId = undefined;

    this.selectedCostLibraryItemsOrAssemblies = [];
    this.wbses = [];
    this.leafWbsHierarchyId = undefined;
    this.takeoffList = [];
    //this.draggedData = undefined;
  }

  parentWbsItemSelection(parentId: string) {
    const parentEstWbsItem = this.flatWbses.find((fw) => fw.id === parentId);
    if (parentEstWbsItem) {
      this.selectedParentBrowserListWbsItems.push(parentEstWbsItem);
      parentEstWbsItem.isSelected = true;
      parentEstWbsItem.isExpanded = true;
      if (parentEstWbsItem.parentWorkBreakDownId) {
        this.parentWbsItemSelection(parentEstWbsItem.parentWorkBreakDownId);
      }
    }
  }

  // this is the "onItem" selection changed handler for the Cost Library droplist
  costLibraryListSelectionChanged(event: string): void {
    const id = event;
    let costLibraryId: string;
    let costCenterId: string;

    if (id.includes('@')) {
      const selectedId = id.split('@');
      costLibraryId = selectedId[0];
      costCenterId = selectedId[1];
    } else {
      costLibraryId = id;
      costCenterId = undefined;
    }

    const changed = ! (this.selectedCostLibraryId === costLibraryId && this.selectedCostCenterId === costCenterId);

    this.selectedCostLibraryId = costLibraryId;
    this.selectedCostCenterId = costCenterId;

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
      // MEPTW-4542 without wbs, the panel not refreshed. so commenting out
     // if (costLibrary.workBreakdownTypeIds && costLibrary.workBreakdownTypeIds.length > 0) {
        const wbsHierarchiesThisCostLibrary = this.wbsHierarchies.filter(wh => costLibrary.workBreakdownTypeIds.indexOf(wh.id) >= 0 || costLibrary.workBreakdownTypeIds.indexOf(wh.wbsTypes.last().id) >= 0);
        this.wbsHierarchiesAndNone = [...wbsHierarchiesThisCostLibrary, this.noneWbsTypeHierarchy()];
        if (this.selectedWbsHierarchyId) {
          wbsHierarchy = this.wbsHierarchiesAndNone.find(wh => wh.matchesAnyId(this.selectedWbsHierarchyId));
        }

        if ( ! wbsHierarchy)
        wbsHierarchy = this.wbsHierarchiesAndNone[0]; // if user's pref setting is invalid, pick the first entry

        this.organizeByWbsChanged(wbsHierarchy.id, true);
     // }

      this.costLibraryItems = [];
      this.loadCostLibraryItemsFromService();
      }
    }

    loadCostLibraryItemsFromService() {
        if ( ! this.costLibraryService)
          return;

        this.loading = true;
        this.costLibraryService
          .getCostLibraryItems(this.selectedCostLibraryId)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(
            (allCostLibraryItems) => { this.loadCostLibraryItems(allCostLibraryItems); },
            (error) => { this.loadCostLibraryItemsFromServiceFailed(error); }
          );
    }

    loadCostLibraryItemsFromServiceFailed (error) {

      this.loading = false;
      // handle errors - show snackbar
      if (error) {
        if (this.router)
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });

        this.showSnackbar(this.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
      }
    }

    loadCostLibraryItems(allCostLibraryItems: ItemDto[]) {
      if (allCostLibraryItems && allCostLibraryItems.length > 0) {
        allCostLibraryItems.forEach((item) => {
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
              this.loading = false;
            }
          });
        } else {
          this.loading = false;
        }
        if (this.wbsHierarchiesAndNone.length === 0) {
          this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
          //this.getCostTypeInUseForSelectedWBS();
          this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
        } else {
          if (this.selectedWbsHierarchyId === this.noneWbsId) {
            this.organizeByWbsChanged(this.selectedWbsHierarchyId, true);
          }
        }
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      } else {
        this.loading = false;
      }
    }

  // Snackbar stuff
  public showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    this._snackbarService.show('Cost Library', messageType, message, actionType);
  }

  organizeByWbsChanged(wbsHierarchyId: string, refresh: boolean = false) {
    //clear the search dropdown while changing the CL/WBS from the CL/WBS dropdown
    this.searchTextClear();
    if (this.selectedWbsHierarchyId === wbsHierarchyId && !refresh) {
      return;
    }
    this.selectedWbsHierarchyId = wbsHierarchyId;
    this.selectedCostLibraryItemsOrAssemblies = [];
    this.selectedBrowserListWbsItem = undefined;
    this.selectedBrowserListItems = [];
    this.previouslySelectedBrowserListItem = undefined;
    this.wbses = [];
    this.flatWbses = [];

    if (wbsHierarchyId !== this.noneWbsId) {
      const wbsHierarchy = this.wbsHierarchiesAndNone.find((wh) => wh.id === wbsHierarchyId);
      if (wbsHierarchy) {
        const selectedWbsTypes = wbsHierarchy.wbsTypes;//this.allWbsTypes.filter(wt => wt.rootWorkBreakDownTypeId == wbsType.rootWorkBreakDownTypeId);
        selectedWbsTypes.forEach(wt => {
          if ( ! wt.wbses)
            wt.wbses = this.allWbsDtos.filter(wi => wi.workBreakDownTypeId == wt.id).map(dto => Wbs.fromDto(dto, selectedWbsTypes));
        });
        this.organizeByWbsSetSelectedWbsTypes(selectedWbsTypes);
        this.subjectCount.next(++this.count);
      }
    } else {
      this.filterCostLibraryItemsOrAssemblies();
    }

    // write out the change to this.selectedWbsHierarchyId
    this.writeAppDataSettings();
  }

  formWbses(wbses: BrowserListWbsItem[]): BrowserListWbsItem[] {
    const result: BrowserListWbsItem[] = [];
    wbses
      .filter((wbs) => wbs.parentWorkBreakDownId == null)
      .sort(BrowserListWbsItem.compare)
      .forEach((wbs) => {
        wbs.levelNumber = 1;
        result.push(wbs);
        this.formWbes(wbses, wbs);
      });

    return result;
  }

  formWbes(wbses: BrowserListWbsItem[], parentWbs: BrowserListWbsItem) {
    wbses
      .filter((wbs) => wbs.parentWorkBreakDownId === parentWbs.id)
      .sort(BrowserListWbsItem.compare)
      .forEach((wbs) => {
        wbs.levelNumber = parentWbs.levelNumber + 1;
        parentWbs.children.push(wbs);
        this.formWbes(wbses, wbs);
      });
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
    const element = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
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
    //revoked the changes (comment out for bugfix/MEPTW-1796 - the item code should be copied as is).
    //According to the requirement on Takeoff panel should have both  WBS minor code and CL item code separated by a Colon.
    //Instead for bugfix/MEPTW-1796, made changes in estimate component to display only CL item code.
    let code = '';
    if (this.selectedBrowserListWbsItem && this.selectedBrowserListWbsItem.code) {
      code = this.selectedBrowserListWbsItem.code.trim();
    }

    if (this.wbsHeadingCode) {
      code = this.wbsHeadingCode.trim();
    }

    const costLibraryId = this.selectedCostLibraryId;

    this.takeoffList.push(
      ...items.map((item) => {
        //if (this.selectedBrowseItem === AddEstimateBrowseType.Item.toString()) item.isAssembly = false;

        // if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly.toString())
        //   item.isAssembly = true;

        const result: AddEstimateTakeoffItem = AddEstimateTakeoffItem.createFromBrowserListItem(
          item,
          costLibraryId,
          (id: string, itemGotDeleted: boolean) => this.lookupItemByIdAndClone(id, itemGotDeleted)
        );

        //result.takeoffCode = item.code;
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
        this.onRowSelection(item, event);
      this.addItemToTakeoffList(this.selectedBrowserListItems);
    }

    if (event.key === KeyboardEventKey.ArrowUp || (event.shiftKey && event.key === KeyboardEventKey.Tab)) {
      if (index > 0) {
        event.preventDefault();
        const selectedCostLibraryItem = this.selectedCostLibraryItemsOrAssemblies[index - 1];
        if ((event.shiftKey && event.key !== KeyboardEventKey.Tab) || event.ctrlKey) {
          this.onRowSelection(this.selectedCostLibraryItemsOrAssemblies[index - 1], event);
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
      if (index < this.selectedCostLibraryItemsOrAssemblies.length - 1) {
        event.preventDefault();
        if (this.selectedCostLibraryItemsOrAssemblies && index < this.selectedCostLibraryItemsOrAssemblies.length) {
          const selectedCostLibraryItem = this.selectedCostLibraryItemsOrAssemblies[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onRowSelection(this.selectedCostLibraryItemsOrAssemblies[index + 1], event);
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
  onDragBrowserListItem(event, item) {
    //event.dataTransfer.addElement(item.length);
    event.dataTransfer.dropEffect = 'copy';
    if (this.selectedBrowserListItems.indexOf(item) === -1) {
      this.selectedBrowserListItems = [];
      this.selectedBrowserListItems.push(item);
    }
  }

  dropBrowserListItem(event) {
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
    this.takeoffList?.forEach(item => {
      item.isRowSelected = false;
    });
  }

  //-----------for Multiselect------------
  onRowSelection(item, event) {
    this.clearTakeoffSelection();
    if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
      this.selectedBrowserListItems = [];
      this.takeoffList = [];
      this.selectedBrowserListItems = [item];
      this.previouslySelectedBrowserListItem = item;
      this.addItemToTakeoffList(this.selectedBrowserListItems);
    } else {
      if (event.shiftKey) {
        const firstIndex = this.selectedCostLibraryItemsOrAssemblies.indexOf(
          this.previouslySelectedBrowserListItem !== undefined ? this.previouslySelectedBrowserListItem : this.selectedCostLibraryItemsOrAssemblies[0]
        );
        const lastIndex = this.selectedCostLibraryItemsOrAssemblies.indexOf(item);
        this.selectedBrowserListItems = [];
        this.selectedBrowserListItems = this.selectedCostLibraryItemsOrAssemblies.slice(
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

  onTakeoffRowSelection(item, event) {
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
        this.selectedTakeoffItems = [...this.selectedTakeoffItems];
      }
    } else {
      this.selectedTakeoffItems = [];
      this.selectedTakeoffItems.push(item);
      this.previouslySelectedTakeoffItems = item;
      this.takeoffList?.forEach(i => {
         i.isRowSelected = false;
      });
      item.isRowSelected = true;
    }
  }

  addItemToTakeoffOnDoubleClick(item: BrowserListItem) {
    if (!this.singleSelectFromItemsOnly)
      this.addItemToTakeoffList([item]);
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
    const attibute = this.attributes.firstOrDefault(wa => wa.wbsHierarchy.matchesAnyId(wbsTypeId));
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

  onAddTakeoffItems() {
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
        if (item.costs) {
          const costObj = {};
          for (const key in item.costs) {
            if (item.costs[key].costCenterId && item.costCenterId) {
              const cost = item.costs[key];
              if (cost.costCenterId === item.costCenterId) {
                const ctCode = ItemDto.removeCostCenterFromCostKey(key);
                costObj[ctCode] = cost;
              }
            } else {
              costObj[key] = item.costs[key];
            }
          }
          item.costs = costObj;
        }

        // When Takeoff item is assembly
        if (item.hasOwnProperty('wbses')) {
          delete Object.assign(item, { ['workBreakDownIds']: item['wbses'] })['wbses'];
        }
      });

      // To be updated in estimate's info
      this.okClicked.emit([this.takeoffList, this.attributeWbsTypeIds]);
      this.takeoffList = [];
      this.previouslySelectedTakeoffItems = undefined;
      if (this.singleSelectFromItemsOnly || this.hideTakeoffSection) {
        this.selectedBrowserListItems = [];
        this.previouslySelectedBrowserListItem = undefined;
      }
    }
  }

  onCancelAddItems() {
    this.cancelClicked.emit([null, this.attributeWbsTypeIds]);
    this.searchTextClear();
  }

  get addButtonDisabled() {
    if (this.takeoffList && this.takeoffList.length > 0) {
      return this.takeoffList.any((t) => t.descriptionLogic.hasError);
    }
    return true;
  }

  clearSelection(data? :string) {
    if (!this.singleSelectFromItemsOnly) {
      if(data !== 'removeTakeoffPaneSelection') {
        this.selectedTakeoffItems = [];
      }
      this.selectedBrowserListItems = [];
      this.previouslySelectedBrowserListItem = undefined;
      //this.removeFocusOfTakeoff();
      const dropDown = document.getElementById('searchList');
      if (dropDown.classList.contains('show')) 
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
        selectedCostLibrary = this.costLibraries.find(
          (cl) => cl.id === this.selectedCostLibraryId
        );
      }

      if (!selectedCostLibrary) {
        selectedCostLibrary = this.costLibraries.find((cl) => cl.isDefault);

        if (!selectedCostLibrary) {
          selectedCostLibrary = this.costLibraries[0];
        }
      }

      if (selectedCostLibrary.costCenters && selectedCostLibrary.costCenters.length > 0) {
        if (this.selectedCostCenterId) {
          costCenter = selectedCostLibrary.costCenters.find(
            (cc) => cc.id === this.selectedCostCenterId
          );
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
    data.width = '460px';

    data.title = this.translate('estimates.takeoffItem.duplicateItemTooltip');
    data.paragraphs = [this.translate('estimates.estimate.addEstimateItem.duplicateItemLabel')];
    data.cancelText = this.translate('cancel');
    data.okText = this.translate('duplicate');
    data.confirmText = '';
    data.inputLength = 2;

    this.duplicateItemModal.init(data);
    this.duplicateItemModal.show();
  }

  duplicateItemOk() {
    if (this.duplicateItem) {
      for (let i = 0; i < this.numberConfig.logic.integerValue; i++) {
        const result: AddEstimateTakeoffItem = AddEstimateTakeoffItem.duplicate(this.duplicateItem);
        //result.id = Guid.create().toString();
        result.descriptionLogic.errorCode = '';
        result.descriptionLogic.setInitialValue(result.description);
        this.takeoffList.push(result);
      }
    }
    this.duplicateItemCancel();
  }

  duplicateItemCancel() {
    this.duplicateItem = undefined;
  }

  onSearchSelection(event: HierarchicalItem) {
    const wbsSelectedItem = this.flatWbses.find((x) => x.id === event.key.split('@')[1]);
    const costLibraryWbsSelectedItem = this.costLibraryItems.find((x) => x.id === event.key.split('@')[1]);
    const assemblySelectedItem = this.allAssemblies.find((x) => x.id === event.key.split('@')[1]);
    const addItemToTakeoff: AddEstimateTakeoffItem[] = [];

    if (wbsSelectedItem) {
      wbsSelectedItem.isExpanded = true;
      BrowserListWbsItem.wbsItemClicked$.next(wbsSelectedItem);
    }

    const costLibraryId = ''; //  TODO
    if (costLibraryWbsSelectedItem || assemblySelectedItem) {
      if (costLibraryWbsSelectedItem)
        addItemToTakeoff.push(costLibraryWbsSelectedItem.toAddEstimateTakeoffItem());
      else if (assemblySelectedItem) {
        const bli = BrowserListItem.createFromAssemblyDto(assemblySelectedItem, costLibraryId);
        addItemToTakeoff.push(bli.toAddEstimateTakeoffItem());
      }

      const wbsTypeCode = this.wbsTypeLevels ? this.wbsTypeLevels.last().code : undefined;
      const workBreakDownIds: BrowserListWbsItem[] = [];
      let wbsId: string;

      if (this.flatWbses.length > 0){
        addItemToTakeoff.forEach((clItemOrAssembly) => {
          wbsId = clItemOrAssembly.workBreakDownIds[wbsTypeCode];
          const leafNode = this.flatWbses.find((item) => item.id === wbsId);
          if (workBreakDownIds.indexOf(leafNode) === -1) {
            workBreakDownIds.push(leafNode);
            if (this.singleSelectFromItemsOnly) {
              leafNode.isExpanded = true;
              BrowserListWbsItem.wbsItemClicked$.next(leafNode);
            }
          }
        });

        if (workBreakDownIds.length > 0) {
          workBreakDownIds.forEach((x) => {
            if (x) {
              this.wbsHeadingCode = x.code;
              this.addItemToTakeoffList(addItemToTakeoff);
              if (this.singleSelectFromItemsOnly) {
                const index = this.selectedCostLibraryItemsOrAssemblies.findIndex(
                  (item) => item.id === costLibraryWbsSelectedItem.id
                );
                this.onRowSelection(this.selectedCostLibraryItemsOrAssemblies[index], {} as MouseEvent);
              }
            }
          });
        }
      }
      else {
        this.addItemToTakeoffList(addItemToTakeoff);
      }

    }

    this.searchTextClear();
  }

  onSearch() {
    //TODO:
    const searchText = this.searchBox.searchTextLogic.value;
    if (searchText && searchText.length >= 3) {
      this.searchSource = [];
      //filter wbs details
      let searchResult: { id: string; name: string; iconName: string }[] = [];
      searchResult = this.searchInWbs(searchText);
      if (searchResult.length > 0)
        this.searchSource.push({ id: '1', name: 'Headings', childList: searchResult });
      //filter costlibrary details
      let wbsLeafNodes;
      if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Item)
        wbsLeafNodes = this.searchInCostLibrary(searchText);
      if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Assembly)
        wbsLeafNodes = this.searchInAssembly(searchText);
      const name: string =
        this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Item
          ? this.translate('costLibrary.items')
          : this.translate('costLibrary.assemblies');
      if (wbsLeafNodes.length > 0)
        this.searchSource.push({ id: '2', name: name, childList: wbsLeafNodes });
      if (this.searchSource.length === 0) {
        this.showNoDataFound = true;
      } else {
        this.showNoDataFound = false;
      }
      const dropDown = document.getElementById('searchList');
      if (!dropDown.classList.contains('show'))
        dropDown.classList.add('show');
      this.dropdownIndex = -1;
    }
    this.searchedInputText = this.searchBox.searchTextLogic.value;
    this.searchBox.searchTextInput.input.nativeElement.focus();
    this.deselectSelectedSearchItem();
  }

  searchInWbs(searchText: string) {
    const searchList: BrowserListWbsItem[] = this.flatWbses.filter(
      (x) =>
        FieldUtils.toLocaleLowerCase(x.name).includes(FieldUtils.toLocaleLowerCase(searchText)) ||
        FieldUtils.toLocaleLowerCase(x.code).includes(FieldUtils.toLocaleLowerCase(searchText))
    );

    const searchResult: { id: string; name: string; iconName: string }[] = [];
    searchResult.push(
      ...searchList.map((item) => {
        const result = {
          id: item.id,
          name: item.code + ' - ' + item.name,
          iconName: 'L' + item.levelNumber,
        };
        return result;
      })
    );
    return searchResult;
  }

  searchInCostLibrary(searchText: string) {
    const searchData = this.costLibraryItems.filter((item) => {
      if (item.description && item.code)
        return (
          FieldUtils.toLocaleLowerCase(item.description).includes(FieldUtils.toLocaleLowerCase(searchText)) ||
          FieldUtils.toLocaleLowerCase(item.code).includes(FieldUtils.toLocaleLowerCase(searchText))
        );
      else {
        return FieldUtils.toLocaleLowerCase(item.code).includes(FieldUtils.toLocaleLowerCase(searchText));
      }
    });
    const wbsLeafNodes: { id: string; name: string; iconName: string }[] = [];

    if (searchData.length > 0) {
      const wbsTypeCode = this.wbsTypeLevels ? this.wbsTypeLevels.last().code : undefined;
      const workBreakDownIds = [];
      let wbsId: string;

      if (this.flatWbses.length > 0) {
        searchData.forEach((clItem) => {
          wbsId = clItem.workBreakDownIds[wbsTypeCode];
          const leafNode = this.flatWbses.find((item) => item.id === wbsId);
          if (workBreakDownIds.indexOf(leafNode) === -1)
            workBreakDownIds.push(leafNode);
        });

        if (workBreakDownIds.length > 0) {
          workBreakDownIds.forEach((x) => {
            if (x) {
              wbsLeafNodes.push({ id: x.id, name: x.code + ' - ' + x.name, iconName: 'false' });
              const items = searchData.filter(
                (data) => data.workBreakDownIds[wbsTypeCode] === x.id
              );
              wbsLeafNodes.push(
                ...items.map((item) => {
                  const result = {
                    id: item.id,
                    name: item.code + '\xa0\xa0\xa0\xa0\xa0' + (item.description == null ? '' : item.description),
                    iconName: 'true',
                  };
                  return result;
                })
              );
            }
          });
        }
      }
      else {
        wbsLeafNodes.push(
          ...searchData.map((item) => {
            const result = {
              id: item.id,
              name: item.code + '\xa0\xa0\xa0\xa0\xa0' + (item.description == null ? '' : item.description),
              iconName: 'true',
            };
            return result;
          })
        );
      }
    }

    return wbsLeafNodes;
  }

  searchInAssembly(searchText: string) {
    let libraryId = this.selectedCostLibraryId;
    const assemblies = this.allAssemblies.filter((assemblies) => assemblies.libraryId === libraryId);
    const searchData: AssemblyDto[] = assemblies.filter((x) => {
      if (x.description && x.code)
        return (
          FieldUtils.toLocaleLowerCase(x.description).includes(FieldUtils.toLocaleLowerCase(searchText)) ||
          FieldUtils.toLocaleLowerCase(x.code).includes(FieldUtils.toLocaleLowerCase(searchText))
        );
      else {
        return x.description
          ? FieldUtils.toLocaleLowerCase(x.description).includes(FieldUtils.toLocaleLowerCase(searchText))
          : x.code
          ? FieldUtils.toLocaleLowerCase(x.code).includes(FieldUtils.toLocaleLowerCase(searchText))
          : '';
      }
    });
    const wbsLeafNodes: { id: string; name: string; iconName: string }[] = [];

    if (searchData.length > 0) {
      const wbsType = this.wbsTypeLevels.last().code;
      const workBreakDownIds: BrowserListWbsItem[] = [];
      let wbsId: string;

      searchData.forEach((assemblyDto) => {
        wbsId = assemblyDto.workBreakDownIds[wbsType];
        const leafNode = this.flatWbses.find((item) => item.id === wbsId);
        if (workBreakDownIds.indexOf(leafNode) === -1) workBreakDownIds.push(leafNode);
      });

      if (workBreakDownIds.length > 0) {
        workBreakDownIds.forEach((x) => {
          if (x) {
            wbsLeafNodes.push({ id: x.id, name: x.code + ' - ' + x.name, iconName: 'false' });
            const items: AssemblyDto[] = searchData.filter((data) => data.workBreakDownIds[wbsType] === x.id);
            wbsLeafNodes.push(
              ...items.map((item) => {
                const result = {
                  id: item.id,
                  name:
                    (item.code == null ? '' : item.code) +
                    '\xa0\xa0\xa0\xa0\xa0' +
                    (item.description == null ? '' : item.description),
                  iconName: 'true',
                };
                return result;
              })
            );
          }
        });
      }
    }
    return wbsLeafNodes;
  }

  onKeyUpSearch(event: KeyboardEvent) {
    const dropdownList = document.getElementsByClassName('dropdown-item useEllipses centerVertical item-height');
    if (event.key === KeyboardEventKey.Enter) {
      this.onSearch();
      this.dropdownIndex = -1;
      // let element = document.getElementById('searchTextInput');
      // if (element) element.focus();
    } else {
      if (event.key === KeyboardEventKey.ArrowDown) {
        for (let i = this.dropdownIndex + 1; i < dropdownList.length; i++) {
          if (!dropdownList[i].classList.contains('field-disabled') && !dropdownList[i].classList.contains('header')) {
            if (this.dropdownIndex < dropdownList.length) {
              const element = dropdownList[i] as HTMLElement;
              if (element)
                element.focus();
              this.dropdownIndex = i;
              return;
            }
          }
        }
      } else if (event.key === KeyboardEventKey.ArrowUp) {
        for (let i = this.dropdownIndex - 1; i >= 0; i--) {
          if (!dropdownList[i].classList.contains('field-disabled') && !dropdownList[i].classList.contains('header')) {
            if (this.dropdownIndex >= 0) {
              const element = dropdownList[i] as HTMLElement;
              if (element)
                element.focus();
              this.dropdownIndex = i;
              return;
            }
          }
        }
      }
    }
  }

  get searchButtonDisabled() {
    if (
      this.searchBox &&
      this.searchBox.searchTextLogic.value &&
      this.searchBox.searchTextLogic.value.length >= 3 &&
      this.searchBox.searchTextLogic.value.trim()
    ) {
      return false;
    } else if (!this.searchBox || !this.searchBox.searchTextLogic.value) {
      this.searchTextClear();
    }
    return true;
  }

  public noneWbsTypeHierarchy(): WbsHierarchy {
    const noneWbsHierarchy = new WbsHierarchy();
    noneWbsHierarchy.id = "~I-am-the-none-id~";
    noneWbsHierarchy.name = this.translate('estimates.estimate.addEstimateItem.none');
    noneWbsHierarchy.code = this.translate('estimates.estimate.addEstimateItem.none');
    this.noneWbsId = noneWbsHierarchy.id;
    return noneWbsHierarchy;
  }

  deselectSelectedItem() {
    this.selectedBrowserListItems = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = [];
    }
  }

  deselectSelectedSearchItem() {
    this.isSearchFieldOnFocus = true;
    this.selectedBrowserListItems = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = [];
    }
  }

  searchTextClear() {
    if (this.searchBox && this.searchBox.searchTextLogic.value) {
      this.searchBox.searchTextLogic.setInitialValue('');
      this.searchedInputText = '';
      this.deselectSelectedSearchItem();
    }
    this.searchSource = [];
    this.showNoDataFound = false;
    this.wbsHeadingCode = '';
  }

  closeSearchDropdown(event: FocusEvent) {
    if (
      event.relatedTarget == null ||
      (this.searchPanel && !this.searchPanel.nativeElement.contains(event.relatedTarget as HTMLElement))
    ) {
      const dropDown = document.getElementById('searchList');
      if (dropDown.classList.contains('show')) 
        dropDown.classList.remove('show');
    }
    this.isSearchFieldOnFocus = false;
  }

  onSearchedTextChanged() {
    if (this.searchedInputText !== this.searchBox.searchTextLogic.value) {
      this.searchSource = [];
      this.showNoDataFound = false;
    }
  }

  get browsingForItems() {return this.browsingForItemsOrAssemblies == AddEstimateBrowseType.Item;}
  get browsingForAssemblies() {return this.browsingForItemsOrAssemblies == AddEstimateBrowseType.Assembly;}

  onBrowseForItems() {
    this.onEstimateBrowseItemChange(AddEstimateBrowseType.Item)
  }

  onBrowseForAssemblies() {
    this.onEstimateBrowseItemChange(AddEstimateBrowseType.Assembly)
  }

  onEstimateBrowseItemChange(which: string) {
    this.searchTextClear();
    this.browsingForItemsOrAssemblies = which;

    if (this.selectedBrowserListWbsItem) {
      BrowserListWbsItem.wbsItemClicked$.next(this.selectedBrowserListWbsItem);
    }
    if (this.flatWbses.length <= 0) {
      this.selectedCostLibraryItemsOrAssemblies = [];
      this.filterCostLibraryItemsOrAssemblies();
    }
  }

  filterCostLibraryItemsOrAssemblies() {
    if (this.selectedWbsHierarchyId === this.noneWbsId) {
      if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Item && this.costLibraryItems) {
        //filter unassigned cl items to show on none wbstype selection
        this.filterUnassignedCLOrAssemblyItems(this.costLibraryItems);
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      } else if (this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Assembly && this.allAssemblies) {
        const selectedAssemblies = this.allAssemblies.filter(
          (assemblies) => assemblies.libraryId === this.selectedCostLibraryId
        );

        const costCenterId = this.getCostCenterIdFromLibraryId(
          this.selectedCostLibraryIdWithCostCenter
        );
        const assemblyItems = selectedAssemblies.map((assemblyDto) =>
          BrowserListItem.createFromAssemblyDto(assemblyDto, costCenterId)
        );

        if (this.selectedWbsHierarchyId === this.noneWbsId && assemblyItems.length > 0) {
          this.filterUnassignedCLOrAssemblyItems(assemblyItems);
        } else {
          this.selectedCostLibraryItemsOrAssemblies = assemblyItems;
        }
      }
    }

    if (
      this.wbsHierarchies.length === 1 &&
      this.wbsHierarchies[0].id === this.noneWbsId &&
      this.browsingForItemsOrAssemblies === AddEstimateBrowseType.Item
    ) {
      this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
      this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
    }
  }

  filterUnassignedCLOrAssemblyItems(costOrAssemblyList: BrowserListItem[]) {
    const costLibrary = this.costLibraries.find(cl => cl.id === this.selectedCostLibraryId);
    const systemLevelLowestWbsTypes = this.wbsHierarchies.filter((wh) => wh.wbsTypeClient === WbsTypeClients.system).map(wh => wh.wbsTypes.last());

    this.selectedCostLibraryItemsOrAssemblies = costOrAssemblyList.filter((item) => {
      return (
        Object.keys(item.workBreakDownIds).length === 0 ||
        Object.keys(item.workBreakDownIds).every((key) => item.workBreakDownIds[key].length === 0) ||
        Object.keys(item.workBreakDownIds).every((key) => {
          //filter system level WBS and check whether the CL has the wbs linked
          const wbsTypeItem = systemLevelLowestWbsTypes.find(wt => key === wt.code);
          if (wbsTypeItem == undefined || costLibrary == undefined)
            return false;

          const parentWbsHierarchy = costLibrary.workBreakdownTypeIds.includes(wbsTypeItem.wbsHierarchy.id) ? wbsTypeItem?.wbsHierarchy : undefined;
          // also check whether wbstype has a valid wbs level assigned
          const selectedWbsDto = this.allWbsDtos.firstOrDefault((wbs) => wbs.id === item.workBreakDownIds[key]);
          return parentWbsHierarchy != undefined && (selectedWbsDto ? false : true);
        })
      );
    });
    this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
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

    this.selectedCostLibraryItemsOrAssemblies.forEach((item) => {
      if (item.costs !== undefined && item.costs !== null) {
        Object.keys(item.costs).forEach((costCode) => {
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

    let itemCode:string[] = []
    let itemFlag:boolean = true
    iconsUsed.sort((a, b) => iconsOrder.indexOf(a) - iconsOrder.indexOf(b));
    this.selectedCostLibraryItemsOrAssemblies.forEach((item) => {
      itemCode.push(item.code)
      itemFlag = false
    });

    if (!itemFlag) {
      this.maxCharItemsOrAssemblies = itemCode.reduce((a, b) => {
          return a.length > b.length ? a : b;
     });

     //calculation for itemcodewidth
     const width = 7.266
     this.itemCodeStyleWidth = width * this.maxCharItemsOrAssemblies.length + 15
     if ( this.itemCodeStyleWidth > 109)
        this.itemCodeStyleWidth = 109
    }
    return iconsUsed;
  }
}

export enum AddEstimateBrowseType {
  Item = "Item",
  Assembly = "Assembly"
}
