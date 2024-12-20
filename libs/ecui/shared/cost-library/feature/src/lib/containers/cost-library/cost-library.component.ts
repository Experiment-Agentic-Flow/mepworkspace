import { Component, OnDestroy, OnInit, ViewChild, Input, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
// TODO: Add common to paths
import {
  LibraryDataDto,
  LibraryData as LibraryDataVM,
  AssemblyToggleItem,
  Assembly,
  CostCenterService,
  WbsTypesSelected,
  CostLibrariesFacade,
  CostLibraryDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibraryService,
  ItemFieldNames,
  CostCenterDto,
  CostLibraryAssemblyService,
  Item as ItemVM,
  Cost as CostVM,
  Item,
  Cost,
  CostCategory,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import {
  Wbs as WbsVM,
  WbsService,
  WbsTypeService,
  WbsType as WbsTypeVM,
  WbsTypeDto,
  WbsTypeClients,
  WbsDto,
  WbsHierarchy,
  WbsType,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldInfoBase, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ItemsContainerComponent } from '../../components/items/ItemsContainer/ItemsContainerComponent';
import { forkJoin, Subject, throwError } from 'rxjs';
import { catchError, take, takeUntil } from 'rxjs/operators';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoService } from '@ngneat/transloco';
//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter as CostCenterVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { DataType, DisplayCategory, FieldInfo, FieldPath, FieldUtils } from '@hcworkspace/ecui/utils-common';
//import { FormulaService } from 'libs/formulas/src/lib/services/formula.service';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FilterSource } from 'libs/ecui/ui-common/src/lib/components/filters/filter-conditions/filter-source';
import { TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { ChipPanelService } from 'libs/ecui/ui-common/src/lib/components/chip-panel/chip-panel-service';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import {
  FilterChipConfig,
  ChipSelection,
  CostCenterErrorCodes,
} from 'libs/ecui/ui-common/src/lib/components/chip/chip.component';
import { nameof, FileHelper } from '@hcworkspace/ecui/utils-common';
import {
  BreadcrumbItem,
  FilterCondition,
  FilterConditionTypes,
  NoneCondition,
  SimpleTextInputWithAutoSuggestOptionsComponent,
  TextInputComponent,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TrackableChangeUpdate,
  BsComponentModalComponent,
  DropdownItem,
  ImportOptions,
  ImportPopupComponent,
} from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import {
  UserAppSettingsCostLibraryItemsOrAssemblies,
  UserAppDataViewModel,
  UserDataModelValue,
  UserAppSettingManager,
  ItemFormCostRowColumns
} from '@hcworkspace/ecui/shared/components';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { EstimateFieldInfoTemplates, EstimateFieldsLoader } from "@hcworkspace/ecui/shared/estimates/feature";
import { KeyQuantityTypeService, KeyQuantityType} from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqTradeService, LabEqType, MockLabEqCrewDto, MockLabEqDbDto, MockLabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { AssembliesContainerComponent } from '../assemblies-container/assemblies-container.component';

import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { DatabaseService } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/databases.service";
import { CrewService } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/crew.service";
import { RateTableService } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/ratetable.service";
import { LabEqAllData, LabEqDataLoader } from "@hcworkspace/ecui/shared/labor-equip-databases/feature";

@Component({
  selector: 'twineworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss'],
  host: { class: 'h-100' },
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  accept = FileHelper.acceptCtsvExts; // Alias
  private static readonly noneCtId = '0';

  @ViewChild(ItemsContainerComponent) itemsContainerComponent: ItemsContainerComponent;
  // not using the filter feature for now
  // @ViewChild('filter') filterButton: IconButtonComponent;
  @ViewChild('panelCostCentersEditor') panelCostCentersEditor: TextInputComponent;
  @ViewChild('chipPanelRow') chipPanelRow: ElementRef;
  @ViewChild('panelWbsTypesEditor') panelWbsTypesEditor: SimpleTextInputWithAutoSuggestOptionsComponent;
  @ViewChild('costLibraryItemsImportModal') costLibraryItemsImportModal: BsComponentModalComponent;
  @ViewChild('costLibraryItemsImportPopup') costLibraryItemsImportPopup: ImportPopupComponent;
  @ViewChild('mergeModal') mergeModal: BsComponentModalComponent;
  @ViewChild(AssembliesContainerComponent) assembliesContainerComponent: AssembliesContainerComponent;
  @Input() id: string;

  library: LibraryDataVM;
  selectedChipWbsHierarchies: WbsHierarchy[] = [];
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  costLibraryId: string;
  sub: any;
  tabResize: boolean;

  // Use settings panel to rename or remove
  readonly wbsTypeChipConfig = new FilterChipConfig();
  readonly costCenterChipConfig = new FilterChipConfig();
  readonly costCenterInput = new TextInputLogic();

  findLogic = new TextInputLogic();
  showFind = false;
  findMatchCase = true;
  findMatchWholeWord = false;

  showFilter = false;
  filterSource: FilterSource[];
  filterSourceComp = new Array<any>();
  itemSelected = true;
  itemsOrAssembliesSelections: UserAppSettingsCostLibraryItemsOrAssemblies[] = [];
  itemsOrAssembliesSelection = {} as UserAppSettingsCostLibraryItemsOrAssemblies;

  //formulas: Formula[];

  addAssembly = false;
  userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  hideItems: boolean;
  assemblyToggleItem = new AssemblyToggleItem();
  assemblyData = new Assembly();
  assemblyNameHasError = false;
  isEditAssembly = false;
  busy = false;
  pendingAddWbsHierarchyIds: string[] = [];
  removeWbsHierarchyIds: string[] = [];

  private _chipCostCenters: CostCenterVM[];
  private _chipWbsHierarchies: WbsHierarchy[];

  dataItemCode: FilterSource;
  private dataCostType: FilterSource;
  private dataDescription: FilterSource;
  // Since new ItemVM is added w/o costs, we need a "none" entry in cost types
  private costTypesWithNone: CostTypeVM[] = [];
  scrollTo: number;
  findResultsIndex = [];
  currentSelectionIndex: number;
  highlightRow: ItemVM;

  // Cost center stuff
  addingCostCenter: boolean;
  maxCostCenterNameLength = CostCenterDto.constraints.name.maxLength;
  isLeftMenuExpand = false;

  mergeClLists: DropdownItem[] = [];
  costLibraries: CostLibraryDto[] = [];
  loadLibraries = true;
  selectedItem;
  systemWbsTypes:WbsTypeVM[];
  costTypes:CostTypeVM[];
  labEqData: LabEqAllData;

  private unsubscribe = new Subject<void>();

  costLibraryItemsImportOptions: ImportOptions = new ImportOptions([FieldPath.nameof<Item>("code")]);

  private static filterByProp(
    item: { id: string }, // ItemVM aka Item
    columnName: string,
    filterColumnValues: any[], // IDs or props
    condition: FilterCondition
  ): boolean {
    // ItemVM.columnName is string, so check item id; can't do so if code isn't unique
    let result: boolean;
    if (item.id) {
      result = filterColumnValues.includes(item.id.toString());
    } else {
      const prop = item[columnName];
      result = filterColumnValues.includes(prop.toString());
    }

    // Apply condition to above true results
    if (result && condition && condition.type !== FilterConditionTypes.None) {
      result = result && condition.eval(item[columnName]);
    }
    return result;
  }

  static filterByItemCode(
    item: { id: string },
    columnName: string,
    filterColumnValues: any[],
    condition: FilterCondition
  ): boolean {
    if (item[columnName]) {
      return CostLibraryComponent.filterByProp(item, columnName, filterColumnValues, condition);
    } else {
      return false;
    }
  }

  static filterByCostType(item: any, columnName: string, filterColumnValues: any[]): boolean {
    const costs: { [costTypeCode: string]: CostVM } = item[columnName];

    if (Object.keys(costs).length > 0) {
      // ItemVM.costs is a dictionary, so loop thru it. Example:
      // filterColumnValues has CT ID 3 and 5, and costs has 3 and 4
      // then found
      for (const prop in costs) {
        if (prop) {
          const cost: CostVM = costs[prop];
          if (filterColumnValues.includes(cost.costType.id)) {
            return true;
          }
        }
      }
      return false;
    } else {
      return filterColumnValues.includes(CostLibraryComponent.noneCtId);
    }
  }

  get hasCostCenters() {
    return this.library && this.library.costCenters && this.library.costCenters.length > 0;
  }
  get existingItems(): Array<ItemVM> {
    return this.library.items.filter((it) => !it.isNewRow);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private costLibraryService: CostLibraryService,
    private costCenterService: CostCenterService,
    private costTypeService: CosttypeService,
    private keyQuantityTypeService: KeyQuantityTypeService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService,
    //private unitService: UnitService,
    public unitRepository: UnitRepository,
    //private formulaService: FormulaService,
    private titleBarService: TitleBarService,
    private chipPanelService: ChipPanelService,
    private translation: TranslocoService,
    private userAppSettingManager: UserAppSettingManager,
    private assemblyService: CostLibraryAssemblyService,
    //private readonly formulaService: FormulaService
    public readonly formulaRepository: FormulaRepository,
    private navigationFacade: NavigationFacade,
    private readonly _snackbarService: SnackbarService,
    private costLibraryFacade: CostLibrariesFacade,
    private labEqDbsFacade: LabEqDbsFacade,
    private labEqDataLoader: LabEqDataLoader,
  ) {
    this.library = new LibraryDataVM();

    this.costCenterInput.validatorKey = () => this.validateCostCenterInputKey();
    this.costCenterInput.validatorBlur = () => this.validateCostCenterInputBlur();
    this.costCenterInput.showError = false;
  }

  ngOnInit() {
    // Reset stale ones
    this.unitRepository.reset();
    this.formulaRepository.reset();

    this.costLibraryItemsImportOptions = new ImportOptions([FieldPath.nameof<Item>("code")]);
    this.costLibraryItemsImportOptions.title = this.translation.translate(
      'costLibrary.importItems.importCostLibraryItems'
    );
    this.costLibraryItemsImportOptions.mapToListLabel = this.translation.translate(
      'costLibrary.importItems.columnsFromYourData'
    );
    this.costLibraryItemsImportOptions.mappedLabel = this.translation.translate(
      'costLibrary.importItems.importFieldLabels'
    );
    this.costLibraryItemsImportOptions.availableListLabel = this.translation.translate(
      'costLibrary.importItems.fieldLabelOptions'
    );

    this.sub = this.route.params.subscribe((params) => {
      this.costLibraryId = params['costLibraryId'];
      this.loadLibrary();
    });

    this.userAppSettingManager
    .getSettings()
    .pipe(take(1))
    .subscribe((userDataModelValue) => {
      this.itemsOrAssembliesSelections = userDataModelValue?.itemsOrAssembliesSelections;
      const itemsOrAssemblies = userDataModelValue?.itemsOrAssembliesSelections?.find(
        (i) => i.selectedCostLibraryId === this.costLibraryId );
      if (itemsOrAssemblies) {
        this.itemSelected = itemsOrAssemblies.itemsSelected;
      } 
    });

    this.costLibraryFacade.allCostlibraries$.pipe(takeUntil(this.unsubscribe)).subscribe((costLibraries) => {
      this.loadLibraries = false;
      this.costLibraries = costLibraries.sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
      this.initMergeDropdown();
    });

    this.navigationFacade.isSidebarExpanded$.subscribe((isMenuExpand) => {
      this.isLeftMenuExpand = isMenuExpand;
    });

    if (!this.loadLibraries) {
      this.costLibraryFacade.loadAll();
    }
  }

  private loadLibrary() {
    this.busy = true;
    //var instance = this;
    forkJoin({
      library: this.costLibraryService.getLibraryForSpreadsheet(this.costLibraryId), // Can pipe to catch error here if desired.
      allWbsTypes: this.wbsTypeService.get<WbsTypeDto[]>(), // Should this get from store?  Maybe since WbsTypes are pretty global.
      wbsItems: this.wbsService.get<WbsDto[]>(), // Should this get from store?  Maybe since WbsTypes are pretty global.
      costTypeDtos: this.costTypeService.getAllCostTypes(),
      keyQuantityTypeDtos: this.keyQuantityTypeService.getAllKeyQuantityTypes(),
      units: this.unitRepository.getUnits(),
      formulas: this.formulaRepository.getFormulas(),
      assemblies: this.costLibraryService.getCostLibraryAssemblies(this.costLibraryId),
      labEqData: this.labEqDataLoader.loadAll()   
    })
      .pipe(
        catchError((error) => {
          this.busy = false;
          console.log('Error getting library', error);
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.loadingData'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error
          );
          return throwError(error);
        })
      )
      .subscribe(
        ({
          library,
          allWbsTypes: allWbsTypes,
          wbsItems: wbsitems,
          costTypeDtos: costTypeDtos,
          keyQuantityTypeDtos: keyQuantityTypeDtos,
          units,
          formulas,
          assemblies,
          labEqData,
        }) => {
          this.labEqData = labEqData;
          
          const labEqDatabases = labEqData.databases;
          //const labEqTrades = labEqData.trades;
          const labEqCrews = labEqData.crews;
          const labEqRateTables = labEqData.rateTables;
          //const labEqRateTableMembers = labEqData.rateTableMembers;
          const laborDatabaseIds = labEqDatabases.filter(db => db.type === LabEqType.Labor).map(db => db.id);
          const equipmentDatabaseIds = labEqDatabases.filter(db => db.type === LabEqType.Equipment).map(db => db.id);
          const laborRateTables = labEqRateTables.filter(rt => laborDatabaseIds.includes(rt.databaseId));
          const equipmentRateTables = labEqRateTables.filter(rt => equipmentDatabaseIds.includes(rt.databaseId));

          const systemWbsTypes = allWbsTypes
            .filter((wt) => wt.wbsTypeClient === WbsTypeClients.system)
            .map((wbsTypeDto) => WbsTypeVM.fromDto(wbsTypeDto));
          WbsTypeVM.connectWbsTypes(systemWbsTypes);
          const systemWbses = wbsitems.map((wbsDto) => WbsVM.fromDto(wbsDto, systemWbsTypes));
          WbsVM.buildHierarchy(systemWbsTypes, systemWbses);
          let costTypes = costTypeDtos.map((ctDto) => CostTypeVM.fromDto(ctDto));
          CostTypeVM.cleanupCostTypes(costTypes);
          const keyQuantityTypes = keyQuantityTypeDtos
            .filter((dto) => !dto.isDeleted)
            .map((dto) => KeyQuantityType.fromDto(dto));

          const uom = units; //units.uom;
          const libraryItems = library.items.filter((item) => !item.isDeleted);
          library.items = libraryItems;
          this.library = LibraryDataVM.fromDto(
            library,
            systemWbsTypes,
            systemWbses,
            costTypes,
            keyQuantityTypes,
            labEqDatabases,
            labEqCrews,
            laborRateTables,
            equipmentRateTables,
            formulas,
            uom
          );

          this.titleBarService.titleBarMode = TitleBarMode.CostLibrary;
          this.titleBarService.setTitleBarItem(this.library);

          this.selectedChipWbsHierarchies = this.library.wbsHierarchies.slice(); //.filter((wh) => !wh.wbsTypes[0].isJobCostCategory);
          this.setBreadcrumbs(this.library.name);
          this.systemWbsTypes = systemWbsTypes;
          this.costTypes = costTypes;
          if(this.assembliesContainerComponent) {
            this.assembliesContainerComponent.init(assemblies);
          }

          if (this.itemsContainerComponent) {
            this.itemsContainerComponent.libraryLoaded(this.library);
          }
          this._chipWbsHierarchies = undefined;
          this._chipCostCenters = undefined;
          this.busy = false;
          this.loadImportFields();
        }
      );
  }

  public categorizeEstimateItemFieldsForCostLibraryImport(
    fields: FieldInfo[],
    costTypes: CostTypeVM[],
    wbsTypes: WbsType[],
    wbsCategoryLabel: string
  ): DisplayCategory[] {
    const displayCategories: DisplayCategory[] = [];
    let category: DisplayCategory;
    let match: string;
    let members: FieldInfo[];

    members = fields.filter((f) => Item.importableFieldNames.indexOf(f.fieldName) >= 0);

    members = members.filter((f) => !(f.fieldName === 'id' || f.fieldName.endsWith('Id')));

    members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
    // no category name will result in a flat list with no header

    category = new DisplayCategory('', '', members);

    displayCategories.push(category);

    // the costType fields after the item fields, one section per type
    const costItemFieldName = FieldPath.nameof<Item>('costItemsByCode');

    costTypes.forEach((ct) => {
      let importableFieldNames: string[];
      if (ct.costCategory === CostCategory.Material) {
        importableFieldNames = ItemFormCostRowColumns.genericColInfosCostLibMat.map(costItem => costItem.fieldName);
      } else if (ct.costCategory === CostCategory.Labor) {
        importableFieldNames = ItemFormCostRowColumns.genericColInfosCostLibLabor.map(costItem => costItem.fieldName);
      } else if (ct.costCategory === CostCategory.Equipment) {
        importableFieldNames = ItemFormCostRowColumns.genericColInfosCostLibLabor.map(costItem => costItem.fieldName);
        // TODO: remove when we add Equipment Rate Tables
        importableFieldNames.remove(FieldPath.nameof<Cost>("code"));
      } else {
        importableFieldNames = ItemFormCostRowColumns.genericColInfosCostLib.map(costItem => costItem.fieldName);
      }

      members = [];
      importableFieldNames.forEach((fn) => {
        match = FieldPath.makeObjectPath(costItemFieldName, ct.code, fn);
        const matchField = fields.firstOrDefault((fi) => fi.fieldName === match);
        if (matchField) {
          members.push(matchField);
        }
      });

      members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

      category = new DisplayCategory(ct.name, 'ticons ticons-' + ct.iconName, members);

      displayCategories.push(category);
    });

    // the wbsType fields (code and name only) after the costType fields
    const wbsItemFieldName = FieldPath.nameof<Item>('wbsItemsByCode');

    // just lowest wbsTypes (e.g. BNi Minor Section)
    wbsTypes = wbsTypes.filter((wt) => wt.wbsHierarchy && wt.wbsHierarchy.wbsTypes.last() == wt);

    members = [];
    fields.forEach((fieldInfo) => {
      wbsTypes.forEach((wt) => {
        const codeField = FieldPath.makeObjectPath(wbsItemFieldName, wt.code, FieldPath.nameof<WbsType>('code'));
        const nameField = FieldPath.makeObjectPath(wbsItemFieldName, wt.code, FieldPath.nameof<WbsType>('name'));
        if (fieldInfo.fieldName === codeField || fieldInfo.fieldName === nameField) {
          members.push(fieldInfo);
        }
      });
    });

    members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

    category = new DisplayCategory(wbsCategoryLabel, 'ticons ticons-wbs_type', members);
    displayCategories.push(category);

    displayCategories.forEach((dc) => {
      dc.memberNameProperty = FieldPath.nameof<FieldInfo>('fieldDisplayName');
      dc.memberKeyProperty = FieldPath.nameof<FieldInfo>('fieldName');
    });

    return displayCategories;
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
      this.sub = undefined;
    }
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.titleBarService.clear();
  }

  // Snackbar stuff
  public showSnackbar(
    message: string,
    actionType: SnackbarEntryActionType,
    messageType: SnackbarEntryMessageType,
    reloadItems?: boolean
  ) {
    this._snackbarService.show('Cost Library', messageType, message, actionType);
    if (reloadItems) {
      this.reloadItems();
    }
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('costLibrary.title'), '/libraries')
    );
    if (!this.addAssembly) {
      this.breadcrumbItems.push(BreadcrumbItem.createClickItem(libName, ''));
    } else {
      this.breadcrumbItems.push(BreadcrumbItem.createClickItem(this.library.name, this.library.id));
      this.breadcrumbItems.push(
        BreadcrumbItem.createClickItem(
          this.translation.translate(
            this.isEditAssembly ? 'costLibrary.editAssembly' : 'costLibrary.createAssembly.createAssemblyButtonText'
          ),
          ''
        )
      );
    }

    this.setFilterSource();
    const element = document.getElementById('add-itemButton');
    if (element) {
      element.focus();
    }
  }

  navigateTo(url: string) {
    this.router.navigate([url]);
  }

  onKeyUpBreadcrumb(event: KeyboardEvent, url: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.navigateTo(url);
    }
  }

  // May not needed if receiving SignalR for ME
  onLibraryUpdated(value: { library: LibraryDataDto; fieldName: string; extra?: any }) {
    switch (value.fieldName) {
      case nameof<LibraryDataDto>('name'):
        this.library.name = this.breadcrumbItems[1].label = value.library.name;
        break;
      case nameof<LibraryDataDto>('isOnline'):
        this.library.isOnline = value.library.isOnline;
        break;
      case nameof<LibraryDataDto>('costCenters'):
        const ccDto = new CostCenterDto();
        ccDto.name = value.extra as string;
        ccDto.libraryId = this.library.id;
        this.busy = true;
        // Adding the first CC will convert items' cost entries from default, AND enable pricing
        this.costCenterService.add(ccDto).subscribe(
          (data) => {
            this.busy = false;
            ccDto.id = data.id;
            const ccVM = CostCenterVM.fromDto(ccDto);
            this.library.addCostCenter(ccVM);
            // Tell CC panel
            this.chipPanelService.chipAdded.emit({ panelId: 'panelCostCenters', vm: ccVM });
            // and items

            if (this.library.items) {
              if (this.library.costCenters.length === 1) {
                this.library.items.forEach((item) =>
                  CostTypeVM.costCenterSwitchInItemCosts(item.costs, ccVM, undefined)
                );
              } else {
                this.library.items.forEach((item) =>
                  CostTypeVM.costCenterAddToItemCosts(item.costs, ccVM, () => new CostVM())
                );
              }
            }

            if (this.itemsContainerComponent) {
              // Gee, check it for UT
              // Due to bug 3027 commented this....guess the CC length will always be 1 when adding with pricing toggle
              // if (this.library.costCenters.length === 1) {
              this.itemsContainerComponent.costCenterSwitched(ccVM, undefined);
              // } else {
              this.itemsContainerComponent.costCenterAdded(ccVM);
              // }
            }
            this.getLastModified();
          },
          (error) => {
            this.busy = false;
            // TODO: Show error to user?
            console.log('Error adding cost center', error);
          }
        );
        break;
    }

    if (value.library) {
      this.library.lastModified = value.library.lastModified;
      this.library.lastModifiedBy = value.library.lastModifiedBy;
    }
  }

  private getLastModified() {
    this.costLibraryService.getById(this.library.id).subscribe(
      (data: LibraryDataDto) => {
        this.library.lastModified = data.lastModified;
        this.library.lastModifiedBy = data.lastModifiedBy;
      },
      (error) => {
        if (error) {
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
          this.showSnackbar(
            this.translation.translate('errorMessageForServiceFailures.loadingData'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error
          );
        }
      }
    );
  }

  // this does not add the item to the DB.  The specifications call for the item to be added to the DB when the user gives the
  // the item a unique code, so that is handled in the ItemFormItemRowComponent
  addItem() {
    // Validating the items radio button is enabled for adding CL item
    if (this.itemSelected) {
      // Filtering and adding item are kind of exclusive: It makes no sense to filter the only expanded item, and new item added from expansion
      // may be filtered out if filter condition isn't met. So for adding item, filtering must be turned off; but for filtering, collapsing expanded item
      // may hide errors (like duplicate code) returned from server after collapsing.
      // not using the filter feature for now but leaving code here for now
      // if (this.showFilter) {
      //    this.filterButton.buttonClicked();
      //}

      const item = new ItemVM();
      item.libraryId = this.library.id;
      //item.library = this.library;
      item.id = undefined;
      item.code = undefined;
      item.takeoffUnit = '';
      item.formulaId = '';
      item.imageName = undefined;
      item.imageId = undefined;
      item.isTaxable = false;

      item.costs = {};
      item.wbses = {};

      if (this.itemsContainerComponent.addItemRow(item)) this.library.items?.push(item);
    } else {
      this.addAssembly = true;
      this.setBreadcrumbs(this.library.name);
    }
  }

  // TODO: Disable import btn when adding/importing add add btn when importing
  // fileBrowse() {
  //   const elem = document.getElementById('fileImport') as HTMLInputElement;
  //   elem.click();
  // }

  importItems(options: ImportOptions) {
    const isItemsImport = true;

    if (!options || !options.file) 
      return;

      const empty = { fieldName: "", fieldDisplayName: "", dataType: DataType.String} as FieldInfoBase;
      const mappedItems: FieldInfoBase[] = [];
      const availableItems = options.availableItems as FieldInfoBase[];
      for (let ix = 0; ix < options.mappedItems.length; ix++) {
        const mf = options.mappedItems[ix] as FieldInfoBase;
        let ixdisplay = -1;
        if (mf) {
          ixdisplay = availableItems.findIndex(fdn => fdn.fieldName === mf.fieldName);
        }
  
        if (ixdisplay >= 0) {
          mappedItems.push(availableItems[ixdisplay]);
        } else {
          mappedItems.push(empty); // to maintain column order - this means don't import this column
        }
      };
  

    const formData: FormData = new FormData();
    formData.append('file', options.file, options.file.name);
    formData.append('columns', mappedItems.map(item => item.fieldName).join('\t')); //tab separated list of field names. An empty column means don't import that column.
    formData.append('hasHeaders', options.hasColumnHeadings.toString());

    this.busy = true;
    this.costLibraryService.importItems(this.library.id, formData).subscribe(
      (data: LibraryDataDto) => {
        this.busy = false;
        if (data) {
          this.library.lastModified = data.lastModified;
          this.library.lastModifiedBy = data.lastModifiedBy;
          this.showSnackbar(
            this.translate('modalPopup.importConfirmationMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Success,
            isItemsImport
          );
        } else {
          this.showSnackbar(
            this.translate('modalPopup.importErrorMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error,
            isItemsImport
          );
        }
        //this.loadLibrary();
      },
      (err) => {
        this.busy = false;
        //Check to capture time out.
        if (err.status === 504) {
          this.showSnackbar(
            this.translate('modalPopup.importConfirmationMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Success,
            isItemsImport
          );
        } else {
          this.showSnackbar(
            this.translate('modalPopup.importErrorMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error,
            isItemsImport
          );
        }
      }
    );
  }

  // Wbs Types Stuff

  /**
   * Gets suggestions of possible Wbs types based on the provided string.
   * @param value The string value to find suggestions for.
   * @returns An array of suggested Wbs types that may match the provided string value.
   * @
   */
  getAddWbsHierarchySuggestions(value: string): WbsHierarchy[] {
    value = FieldUtils.toLocaleLowerCase(value);
    let suggestions = this.library.allSelectableWbsHierarchies
      // Filter to those wbs types that have not already been added.
      .filter((swt) => this.library.wbsHierarchies.every((wt) => wt.id !== swt.id))
      // Filter to those wbs types that contain the string value (case insensitive).
      .filter((swt) => FieldUtils.toLocaleLowerCase(swt.name).includes(value))
      // Filter out the job cost category types
      //.filter((swt) => swt.wbsTypes && swt.wbsTypes[0] && swt.wbsTypes[0].isJobCostCategory)
      // Filter out offline types
      .filter((swt) => swt.isOnline);
    // Filter out children of hierarchical types
    //.filter((swt) => !swt.parent);

    suggestions = suggestions.filter((i, index) => suggestions.findIndex((item) => item.id === i.id) === index);
    if (suggestions.length > 0) {
      return suggestions.sort((a, b) => FieldUtils.compareStrings(a.name, b.name));
    }

    /*const noResults = new WbsTypeVM();
    noResults.id = undefined;
    noResults.name = this.translate('noMatchesFound');*/

    return []; //noResults
  }

  public translate(key: string): string {
    return this.translation.translate('costLibrary.' + key);
  }

  getChipCostCenters(): CostCenterVM[] {
    if (this.library && this.library.costCenters && !this._chipCostCenters) {
      // Make a shallow copy
      this._chipCostCenters = this.library.costCenters.slice();
    }

    return this._chipCostCenters;
  }

  // get the library wbs types (minus job cost category)
  getChipWbsHierarchies(): WbsHierarchy[] {
    //this works but then somehow makes the above getAddWbsHierarchySuggestions never get called
    //return this.library.wbsTypes.filter(wt => !wt.isJobCostCategory);

    //so...
    if (this.library && this.library.wbsHierarchies && !this._chipWbsHierarchies)
      this._chipWbsHierarchies = this.library.wbsHierarchies.slice();

    return this._chipWbsHierarchies;
  }

  addWbsTypeValidator(value: string): string {
    return undefined;
  }

  onWbsHierarchyAdd(addMe: WbsHierarchy | undefined) {
    if (!addMe || addMe.id === undefined) {
      this.chipPanelService.doneAdding.emit('panelWbsTypes');
      return;
    }

    if (this.pendingAddWbsHierarchyIds.any((id) => id === addMe.id)) {
      return;
    }
    this.pendingAddWbsHierarchyIds.push(addMe.id);

    const patch = new JsonPatch();
    patch.add('/workBreakdownTypeIds/-', addMe.id);

    this.costLibraryService.update(this.library.id, patch).subscribe(
      (data: LibraryDataDto) => {
        this.library.addWbsHierarchy(addMe);
        this.chipPanelService.chipAdded.emit({ panelId: 'panelWbsTypes', vm: addMe });
        this.chipPanelService.doneAdding.emit('panelWbsTypes');
        this.library.lastModified = data.lastModified;
        this.library.lastModifiedBy = data.lastModifiedBy;
        this._chipWbsHierarchies = undefined;

        // we are making an assumption here that newly added chips are set to "selected" when added
        this.selectedChipWbsHierarchies.push(addMe);
        // For expanded row to resize tabs
        this.tabResize = true;

        this.pendingAddWbsHierarchyIds.remove(addMe.id);

        // Focus on Add WBS
        const element = document.getElementById('panelWbsTypesAddButton');

        if (element) {
          element.focus();
        }
      },
      (err) => {
        this.chipPanelService.doneAdding.emit('panelWbsTypes');
        console.log(err); // TODO: Handle error correctly.
        this.pendingAddWbsHierarchyIds.remove(addMe.id);
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.updatingLibrary'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    );
    this.tabResize = false;
  }

  onRemoveWbsHierarchy(id: string) {
    const ids: string[] = [];
    const wbsHierarchies: WbsHierarchy[] = [];
    let wbsTypes: WbsTypeVM[] = [];

    const seletedWbsToRemove = this.library.wbsHierarchies.find((i) => i.id === id);

    this.library.wbsHierarchies.forEach((wh) => {
      if (wh.id !== id) {
        wh.wbsTypes.forEach((wt) => {
          wbsTypes.push(wt);
        });

        wbsHierarchies.push(wh);
      } else {
        ids.push(wh.id);
      }
    });

    if (ids.length == 0) ids.push(id);

    this.library.wbsHierarchies = wbsHierarchies;
    this.library.wbsTypes = wbsTypes;

    // const patch = new JsonPatch();
    // patch.replace('/workBreakdownTypeIds', ids);

    this.busy = true;

    // TODO: API removes WBS items of id; may use different end point
    //this.costLibraryService.update(this.library.id, patch).subscribe(

    this.removeWbsHierarchyIds.push(ids[0]);
    this.costLibraryService.removeWbs(this.library.id, ids).subscribe(
      (data: LibraryDataDto) => {
        this.selectedChipWbsHierarchies.findAndRemove((wh) => wh.id === id);
        this.chipPanelService.chipRemoved.emit({ panelId: 'panelWbsTypes', dataId: id });
        if (data) {
          this.library.lastModified = data.lastModified;
          this.library.lastModifiedBy = data.lastModifiedBy;
        }
        this._chipWbsHierarchies = undefined;
        this.busy = false;

        this.library?.items?.forEach((item) => {
          const bottomType = seletedWbsToRemove.wbsTypes.last(); // the bottom level of the hierarchy
          if (item && bottomType && item.hasWbsItemByWbsTypeCode(bottomType.code)) {
            const itemWbs = item.getWbsItemByWbsTypeCode(bottomType.code); // items are only attached to the bottom level of a hierarchy
            if (itemWbs) {
              delete item.wbses[bottomType.code];
            }
          }
        });
      },
      (err) => {
        this.busy = false;
        console.log(err); // TODO: Handle error correctly.
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.updatingLibrary'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    );
  }

  onSelectWbsHierarchy(what: ChipSelection) {
    this.selectedChipWbsHierarchies = [];
    console.log('onSelectWbsHierarchy ' + JSON.stringify(what));
    const nsel = what.selected.length;
    for (let ix = 0; ix < nsel; ix++) {
      const id = what.selected[ix].substring('panelWbsTypes-'.length);
      const wh = this.library.allSelectableWbsHierarchies.find((wh) => wh.id === id);
      console.log('length:' + this.selectedChipWbsHierarchies.length);
      if (wh) {
        this.selectedChipWbsHierarchies.push(wh);
      }
    }

    // For expanded row to resize tabs
    this.tabResize = true;
  }

  wbsTypeToStringFormatter(wbsTypeOrHierarchy: { name: string }): string {
    return (wbsTypeOrHierarchy && wbsTypeOrHierarchy.name) || '';
  }

  addCostCenter() {
    const name = this.costCenterInput.value.trim();
    // Do nothing if empty or error
    if (name === '' || this.costCenterInput.hasError) return;

    const dto = new CostCenterDto();
    dto.name = name;
    dto.libraryId = this.library.id;
    this.busy = true;

    this.costCenterService.add(dto).subscribe(
      (data) => {
        this.busy = false;
        this.costCenterAdded(data);
        this.getLastModified();
      },
      (error) => {
        this.busy = false;
        // TODO: Show error to user?
        console.log('Error adding cost center', error);
      }
    );
  }

  onCostCenterEditorFocusOut() {
    if (!this.costCenterInput.hasError && !this.costCenterInput.hasValue) {
      this.chipPanelService.doneAdding.emit('panelCostCenters');
    }
  }

  // public for testing
  costCenterAdded(dto: CostCenterDto) {
    if (!this.costCenterInput.hasError) {
      this.chipPanelService.doneAdding.emit('panelCostCenters');
      const vm = CostCenterVM.fromDto(dto);
      this.library.addCostCenter(vm);
      // Required for update
      this._chipCostCenters = undefined;

      this.chipPanelService.chipAdded.emit({ panelId: 'panelCostCenters', vm: vm });
      this.addingCostCenter = false;

      if (this.library.items) {
        this.library.items.forEach((item) => CostTypeVM.costCenterAddToItemCosts(item.costs, vm, () => new CostVM()));
      }

      if (this.itemsContainerComponent) this.itemsContainerComponent.costCenterAdded(vm);
    }
  }
  onSelectCostCenter(selection: ChipSelection) {
    const newSelection: CostCenterVM[] = [];
    selection.selected.forEach((chipId) => {
      const index = chipId.indexOf('-');
      const id = chipId.substr(index + 1);

      const vm = this.library.costCenters.firstOrDefault((wt) => wt.id === id);
      if (vm) newSelection.push(vm);
    });

    this.itemsContainerComponent.filterCostCenters(newSelection);
    // For expanded row to resize tabs
    this.tabResize = true;
  }

  removeCostCenter(id: string) {
    const cc = this.library.costCenters.mustFind((c) => c.id === id);
    if (this.library.costCenters.length > 1) {
      this.busy = true;

      this.costCenterService.delete(id).subscribe(
        () => {
          this.busy = false;
          this.library.removeCostCenter(cc);
          // Don't update here; subtle bug happened: Last chip "a" is displayed instead of "b" when re-enabling pricing
          // Uncommenting below line because if we remove CC in assemblies page and switch to items page, the removed CC chip is retained.
          // Due to some breakage in 2942 commented here but updated in assembly radiobutton.
          // this._chipCostCenters = undefined;
          if (this.library.items)
            this.library.items.forEach((item) => CostTypeVM.costCenterDeleteFromItemCosts(item.costs, cc.name));

          if (this.itemsContainerComponent) this.itemsContainerComponent.costCenterDeleted(cc.name);

          this.chipPanelService.chipRemoved.emit({ panelId: 'panelCostCenters', dataId: id });
          this.getLastModified();
        },
        (error) => {
          this.busy = false;
          console.log('Error deleting cost center', error);
        }
      );
    } else {
      // Deleting the last CC will convert items' cost entries to default, AND disable pricing
      const costCenterInputerrorCode = this.costCenterInput.errorCode;
      this.busy = true;

      this.costCenterService.delete(id).subscribe(
        () => {
          this.busy = false;
          this.library.removeCostCenter(cc);
          // But update here
          this._chipCostCenters = undefined;
          this.chipPanelService.chipRemoved.emit({ panelId: 'panelCostCenters', dataId: cc.id });
          if (costCenterInputerrorCode !== CostCenterErrorCodes.costCenterAlreadyExists) {
            this.library.items.forEach((item) =>
              CostTypeVM.costCenterSwitchInItemCosts(item.costs, undefined, cc.name)
            );

            if (this.itemsContainerComponent) this.itemsContainerComponent.costCenterSwitched(undefined, cc.name);
          }
          this.getLastModified();
        },
        (error) => {
          this.busy = false;
          console.log('Error deleting cost center', error);
        }
      );
    }
    // Clear this error if applicable
    if (this.costCenterInput.errorCode === CostCenterErrorCodes.costCenterAlreadyExists) {
      //const c1 = this.library.costCenters.length > 1 && cc.name.localeCompare(this.costCenterInput.value, undefined, { sensitivity: 'base' }) === 0;
      // not sure why this comparison was using "{ sensitivity: 'base' }"  above, but preserving that
      const c1 =
        this.library.costCenters.length > 1 &&
        FieldUtils.compareStrings(cc.name, this.costCenterInput.value, true, true);

      if (c1 || this.library.costCenters.length >= 0) {
        if (cc.name == this.costCenterInput.value) {
          this.costCenterInput.clearError();
          setTimeout(() => {
            this.addCostCenter();
            this.costCenterInput.value = '';
          }, 500);
        }
        if (c1) {
          setTimeout(() => {
            const elem = document.getElementById('panelCostCenters-editor');
            if (elem) elem.focus();
          }, 500);
        }
      }
    }
  }

  onCostCenterRenamed(dto: CostCenterDto) {
    const vm = this.library.costCenters.mustFind((cc) => cc.id === dto.id);
    const oldName = vm.name;
    vm.name = dto.name;

    if (this.library.items)
      this.library.items.forEach((item) => CostTypeVM.costCenterRenameInItem(item.costs, vm, oldName));

    if (this.itemsContainerComponent) {
      this.itemsContainerComponent.costCenterRenamed(vm, oldName);
    }

    this.getLastModified();
    this.chipPanelService.chipRenamed.emit({ panelId: 'panelCostCenters', dataId: dto.id, newName: dto.name });
    if (this.costCenterInput.errorCode === CostCenterErrorCodes.costCenterAlreadyExists) {
      if (oldName == this.costCenterInput.value && dto.name != this.costCenterInput.value) {
        this.costCenterInput.errorCode = '';
        this.addCostCenter();
      }
    }
  }

  validateCostCenterInputKey() {
    if (this.costCenterInput.value.length > CostCenterDto.constraints.name.maxLength) {
      this.costCenterInput.errorCode = 'chipNameMaxLength';
      this.costCenterInput.errorArgs = { maxLength: CostCenterDto.constraints.name.maxLength };
      return false;
    }
    this.costCenterInput.errorCode = '';
    return true;
  }

  validateCostCenterInputBlur() {
    if (this.costCenterInput.dirty) {
      const ln = FieldUtils.toLocaleLowerCase(this.costCenterInput.value.trim());
      if (this.library.costCenters.any((p) => FieldUtils.toLocaleLowerCase(p.name) === ln)) {
        this.costCenterInput.errorCode = CostCenterErrorCodes.costCenterAlreadyExists;
        return false;
      }
    }
    return true;
  }

  // WBS stuff
  // private async AddWbsType(wbsTypeIn: WbsTypeDto) {
  //   let wbsType: WbsTypeDto;

  //   try {
  //     let wbstype$ = this.wbsTypeService.add(wbsTypeIn);
  //     wbsType = await wbstype$.toPromise();
  //   } catch (err) {
  //     console.log(err.message);
  //   }

  //   return wbsType;
  // }

  // private async AddWbs(wbsIn: WbsDto) {
  //   let wbs: WbsDto;

  //   try {
  //     let wbs$ = this.wbsService.add(wbsIn);
  //     wbs = await wbs$.toPromise();
  //   } catch (err) {
  //     console.log(err.message);
  //   }

  //   return wbs;
  // }

  // private async UpdateLibraryWbs(library: LibraryDto) {

  //   try {
  //     let patch = new JsonPatch();
  //     patch.replace("workBreakdownTypeIds", library.workBreakdownTypeIds);
  //     let library$ = this.costLibraryService.update(this.library.id, patch);
  //     await library$.toPromise();
  //   } catch (err) {
  //     console.log(err.message);
  //   }
  // }

  // private async importChildren(wbsTypes: WbsTypeDto[], parentLevel: number, parent: WbsDto, nChildren: number) {
  //   for (let ix = 0; ix < nChildren; ix++) {
  //     let wbs = new WbsDto();
  //     wbs.code = parent.code + (ix + 1);
  //     wbs.name = wbsTypes[parentLevel + 1].name + " " + parent.code + (ix + 1);
  //     wbs.parentWorkBreakDownId = parent.id;
  //     wbs.workBreakDownTypeId = wbsTypes[parentLevel + 1].id;
  //     wbs = await this.AddWbs(wbs);

  //     if (parentLevel + 2 < wbsTypes.length) {
  //       await this.importChildren(wbsTypes, parentLevel + 1, wbs, nChildren);
  //     }
  //   }
  // }

  // importTestData() {
  //   this.wbsTypeService.get().subscribe(
  //     data => {
  //       let wbsTypes = data as WbsTypeDto[];
  //       if (wbsTypes.length == 0) {
  //         let ok = confirm("Click OK to create 4-level CSI system wbs test data");
  //         if (ok)
  //           this.importTestWbses();
  //       } else {
  //         alert("System wbs data already exists");
  //       }
  //     },
  //     error => {

  //     });
  // }

  // private async importTestWbses() {
  //   //create a 4 level csi type hierarchy
  //   var hier4 = ["CSI", "Div", "Maj", "Min", "Sec"];
  //   var wbsTypes: WbsTypeDto[] = [];
  //   for (let ix = 0; ix < hier4.length; ix++) {
  //     let wbstype = new WbsTypeDto();
  //     wbstype.order = ix + 1;
  //     wbstype.code = hier4[ix];
  //     wbstype.name = hier4[ix];
  //     if (ix > 0)
  //       wbstype.parentWorkBreakDownTypeId = wbsTypes[ix - 1].id;

  //     wbstype = await this.AddWbsType(wbstype);
  //     wbsTypes[ix] = wbstype;
  //   }

  //   //create heir4 wbses
  //   let level = 1;
  //   for (let ix = 0; ix < 3; ix++) {
  //     let wbs = new WbsDto();
  //     wbs.code = "" + (ix + 1);
  //     wbs.name = wbsTypes[level].name + " " + (ix + 1);
  //     wbs.workBreakDownTypeId = wbsTypes[level].id;
  //     wbs = await this.AddWbs(wbs);

  //     await this.importChildren(wbsTypes, level, wbs, 3);
  //   }

  //   let library = new LibraryDto();
  //   library.id = this.library.id;
  //   library.name = this.library.name;
  //   library.notes = this.library.notes;
  //   library.workBreakdownTypeIds = [];
  //   library.workBreakdownTypeIds.push(wbsTypes[0].id);
  //   await this.UpdateLibraryWbs(library);

  //   //this.library.wbsTypes.push(csiWbsType);
  //   //library.systemWbsTypes.push(csiWbsType);
  // }

  // Filtering stuff
  toggleFilter() {
    this.showFilter = !this.showFilter;
    if (!this.showFilter) {
      this.filterSourceComp = [];
    } else {
      // Also do this
      this.setFilterSource();
    }
  }

  updateSearchResult(result: any[]) {
    this.itemsContainerComponent.itemsFiltered(result);
  }

  private setFilterSource() {
    // Library is loaded already
    this.dataItemCode = new FilterSource('code', this.translate('filterItemCode'));
    // May just use item codes now that they're unique in a library
    this.dataItemCode.source = this.existingItems;
    // Use ItemVM.code as display
    this.dataItemCode.textName = 'code';
    this.dataItemCode.filterFunc = CostLibraryComponent.filterByItemCode;
    this.dataItemCode.useCondition = true;
    this.dataItemCode.condition = new NoneCondition();
    this.dataItemCode.isDataNullable = false;
    this.dataItemCode.useValue = false;

    this.dataCostType = new FilterSource('costs', this.translate('filterCostType'));
    // Use CostType.name as display by default
    // Enable condition in future
    this.dataCostType.filterFunc = CostLibraryComponent.filterByCostType;

    this.dataDescription = new FilterSource('description', this.translation.translate('itemsContainer.description'));
    this.dataDescription.textName = 'description';
    this.dataDescription.source = this.existingItems;
    this.dataDescription.filterFunc = CostLibraryComponent.filterByProp;
    this.dataDescription.useCondition = true;
    this.dataDescription.condition = new NoneCondition();
    this.dataDescription.isUnique = true;
    this.dataDescription.useValue = false;

    this.filterSource = [this.dataItemCode, this.dataCostType, this.dataDescription];

    this.updateItemCostTypesForFilter(false);
  }

  private updateItemCostTypesForFilter(initSource: boolean = true) {
    this.library.updateItemCostTypes();

    // Use library's cost types that are used by its items (costs)
    this.costTypesWithNone = [];

    if (this.library.items.length > 0) {
      if (this.library.items.any((it) => Object.keys(it.costs).length === 0)) {
        const ctNone = new CostTypeVM();
        ctNone.id = CostLibraryComponent.noneCtId;
        ctNone.name = this.translation.translate('filterBlank');
        this.costTypesWithNone.push(ctNone);
      }

      this.library.systemCostTypes?.forEach((ct) => {
        if (this.library.itemUsesCostTypeById(ct.id)) {
          this.costTypesWithNone.push(ct);
        }
      });
    }

    this.dataCostType.source = this.costTypesWithNone;
    if (initSource) {
      this.dataCostType.initDisplaySource();
    }
  }

  onItemFieldChanged(changes: { item: ItemVM; trackableChangeUpdate: TrackableChangeUpdate }) {
    this.getLastModified();
    const values = changes.trackableChangeUpdate.toValues;
    const fieldName = changes.trackableChangeUpdate.baseChangeFieldName;
    const item = changes.item;

    switch (fieldName) {
      case 'id':
        // Since dataItemCode uses library.items as its source, add the item to recordSrc backup
        [this.dataItemCode, this.dataDescription].forEach((fs) => {
          fs.addItem(item);
          fs.updateFoundItems();

          if (fs.filterComponent && fs.filterComponent.originalRecordSrc) {
            const target = fs.filterComponent.originalRecordSrc.firstOrDefault((rs) => rs.id === item.id);
            if (!target) fs.filterComponent.originalRecordSrc.push(item);
          }
        });

        const restored = changes.trackableChangeUpdate.toValues['id'] && changes.trackableChangeUpdate.fromValues['id'];

        if (restored) {
          this.updateItemCostTypesForFilter();
        }
        break;
      case FieldPath.nameof<ItemVM>('code'):
      case FieldPath.nameof<ItemVM>('description'):
        const fs = fieldName === FieldPath.nameof<ItemVM>('code') ? this.dataItemCode : this.dataDescription;
        const filter = fs.dispalySource.firstOrDefault((it) => it.value === item.id);
        if (filter) {
          filter.text = item[fieldName];
          fs.updateFoundItems();
        } else {
          fs.source = this.existingItems;
        }
        break;
      case ItemFieldNames.costTypes:
        this.updateItemCostTypesForFilter();
        break;
    }
  }

  onItemDeleted(item: ItemVM) {
    this.getLastModified();
    this.updateItemCostTypesForFilter();

    [this.dataItemCode, this.dataDescription].forEach((fs) => {
      const filter = fs.dispalySource.firstOrDefault((f) => f.value === item.id);
      if (filter) {
        // Remove its filter
        fs.dispalySource.remove(filter);
        fs.updateFoundItems();

        // Since dataItemCode uses library.items as its source, remove the item from recordSrc backup
        if (fs.filterComponent && fs.filterComponent.originalRecordSrc) {
          const target = fs.filterComponent.originalRecordSrc.firstOrDefault((rs) => rs.id === item.id);
          if (target) {
            fs.filterComponent.originalRecordSrc.remove(target);
          }
        }
      }
    });
  }
  // End Filtering stuff

  // Radio button
  onRadioButtonSelected(type: string) {
    if (type === 'itemSelected') {
      this.itemSelected = true;
      this.saveUserAppData();
      if (this.costCenterInput.errorCode === CostCenterErrorCodes.costCenterAlreadyExists) {
        this.costCenterInput.value = '';
        this.costCenterInput.clearError();
      }
    } else if (type === 'assembliesSelected') {
      this.itemSelected = false;
      //Turn off filter
      this.showFilter = false;
      this.saveUserAppData();

      if (this.library && this.library.items) {
        const newRow = this.library.items.find((i) => i.isNewRow === true);
        if (newRow) {
          this.library.items.remove(newRow);
        }
      }
      // Updated here
      this._chipCostCenters = undefined;
      if (this.costCenterInput.errorCode === CostCenterErrorCodes.costCenterAlreadyExists) {
        this.costCenterInput.value = '';
        this.costCenterInput.clearError();
      }
    }
  }

  saveUserAppData() {
    let selection: UserAppSettingsCostLibraryItemsOrAssemblies;
    if (this.itemsOrAssembliesSelections && this.itemsOrAssembliesSelections.length > 0) {
      selection = this.itemsOrAssembliesSelections.find((i) => i.selectedCostLibraryId === this.costLibraryId);
    }
    
    if (selection) {
      this.itemsOrAssembliesSelections.remove(selection);
    }

    this.itemsOrAssembliesSelection.itemsSelected = this.itemSelected;
    this.itemsOrAssembliesSelection.selectedCostLibraryId = this.costLibraryId;
    this.itemsOrAssembliesSelections.push(this.itemsOrAssembliesSelection);

    const userDataModelValue = {} as UserDataModelValue;
    userDataModelValue.itemsOrAssembliesSelections = this.itemsOrAssembliesSelections;
    this.userAppSettingManager.setSettingByKeys(userDataModelValue.itemsOrAssembliesSelections, FieldPath.nameof<UserDataModelValue>("itemsOrAssembliesSelections"));
  }

  onKeyUpRadioButtonSelection(event: KeyboardEvent, type: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onRadioButtonSelected(type);
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Tab && event.shiftKey) {
      const element = this.panelWbsTypesEditor?.input?.nativeElement as HTMLInputElement;
      if (element) {
        element.blur();
      }
    }
  }

  navigateToItems() {
    this.addAssembly = false;
    this.assemblyData = undefined;
    this.assemblyNameHasError = false;
    this.isEditAssembly = false;
    this.setBreadcrumbs(this.library.name);
  }

  assemblyNameError(event: boolean) {
    this.assemblyNameHasError = event;
  }

  wbsLoaded(event: boolean) {
    if (event) {
      this.removeWbsHierarchyIds = [];
    }
  }
  assemblyList(event: Assembly) {
    this.assemblyData = event;
  }

  assemblyToggle(event: AssemblyToggleItem) {
    this.assemblyToggleItem = event;
  }

  editAssembly(assembly: Assembly) {
    this.addAssembly = true;
    this.assemblyData = assembly;
    this.isEditAssembly = true;
    this.setBreadcrumbs(this.library.name);
  }

  // tabResize() {
  //   // For expanded row to resize tabs
  //   // Due to MEPTW-3343 commenting this...by commenting this,it will affect the resizing of tab in item row.
  //   // As for now we stay like this...
  //   if (this.itemsContainerComponent && this.itemsContainerComponent.expanded.isExpanded) {
  //     window.dispatchEvent(new Event('resize'));
  //   }
  // }

  get textInputPositionLeft() {
    //taken the Row width and left panel width to calculate the position
    const screenWidth =
      this.chipPanelRow.nativeElement?.getBoundingClientRect().width / 2 + (this.isLeftMenuExpand ? 306 : 100);
    const leftPosition = this.panelCostCentersEditor?.input?.nativeElement?.getBoundingClientRect().left - screenWidth;
    return leftPosition.toString() + 'px';
  }

  get textInputPositionTop() {
    const topPosition = this.panelCostCentersEditor?.input?.nativeElement?.getBoundingClientRect().top - 156;
    return topPosition.toString() + 'px';
  }

  itemsImportOk() {
    this.reloadItems();
  }

  reloadItems() {
    this._chipWbsHierarchies = undefined;
    this._chipCostCenters = undefined;
    this.itemsContainerComponent?.collapseRow();
    setTimeout(() => {
      this.loadLibrary();
    }, 500);
  }

  onKeyUpCostLibraryItemsImport(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Escape:
        this.costLibraryItemsImportModal.hide();
        break;
    }
  }
  
  loadImportFields(){
    const wbsTypesForImport: WbsTypeVM[] = [];
    this.systemWbsTypes.forEach((syswt) => {
      if (this.library.wbsTypes.firstOrDefault((lwt) => lwt.wbsHierarchyId == syswt.wbsHierarchyId))
        wbsTypesForImport.push(syswt);
    });

    // remove deleted costTypes for fieldname list
    this.costTypes = this.costTypes.filter((ct) => !ct.isDeleted);

    const fieldInfos = EstimateFieldsLoader.getEstimateItemFieldInfos(
      this.translation,
      EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(),
      this.costTypes,
      wbsTypesForImport
    );
    const wbsLabel = this.translation.translate('fieldDisplayNames.displayCategory.wbsHeader');
    const costItemDisplayCategories = this.categorizeEstimateItemFieldsForCostLibraryImport(
      fieldInfos,
      this.costTypes,
      wbsTypesForImport,
      wbsLabel
    );

    // build a list in the order the DisplayCats are, but just a fieldInfos
    let orderedFieldInfos: FieldInfo[] = [];
    costItemDisplayCategories.forEach((dc, index) => {
      dc.members.forEach((mem) => {
        let match = fieldInfos.firstOrDefault((fi) => fi.fieldName == mem[dc.memberKeyProperty]);
        if (match) 
          orderedFieldInfos.push(match);
      });
    });

    this.costLibraryItemsImportOptions.availableItems = orderedFieldInfos;
  }

  showCostLibraryItemsImportModal() {
    // MEPTW-4557 Cleared the mapped field options
    this.loadImportFields();
    this.costLibraryItemsImportOptions.mappedItems = [];
    this.costLibraryItemsImportModal.show();
  }

  closeCostLibraryItemsImportModal(options: ImportOptions) {
    if (options) {
      this.costLibraryItemsImportOptions = options;
      this.importItems(options);
    }
    this.costLibraryItemsImportModal.hide();
  }

  get costLibraryItemsImportModalStyle(): { [key: string]: string } {
    let width = 990;
    let height = 820;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: 'auto',
      top: 'calc(50% - ' + 360 + 'px)'
    };
  }

  findTextIn(findIn: string, textToFind: string, findMatchCase: boolean, findMatchWholeWord: boolean): boolean {
    return FieldUtils.findTextIn(findIn, textToFind, findMatchCase, findMatchWholeWord);
    /*
    if (!findMatchCase) {
      findIn = findIn.toLowerCase();
    }

    // for case-insensitive, textToFind must already have been converted to lower case when passed in (for efficiency)
    const ix = findIn.indexOf(textToFind);

    if (!findMatchWholeWord) return ix >= 0;

    if (ix < 0) return false;

    //whole word
    if(findMatchWholeWord) {
      const lengthOfFind = textToFind.length;
      const lengthOfFindIn = findIn.length;
      const before = ix === 0 || !findIn[ix - 1].isAlphaNumeric();
      const after = ix + lengthOfFind === lengthOfFindIn || !findIn[ix + lengthOfFind].isAlphaNumeric();
      return before && after;
    }
  */
  }

  findTextOnKeyDown(event: KeyboardEvent) {
    const key = event.key;
    const shift = event.shiftKey;

    switch (key) {
      case KeyboardEventKey.F3:
      case KeyboardEventKey.Enter:
        if (shift) {
        } else {
          let data: any[] = [];
          Object.assign(data, this.existingItems);
          this.findResultsIndex = [];
          data.forEach((item, i) => {
            if (
              this.findTextIn(item.code, this.findLogic.value, this.findMatchCase, this.findMatchWholeWord) ||
              this.findTextIn(item.description, this.findLogic.value, this.findMatchCase, this.findMatchWholeWord) ||
              this.findTextIn(item.takeoffUnit, this.findLogic.value, this.findMatchCase, this.findMatchWholeWord) ||
              this.findTextIn(
                this.getFormulaName(item.formulaId),
                this.findLogic.value,
                this.findMatchCase,
                this.findMatchWholeWord
              )
            ) {
              this.findResultsIndex.push(i);
            }
            if (this.findResultsIndex.length > 0) {
              this.currentSelectionIndex = 0;
              this.scrollTo = this.findResultsIndex[this.currentSelectionIndex];
              this.highlightRow = this.existingItems[this.scrollTo];
            }
          });
        }
        event.stopPropagation();
        event.preventDefault();
        break;
    }
  }

  getFormulaName(formulaID): string {
    let formula = this.library.formulas.find((f) => f.id === formulaID);
    return formula.name;
  }

  toggleFind() {
    this.showFind = !this.showFind;
  }

  onmatchcaseClick() {
    this.findMatchCase = true;
    this.findMatchWholeWord = false;
  }

  onmatchwholewordClick() {
    this.findMatchWholeWord = true;
    this.findMatchCase = false;
  }

  onFindNext() {
    if (this.findResultsIndex.length >= this.currentSelectionIndex) {
      this.scrollTo = this.findResultsIndex[this.currentSelectionIndex + 1];
      this.currentSelectionIndex = this.currentSelectionIndex + 1;
    } else {
      this.currentSelectionIndex = 0;
      this.scrollTo = this.findResultsIndex[this.currentSelectionIndex];
    }
    this.highlightRow = this.existingItems[this.scrollTo];
  }

  onFindPrevious() {
    if (this.findResultsIndex.length >= this.currentSelectionIndex && this.currentSelectionIndex > 0) {
      this.scrollTo = this.findResultsIndex[this.currentSelectionIndex - 1];
      this.currentSelectionIndex = this.currentSelectionIndex - 1;
    } else {
      this.currentSelectionIndex = this.findResultsIndex.length - 1;
      this.scrollTo = this.findResultsIndex[this.currentSelectionIndex];
    }
    this.highlightRow = this.existingItems[this.scrollTo];
  }

  get mergeModalStyle(): { [key: string]: string } {
    return {
      width: '400px',
      left: 'calc(50% - 200px)',
      height: '232px',
      top: `calc(50% - ${232 / 2}px)`,
    };
  }

  onMerge() {
    this.mergeModal.show();
  }

  onMergeCancel() {
    this.mergeModal.hide();
    this.clearSelectedCL();
  }

  onMergeConfirm() {
    const reloadData = true;
    this.busy = true;
    this.costLibraryService.mergeCostLibrary(this.selectedItem, this.costLibraryId).subscribe(
      (data: LibraryDataDto) => {
        this.busy = false;
        if (data) {
          this.library.lastModified = data.lastModified;
          this.library.lastModifiedBy = data.lastModifiedBy;
          this.showSnackbar(
            this.translate('modalPopup.mergeConfirmationMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Success,
            reloadData
          );
        } else {
          this.showSnackbar(
            this.translate('modalPopup.mergeErrorMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error,
            reloadData
          );
        }
      },
      (err) => {
        this.busy = false;
        if (err.status === 504) {
          this.showSnackbar(
            this.translate('modalPopup.mergeConfirmationMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Success,
            reloadData
          );
        } else {
          this.showSnackbar(
            this.translate('modalPopup.mergeErrorMessage'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error,
            reloadData
          );
        }
      }
    );

    this.mergeModal.hide();
    this.clearSelectedCL();
  }

  clearSelectedCL() {
    this.selectedItem = undefined;
  }

  onSelectedLibrary(selectedLibrary) {
    this.selectedItem = selectedLibrary;
  }

  initMergeDropdown() {
    this.mergeClLists = [];
    this.costLibraries.forEach((costLibrary) => {
      if (costLibrary.id !== this.costLibraryId) {
        const item = new DropdownItem(costLibrary.name);
        item.key = costLibrary.id;
        this.mergeClLists.push(item);
      }
    });
  }
}

export enum importStatus {
  imported = 0,
  error = 1,
}
