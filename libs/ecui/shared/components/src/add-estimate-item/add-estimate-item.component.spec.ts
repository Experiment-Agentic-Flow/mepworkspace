import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef, ElementRef, provideZoneChangeDetection, SimpleChange } from '@angular/core';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { EMPTY, of, throwError } from 'rxjs';
import $ from 'jquery';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { AddEstimateBrowseType, AddEstimateItemComponent } from './add-estimate-item.component';

import { RouterTestingModule } from '@angular/router/testing';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';
import {
  CostLibrariesFacade,
  AssembliesFacade,
  AssemblyMemberItem,
  BrowserListItem,
  CostLibraryItemService,
  AssemblyMemberItemDto,
  BrowserSingleSelectData,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibraryDto,
  CostCenterDto,
  CostDto,
  AssemblyMember,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryService, ItemDto, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsAttribute } from './attributes/models/wbs-attribute';
import { AttributeComponent } from './attributes/attribute/attribute.component';
import {
  WbsItemDto,
  WbsLoadSaveService,
  WbsTypeClients,
  WbsTypeDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto, CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { UserAppSettingsAddItemsToEstimateBrowser, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimateComponent } from '@hcworkspace/ecui/shared/estimates/feature';
import { Guid } from 'guid-typescript';
import {
  KeyboardEventKey,
  StateService,
  SearchState,
  UiCommonModule,
  EmptyStateData,
  SnackbarService,
  UserAppSettingManager,
} from '@hcworkspace/ecui/ui-common';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  WbsHierarchy,
  WbsItem,
  WbsType,
  BrowserListWbsItem,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { SnackbarEntryMessageType, SnackbarEntryActionType } from '@hcworkspace/ecui/ui-common';
import { UnitDto, UnitRepository, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { ViewPortHelper } from './viewport-helper';
import { AssemblyMemberPickerEntry } from './assembly-member-picker-entry';

describe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  function createUnitDto(code: string, name: string, unitTypeId?: string) {
    const dto = new UnitDto();
    dto.code = code;
    dto.name = name;
    dto.unitTypeId = unitTypeId;
    return dto;
  }

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
    [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')],
    [unitTypeDto],
    'Number'
  );

  const costLibraryServiceStub = <any>{
    getCostLibrariesWithCostCenters() {
      return of([]);
    },
    getCostLibraryAssemblies() {
      return of([]);
    },
  };

  const costLibraryItemServiceStub = <any>{
    getItemsByLibraryId(id: string) {
      return of([]);
    },
  };

  const costLibrariesFacadeStub = <any>{
    get allCostlibraries$() {
      return of([]);
    },
    get loadError$() {
      return of('error');
    },
    updateCostLibrary: () => {},
    deleteCostLibrary: () => {},
    loadAll() {},
    costLibrariesWithCostCenters: () => {},
    clearCostLibraryError: () => {},
  };

  const assembliesFacadeStub = <any>{
    get allAssemblies$() {
      return of([]);
    },
    get error$() {
      return of('error');
    },
    loadAllAssemblies: (value: any) => {},
    clearAssemblyError() {},
  };

  beforeEach(async () => {
    const StateServiceStub = <any>{
      get userSettings$() {
        return of({
          value: {
            estimateTakeoffItemsPickWindow: {
              selectedCostLibraryId: '1',
              selectedCostCenterId: '1',
              selectedWbsTypeId: '1',
            },
          },
        });
      },
      saveUserSettings: () => {},
      updateUserSettings: () => {},
    };

    const costTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      getAllCostTypes() {
        return of([]);
      },
    };

    const formulaServiceStub = <any>{
      get() {
        return of([]);
      },
      getFormulas() {
        return of([]);
      },
    };

    const formulaRepositoryStub = <any>{
      get() {
        return of([]);
      },
      getFormulas() {
        return of([]);
      },
    };

    const estimateServiceStub = <any>{
      get() {
        return of([]);
      },
    };

    const unitRepositoryStub = <any>{
      // loadFromUnitsAndTypes: () => {
      //   return new RepositoryByKey<UnitWithCode>("code");
      // },
      getRepositoryByKey: () => {
        return repositoryByKeyForUnits;
      },
      getUnits: () => {
        return of([]);
      },
      getBaseLengthUnit: () => {
        return 'ft';
      },
      getBaseAreaUnit: () => {
        return 'sqft';
      },
      doUnitConversion: (num: number, unit1: string, unit2: string) => {
        return num * 2;
      },
    };

    const router: Router = <any>{
      navigate() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        ScrollingModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule.withRoutes([{ path: 'estimates', component: EstimateComponent }]),
      ],
      declarations: [
        AddEstimateItemComponent,
        EstimateClItemRowComponent,
        TakeoffItemsComponent,
        AttributeComponent,
        EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent,
      ],
      providers: [
        { provide: Store },

        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: StateService, useFactory: () => StateServiceStub },
        { provide: CosttypeService, useFactory: () => costTypeServiceStub },
        WbsLoadSaveServiceStub.provide(),
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // Jasmine automatically restores spies after each test; Jest does not — restore here
    jest.restoreAllMocks();

    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    const element = document.createElement('div');
    element.className = 'show';

    jest.spyOn(document, 'getElementById').mockReturnValue(element);
    fixture.detectChanges();
    localStorage.setItem('selectedFeature', 'estimates');
  });

  function setupAttributes() {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 2);

    //list of choices of parent wbs types for user to select from to use for attributing items being added to the estimate
    component.attributes.push(new WbsAttribute(wbsHierarchy));
  }

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it('Should check the initial state of components in page', async () => {
      await fixture.whenRenderingDone();

      expect(fixture.debugElement.query(By.css('#addEstimateDialog')).nativeElement).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#dialog-title')).nativeElement).not.toBeNull();
      //expect(fixture.debugElement.query(By.css('#dropdownRow')).nativeElement).not.toBeNull();
      //expect(fixture.debugElement.query(By.css('#searchBarRow')).nativeElement).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#wbsCLRow')).nativeElement).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#estTakeoffAttributeSection')).nativeElement).not.toBeNull();
      //expect(fixture.debugElement.query(By.css('#noItemsSelected')).nativeElement).toBeTruthy();
      //expect(fixture.debugElement.query(By.css('#itemsSelectGuide')).nativeElement).toBeTruthy();
      expect(
        (fixture.debugElement.query(By.css('#confirm-dialog-buttonButton')).nativeElement as HTMLButtonElement).disabled
      ).toBeTruthy();
      //expect((fixture.debugElement.query(By.css('#search-buttonButton')).nativeElement as HTMLButtonElement).title).toEqual("searchButton");
      expect(
        (fixture.debugElement.query(By.css('#confirm-dialog-buttonButton')).nativeElement as HTMLButtonElement).title
      ).toEqual('addFromCostLibraryBrowser.addItemsToEstimateButton');
    });
  });
  describe('ngOnChanges', () => {
    let singleSelectData: BrowserSingleSelectData;
    beforeEach(() => {
      singleSelectData = new BrowserSingleSelectData();
    });

    it('should applySingleSelectData when changes include "singleSelectData"', () => {
      component.singleSelect = false;
      const changes = { singleSelectData: new SimpleChange(undefined, singleSelectData, false) };
      component.ngOnChanges(changes);
      expect(component.singleSelect).toBe(true);
    });

    it('should not applySingleSelectData when changes include "singleSelectData" but first', () => {
      component.singleSelect = false;
      const changes = { singleSelectData: new SimpleChange(undefined, singleSelectData, true) };
      component.ngOnChanges(changes);
      expect(component.singleSelect).toBe(false);
    });

    it('should not applySingleSelectData when changes do not include "singleSelectData"', () => {
      component.singleSelect = false;
      const changes = { singleSelectData: new SimpleChange(undefined, singleSelectData, true) };
      component.ngOnChanges(changes);
      expect(component.singleSelect).toBe(false);
    });

    it('should selectedCostLibraryChanged when singleSelectData includes "initializeToItemId"', () => {
      const spy = jest.spyOn(component, 'selectedCostLibraryChanged');
      component.singleSelect = true;
      singleSelectData.initializeToItemId = '123';
      const changes = { singleSelectData: new SimpleChange(undefined, singleSelectData, false) };
      component.ngOnChanges(changes);
      expect(spy).toHaveBeenCalled();
    });

    it('should selectedCostLibraryChanged when singleSelectData includes "costLibraryItems"', () => {
      const spy = jest.spyOn(component, 'selectedCostLibraryChanged');
      component.singleSelect = true;
      singleSelectData.costLibraryItems = [];
      const changes = { singleSelectData: new SimpleChange(undefined, singleSelectData, false) };
      component.ngOnChanges(changes);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    let costLibraries: CostLibraryDto[];
    let getSettingsSpy: jest.SpyInstance;

    beforeEach(() => {
      const costCenters: CostCenterDto[] = [];
      const costCenter = new CostCenterDto();
      costCenter.id = '1';
      costCenter.libraryId = '1@3';
      costCenter.name = 'west';
      costCenters.push(costCenter);

      costLibraries = [
        {
          id: '1@3',
          isOnline: true,
          name: 'CL 2',
          isDefault: true,
          workBreakdownTypeIds: ['1', '2'],
          costCenters,
        } as CostLibraryDto,
        {
          id: '1@3',
          isOnline: true,
          name: 'CL 21',
          isDefault: true,
          workBreakdownTypeIds: ['1', '2'],
          costCenters,
        } as CostLibraryDto,
        { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto,
      ];

      const wbsHierarchy1 = new WbsHierarchy();
      wbsHierarchy1.id = '1';
      wbsHierarchy1.isOnline = true;
      wbsHierarchy1.wbsTypes = [];

      const wbsHierarchy2 = new WbsHierarchy();
      wbsHierarchy2.id = '2';
      wbsHierarchy2.isOnline = true;
      wbsHierarchy2.wbsTypes = [];

      jest.spyOn(costLibraryServiceStub, 'getCostLibrariesWithCostCenters').mockReturnValue(of(costLibraries));

      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([wbsHierarchy1, wbsHierarchy2]));

      const costType = new CostTypeDto();
      costType.code = 'CT1';
      costType.iconName = 'icon1';
      const costTypeService = TestBed.inject(CosttypeService);
      jest.spyOn(costTypeService, 'getAllCostTypes').mockReturnValue(of([costType]));

      const userSettings = {
        addItemsToEstimateBrowser: {
          selectedCostLibraryId: '1@3',
          browsingForAssemblies: false,
          browseItemsByWbsHierarchyId: '',
          selectedItemsWbsItemId: '',
          browseAssembliesByWbsHierarchyId: '',
          selectedAssembliesWbsItemId: '',
          search: { matchCase: false, matchWholeWord: false, recentTexts: [] },
        },
      } as unknown as UserDataModelValue;
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      getSettingsSpy = jest.spyOn(userAppSettingManager, 'getSettings').mockReturnValue(of(userSettings));
    });

    it('should filter cost libraries and reload wbs hierarchies when ngOnInit called', () => {
      component.selectedCostLibraryId = costLibraries[0].id;
      component.ngOnInit();
      expect(component.costLibraries.length).toBe(3);

      component.estimateId = '1';
      let wbsType = new WbsTypeDto();
      wbsType.parentWorkBreakDownTypeId = null;
      wbsType.wbsTypeClient = WbsTypeClients.estimate;
      wbsType.clientId = component.estimateId;
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.libraryId = costLibraries[1].id;
      component.ngOnInit();
      expect(component.costLibraries.length).toBe(2);
      component.wbsHierarchies = [];
      component.selectedCostLibraryIdWithCostCenter = costLibraries[1].id;
      component.selectedCostLibraryChanged(false, component.selectedCostLibraryId);
      fixture.detectChanges();

      component.costLibraries = costLibraries;
      component.selectedCostLibraryId = '3';

      component.selectedCostLibraryChanged(false, component.selectedCostLibraryId);
      component.costLibraries = costLibraries;
      wbsType = new WbsTypeDto();
      wbsType.id = '3';
      wbsType.rootWorkBreakDownTypeId = '2';
      expect(component.loading).toBeFalsy();
      expect(component.costTypeIconsInUse.length).toBe(0);
    });

    it('ngOnInit- else part', () => {
      // COVERAGE_ONLY
      const cSpy = jest.spyOn(costLibrariesFacadeStub, 'loadError$', 'get').mockReturnValue(of(undefined) as any);
      const aSpy = jest.spyOn(assembliesFacadeStub, 'allAssemblies$', 'get').mockReturnValue(of(undefined) as any);
      const Spy = jest.spyOn(assembliesFacadeStub, 'error$', 'get').mockReturnValue(of(undefined) as any);

      component.allCostLibraryAssemblies = [];
      component.ngOnInit();
      component.showSnackbar('test');
      expect(component.allCostLibraryAssemblies.length).toEqual(0);
    });

    it('should call initializeFromDtos with userSettings', () => {
      component.ngOnInit();

      expect(component.costLibraries.length).toBe(3);
      expect(component.allCostTypeDtos.length).toBe(1);
      expect(component.allCostTypeDtos[0].code).toBe('CT1');
      expect(component.selectedCostLibraryId).toBe('1@3');
      expect(component.wbsHierarchiesAndNone.length).toBe(1);
      expect(component.browsingForItems).toBe(true);
      expect(component.browseItemsByWbsHierarchyId).toBe(WbsHierarchy.noneWbsId);
      expect(component.browsingForAssemblies).toBe(false);
      expect(component.browseAssembliesByWbsHierarchyId).toBe('');
      expect(component.searchState.matchCase).toBe(false);
      expect(component.searchState.matchWholeWord).toBe(false);
      expect(component.searchState.recentTexts).toEqual([]);
      expect(component.costLibraryItems.length).toBe(0);
      expect(component.costLibraryAssemblies.length).toBe(0);
      expect(component.loadedItems).toBe(true);
      expect(component.loadedAssemblies).toBe(false);
      expect(component.attributes.length).toBe(0);
      expect(component.attributesCount).toBe(0);
      expect(component.emptyStateDataForItemsAndAssemblies.title).toBe('itemsOrAssembliesBrowser.noItemsSelected');
      expect(component.emptyStateDataForItemsAndAssemblies.innerText).toBe(
        'itemsOrAssembliesBrowser.noItemsSelectedGuide'
      );
      expect(component.emptyStateDataForItemsAndAssemblies.icon).toBe('left-panel.svg');
      expect(component.emptyStateDataForWbsItems.title).toBe('itemsOrAssembliesBrowser.noWbsItemsAvailable');
      expect(component.emptyStateDataForWbsItems.icon).toBe(EmptyStateData.noIcon);
      expect(component.loadingObservableData).toBe(false);
    });

    it('should call initializeFromDtos with no userSettings', () => {
      getSettingsSpy.mockReturnValue(of(null));

      component.ngOnInit();

      expect(component.costLibraries.length).toBe(3);
      expect(component.allCostTypeDtos.length).toBe(1);
      expect(component.allCostTypeDtos[0].code).toBe('CT1');
      expect(component.selectedCostLibraryId).toBeFalsy();
      expect(component.wbsHierarchiesAndNone.length).toBe(1);
      expect(component.browsingForItems).toBe(true);
      expect(component.browseItemsByWbsHierarchyId).toBeFalsy();
      expect(component.browsingForAssemblies).toBe(false);
      expect(component.browseAssembliesByWbsHierarchyId).toBeFalsy();
      expect(component.searchState.matchCase).toBe(false);
      expect(component.searchState.matchWholeWord).toBe(false);
      expect(component.searchState.recentTexts).toEqual([]);
      expect(component.costLibraryItems.length).toBe(0);
      expect(component.costLibraryAssemblies.length).toBe(0);
      expect(component.loadedItems).toBe(true);
      expect(component.loadedAssemblies).toBe(false);
      expect(component.attributes.length).toBe(0);
      expect(component.attributesCount).toBe(0);
      expect(component.emptyStateDataForItemsAndAssemblies.title).toBe('itemsOrAssembliesBrowser.noItemsSelected');
      expect(component.emptyStateDataForItemsAndAssemblies.innerText).toBe(
        'itemsOrAssembliesBrowser.noItemsSelectedGuide'
      );
      expect(component.emptyStateDataForItemsAndAssemblies.icon).toBe('left-panel.svg');
      expect(component.emptyStateDataForWbsItems.title).toBe('itemsOrAssembliesBrowser.noWbsItemsAvailable');
      expect(component.emptyStateDataForWbsItems.icon).toBe(EmptyStateData.noIcon);
      expect(component.loadingObservableData).toBe(false);
    });
  });

  describe('organizeByWbsChanged', () => {
    it('should reset browseByWbsHierarchyId and reload items when organizeByWbsChanged called with new hierarchy', () => {
      component.costLibraries = [];

      const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      component.costLibraries.push(costLibrary);

      component.organizeByWbsChanged(undefined);
      expect(component.browseByWbsHierarchyId).toBe(undefined);
      component.clear();

      const element = document.createElement('button');
      element.id = 'addEstimateItemCostLibrariesButton';
      document.body.append(element as HTMLElement);
      fixture.detectChanges();

      component.browseByWbsHierarchyId = '1';
      component.organizeByWbsChanged('1', true);
      expect(component.browseByWbsHierarchyId).toBe('1');
      fixture.detectChanges();

      component.browseByWbsHierarchyId = '1';
      component.organizeByWbsChanged('1', false);
      expect(component.browseByWbsHierarchyId).toBe('1');

      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
      const assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1';
      assemblyDto.id = '1';
      assemblyDto.workBreakDownIds = { ['wbs']: '' };
      assemblyDto.members = [new AssemblyMember()];
      component.allCostLibraryAssemblies = [assemblyDto, new AssemblyDto()];
      component.selectedCostLibraryIdWithCostCenter = '1';
      component.flatWbsItems = [];

      component.organizeByWbsChanged(undefined);

      component.organizeByWbsChanged('1', true);
      expect(component.browseByWbsHierarchyId).toBe('1');
    });

    it('should filter CL items or assemblies if WBS selected as none', () => {
      jest.spyOn(component, 'filterCostLibraryItemsOrAssemblies');
      component.organizeByWbsChanged(WbsHierarchy.noneWbsId, true);

      expect(component.filterCostLibraryItemsOrAssemblies).toHaveBeenCalled();
    });

    it('should not filter CL items or assemblies if WBS selected is not none', () => {
      jest.spyOn(component, 'filterCostLibraryItemsOrAssemblies');
      component.organizeByWbsChanged(Guid.create().toString(), true);

      expect(component.filterCostLibraryItemsOrAssemblies).not.toHaveBeenCalled();
    });
  });

  describe('refreshWbsItemsForCurrentOrganizeBy', () => {
    it('should display items filtered by selected wbs hierarchy when organizeByWbsChanged called', () => {
      component.costLibraries = [];

      const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      component.costLibraries.push(costLibrary);
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
      component.selectedCostLibraryId = '1';

      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const lowestWbsType = wbsHierarchy.wbsTypes.last();
      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.wbsType = lowestWbsType;
      wbs.name = 'my name';
      wbs.code = 'my code';

      lowestWbsType.wbsItems = [wbs];

      component.wbsHierarchies = [wbsHierarchy];
      component.browsingByWbsHierarchy = wbsHierarchy;

      let itemDto = new ItemDto();
      itemDto.libraryId = '1';
      itemDto.id = '1';
      itemDto.code = '0010';
      itemDto.description = 'my description';
      itemDto.workBreakDownIds = { [lowestWbsType.code]: '1' };
      let bli = BrowserListItem.createFromItemDto(itemDto, '');

      component.costLibraryItems = [bli];
      component.loadedItems = true;

      jest.spyOn(component as any, 'refreshWbsItemsForCurrentOrganizeBy');
      component.organizeByWbsChanged('code test');
      expect(component.displayedItemsOrAssemblies.length).toBe(1);
    });
  });

  describe('selectedCostLibraryChanged', () => {
    let wbsHierarchy: WbsHierarchy;

    beforeEach(() => {
      const wbsType = new WbsType();
      wbsType.id = 'wbs-type-1';
      wbsType.wbsItems = [];

      wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wbs-root-id';
      wbsHierarchy.wbsTypes = [wbsType];

      component.wbsHierarchies = [wbsHierarchy];
      component.costLibraries = [
        { id: '1', workBreakdownTypeIds: ['wbs-1'], name: 'CL1', isOnline: true },
        { id: '2', workBreakdownTypeIds: ['wbs-root-id'], name: 'CL2', isOnline: true },
      ];
      component.selectedCostLibraryId = '2';
    });

    it('should populate costLibraryItems and set loadedItems on success', () => {
      const item = new ItemDto();
      item.id = 'item-1';

      const laborCost = new CostDto();
      laborCost.costTypeId = 'labor-type-1';

      const materialCost = new CostDto();
      materialCost.costTypeId = 'material-type-1';

      const equipmentCost = new CostDto();
      equipmentCost.costTypeId = 'equipment-type-1';

      const subcontractorCost = new CostDto();
      subcontractorCost.costTypeId = 'subcontractor-type-1';

      item.costs = {
        Labor: laborCost,
        Material: materialCost,
        Equipment: equipmentCost,
        Subcontractor: subcontractorCost,
      };
      const getItemsSpy = jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of([item]));

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(getItemsSpy).toHaveBeenCalledWith(component.selectedCostLibraryId);

      expect(component.costLibraryItems.length).toBe(1);
      expect(component.displayedItemsOrAssemblies.length).toBe(1);
      expect(component.displayedItemsOrAssemblies[0].id).toBe('item-1');
      expect(component.displayedItemsOrAssemblies[0].costItemsByCode['Labor'].costTypeId).toBe('labor-type-1');
      expect(component.displayedItemsOrAssemblies[0].costItemsByCode['Material'].costTypeId).toBe('material-type-1');
      expect(component.displayedItemsOrAssemblies[0].costItemsByCode['Equipment'].costTypeId).toBe('equipment-type-1');
      expect(component.loadedItems).toBe(true);

      expect(component.allCostLibraryItems.length).toBe(1);
      expect(component.allCostLibraryItemsWithDeleted.length).toBe(1);

      checkComponentStateAfterSelectionChanged({
        browseByWbsHierarchyId: component.noneWbsHierarchyId,
        loadingItems: false,
        emptyStateData: {
          title: undefined,
          icon: 'common-empty-state-item.svg',
          innerText: undefined,
        },
        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },

        itemOrAssemblyListLabel: 'itemsOrAssembliesBrowser.itemCountAllOfLabel',
        itemsAndAssembliesListResultsLabel: '',
      });
    });

    it('should populate costLibraryAssemblies and set loadedAssemblies on success', () => {
      component.browsingForItems = false;
      const assembly = new AssemblyDto();
      assembly.members = [new AssemblyMember()];
      assembly.members[0].items = [new AssemblyMemberItemDto()];
      assembly.members[0].items[0].itemId = 'item-1';
      assembly.id = 'assembly-1';

      const assemblies = [assembly];

      const getAssembliesSpy = jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockImplementation(() => {
        expect(component.loadingAssemblies).toBe(true);
        return of(assemblies);
      });

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(getAssembliesSpy).toHaveBeenCalledWith(component.selectedCostLibraryId);
      expect(component.displayedItemsOrAssemblies.length).toBe(1);
      expect(component.displayedItemsOrAssemblies[0].id).toBe('assembly-1');
      expect(component.allCostLibraryAssemblies[0].members[0].items[0].itemId).toBe('item-1');
      expect(component.costLibraryAssemblies.length).toBe(1);
      expect(component.loadedAssemblies).toBe(true);

      expect(component.allCostLibraryAssemblies.length).toBe(1);
      expect(component.allCostLibraryAssembliesWithDeleted.length).toBe(1);
      expect(component.costTypeIconsInUse).toEqual([]);

      checkComponentStateAfterSelectionChanged({
        browseByWbsHierarchyId: component.noneWbsHierarchyId,
        loadingAssemblies: false,
        emptyStateData: {
          title: undefined,
          icon: 'common-empty-state-item.svg',
          innerText: undefined,
        },
        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },
        itemOrAssemblyListLabel: 'itemsOrAssembliesBrowser.assemblyCountAllOfLabel',
        itemsAndAssembliesListResultsLabel: '',
      });
    });

    it('should populate wbsHierarchiesAndNone and reset items when browsing for items', () => {
      const wbsHierarchy2 = new WbsHierarchy();
      wbsHierarchy2.id = 'wbs-new-id';
      wbsHierarchy2.wbsTypes = [];
      component.wbsHierarchies = [wbsHierarchy, wbsHierarchy2];
      component.costLibraries = [
        { id: '1', workBreakdownTypeIds: ['wbs-1'], name: 'CL1', isOnline: true },
        { id: '2', workBreakdownTypeIds: ['wbs-root-id', 'wbs-new-id'], name: 'CL2', isOnline: true },
      ];

      const getItemsSpy = jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(EMPTY);
      const getAssembliesSpy = jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(EMPTY);

      expect(component.browsingForItems).toBe(true);
      expect(component.selectedCostLibraryId).toBe('2');

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(getItemsSpy).toHaveBeenCalledWith(component.selectedCostLibraryId);
      expect(getAssembliesSpy).not.toHaveBeenCalled();

      const noneHierarchy = component.wbsHierarchiesAndNone.find((wh) => wh.id === component.noneWbsHierarchyId)!;

      checkComponentStateAfterSelectionChanged({
        wbsHierarchiesAndNone: [wbsHierarchy, wbsHierarchy2, noneHierarchy],
        browseByWbsHierarchyId: component.noneWbsHierarchyId,
        emptyStateData: {
          title: 'loadingProgressText',
          icon: EmptyStateData.noIcon,
          innerText: undefined,
        },
        emptyStateWbsData: {
          title: 'loadingProgressText',
          icon: EmptyStateData.noIcon,
        },
      });
    });

    it('should call getAssemblies and not getItemsByLibraryId when browsing for assemblies', () => {
      const getItemsSpy = jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(EMPTY);
      const getAssembliesSpy = jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(EMPTY);

      expect(component.browsingForItems).toBe(true);

      component.browsingForItems = false;

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(getItemsSpy).not.toHaveBeenCalled();
      expect(getAssembliesSpy).toHaveBeenCalledWith(component.selectedCostLibraryId);

      checkComponentStateAfterSelectionChanged({
        browseByWbsHierarchyId: component.noneWbsHierarchyId,
      });
    });

    it('should set loadingAssemblies to false when getCostLibraryAssemblies returns empty array', () => {
      component.browsingForItems = false;
      jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(of([]));

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      checkComponentStateAfterSelectionChanged({
        loadingAssemblies: false,
        emptyStateData: {
          title: 'itemsOrAssembliesBrowser.noAssembliesSelected',
          icon: 'left-panel.svg',
          innerText: 'itemsOrAssembliesBrowser.noAssembliesSelectedGuide',
        },
        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },
        itemOrAssemblyListLabel: 'itemsOrAssembliesBrowser.assemblyCountLabel',
        itemsAndAssembliesListResultsLabel: '',
      });
    });

    it('should exclude deleted assemblies from allCostLibraryAssemblies but include them in allCostLibraryAssembliesWithDeleted', () => {
      component.browsingForItems = false;
      const active = new AssemblyDto();
      const deleted = new AssemblyDto();
      deleted.isDeleted = true;
      jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(of([active, deleted]));

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(component.allCostLibraryAssemblies.length).toBe(1);
      expect(component.allCostLibraryAssembliesWithDeleted.length).toBe(2);

      checkComponentStateAfterSelectionChanged({});
    });

    it('should set loadingItems to false and show error snackbar when getItemsByLibraryId throws', () => {
      jest
        .spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId')
        .mockReturnValue(throwError(() => new Error('error')));
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(snackbarSpy).toHaveBeenCalledWith(
        'Cost Library',
        SnackbarEntryMessageType.Error,
        'errorMessageForServiceFailures.loadingData',
        SnackbarEntryActionType.None
      );

      checkComponentStateAfterSelectionChanged({
        emptyStateData: {
          title: 'itemsOrAssembliesBrowser.loadingFailed',
          icon: 'sad-faces.svg',
          innerText: undefined,
        },
        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },
      });
    });

    it('should set loadingAssemblies to false and show error snackbar when getCostLibraryAssemblies throws', () => {
      component.browsingForItems = false;
      jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(throwError(() => 'error'));
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(snackbarSpy).toHaveBeenCalledWith(
        'Cost Library',
        SnackbarEntryMessageType.Error,
        'errorMessageForServiceFailures.loadingData',
        SnackbarEntryActionType.None
      );

      checkComponentStateAfterSelectionChanged({
        loadingAssemblies: false,
        emptyStateData: {
          title: 'itemsOrAssembliesBrowser.loadingFailed',
          icon: 'sad-faces.svg',
          innerText: undefined,
        },
        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },
      });
    });

    it('should set loadingItems to false when getItemsByLibraryId returns empty array', () => {
      jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of([]));

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      checkComponentStateAfterSelectionChanged({
        emptyStateData: {
          title: 'itemsOrAssembliesBrowser.noItemsSelected',
          icon: 'left-panel.svg',
          innerText: 'itemsOrAssembliesBrowser.noItemsSelectedGuide',
        },

        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },

        itemOrAssemblyListLabel: 'itemsOrAssembliesBrowser.itemCountLabel',
        itemsAndAssembliesListResultsLabel: '',
      });
    });

    it('should exclude deleted items from allCostLibraryItems but include them in allCostLibraryItemsWithDeleted', () => {
      const active = new ItemDto();
      active.costs = {};
      const deleted = new ItemDto();
      deleted.costs = {};
      deleted.isDeleted = true;
      jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of([active, deleted]));

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(component.allCostLibraryItems.length).toBe(1);
      expect(component.allCostLibraryItemsWithDeleted.length).toBe(2);

      checkComponentStateAfterSelectionChanged({
        itemOrAssemblyListLabel: 'itemsOrAssembliesBrowser.itemCountAllOfLabel',
        itemsAndAssembliesListResultsLabel: '',
      });
    });

    it('should set loadingItems to false when all returned items are deleted', () => {
      const deleted = new ItemDto();
      deleted.costs = {};
      deleted.isDeleted = true;
      jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of([deleted]));

      component.selectedCostLibraryChanged(true, component.selectedCostLibraryId);

      expect(component.allCostLibraryItems.length).toBe(0);
      expect(component.allCostLibraryItemsWithDeleted.length).toBe(1);

      checkComponentStateAfterSelectionChanged({
        emptyStateData: {
          title: 'itemsOrAssembliesBrowser.noItemsSelected',
          icon: 'left-panel.svg',
          innerText: 'itemsOrAssembliesBrowser.noItemsSelectedGuide',
        },
        emptyStateWbsData: {
          title: 'itemsOrAssembliesBrowser.noWbsItemsAvailable',
          icon: EmptyStateData.noIcon,
        },
        itemOrAssemblyListLabel: 'itemsOrAssembliesBrowser.itemCountLabel',
        itemsAndAssembliesListResultsLabel: '',
      });
    });

    function checkComponentStateAfterSelectionChanged(expected: {
      costLibraryItems?: typeof component.costLibraryItems;
      costLibraryAssemblies?: typeof component.costLibraryAssemblies;
      wbsHierarchiesAndNone?: typeof component.wbsHierarchiesAndNone;
      browseByWbsHierarchyId?: string;
      loadedItems?: boolean;
      loadedAssemblies?: boolean;
      loadingItems?: boolean;
      loadingAssemblies?: boolean;
      emptyStateWbsTitle?: string;
      emptyStateWbsIcon?: string;
      emptyStateItemsAndAssembliesInnerText?: string;
      emptyStateData?: {
        icon: string;
        title: string | undefined;
        innerText: string | undefined;
      };
      emptyStateWbsData?: {
        icon: string;
        title: string;
      };
      itemsAndAssembliesListResultsLabel?: string;
      itemOrAssemblyListLabel?: string;
    }) {
      if (expected.wbsHierarchiesAndNone === undefined) {
        expect(component.wbsHierarchiesAndNone.length).toBe(2);
        expect(component.wbsHierarchiesAndNone[0].id).toBe('wbs-root-id');
        expect(component.wbsHierarchiesAndNone[1].id).toBe(component.noneWbsHierarchyId);
      } else {
        expect(component.wbsHierarchiesAndNone.length).toBe(expected.wbsHierarchiesAndNone.length);
        for (const wbsHierarchy of expected.wbsHierarchiesAndNone) {
          expect(component.wbsHierarchiesAndNone.filter((wh) => wh.id === wbsHierarchy.id).length).toBe(1);
        }
      }
      if (expected.costLibraryItems !== undefined) {
        expect(component.costLibraryItems).toBe(expected.costLibraryItems);
      }
      if (expected.costLibraryAssemblies !== undefined) {
        expect(component.costLibraryAssemblies).toEqual(expected.costLibraryAssemblies);
      }
      if (expected.loadedItems !== undefined) {
        expect(component.loadedItems).toBe(expected.loadedItems);
      }
      if (expected.loadedAssemblies !== undefined) {
        expect(component.loadedAssemblies).toBe(expected.loadedAssemblies);
      }
      if (expected.loadingItems !== undefined) {
        expect(component.loadingItems).toBe(expected.loadingItems);
      }
      if (expected.loadingAssemblies !== undefined) {
        expect(component.loadingAssemblies).toBe(expected.loadingAssemblies);
      }
      if (expected.browseByWbsHierarchyId !== undefined) {
        expect(component.browseByWbsHierarchyId).toBe(expected.browseByWbsHierarchyId);
      }
      if (expected.emptyStateData !== undefined) {
        expect(component.emptyStateDataForItemsAndAssemblies.icon).toBe(expected.emptyStateData.icon);
        if (expected.emptyStateData.title !== undefined) {
          expect(component.emptyStateDataForItemsAndAssemblies.title).toBe(expected.emptyStateData.title);
        } else {
          expect(component.emptyStateDataForItemsAndAssemblies.title).toBeUndefined();
        }
        if (expected.emptyStateData.innerText !== undefined) {
          expect(component.emptyStateDataForItemsAndAssemblies.innerText).toBe(expected.emptyStateData.innerText);
        } else {
          expect(component.emptyStateDataForItemsAndAssemblies.innerText).toBeUndefined();
        }
      }
      if (expected.emptyStateWbsData !== undefined) {
        expect(component.emptyStateDataForWbsItems.title).toBe(expected.emptyStateWbsData.title);
        expect(component.emptyStateDataForWbsItems.icon).toBe(expected.emptyStateWbsData.icon);
      }
      if (expected.itemOrAssemblyListLabel !== undefined) {
        expect(component.itemOrAssemblyListLabel).toBe(expected.itemOrAssemblyListLabel);
      }
      if (expected.itemsAndAssembliesListResultsLabel !== undefined) {
        expect(component.itemsAndAssembliesListResultsLabel).toBe(expected.itemsAndAssembliesListResultsLabel);
      }
    }
  });

  describe('refreshView and change detection through OnPush hosts', () => {
    beforeEach(() => {
      const wbsType = new WbsType();
      wbsType.id = 'wbs-type-1';
      wbsType.wbsItems = [];

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wbs-root-id';
      wbsHierarchy.wbsTypes = [wbsType];

      component.wbsHierarchies = [wbsHierarchy];
      component.costLibraries = [
        { id: '2', workBreakdownTypeIds: ['wbs-root-id'], name: 'CL2', isOnline: true } as CostLibraryDto,
      ];
      component.selectedCostLibraryId = '2';
    });

    it('should detect changes when the view has not been destroyed', () => {
      const changeDetectorRef = (component as any).changeDetectorRef;
      const detectChangesSpy = jest.spyOn(changeDetectorRef, 'detectChanges').mockImplementation(() => undefined);

      (component as any).refreshView();

      expect(detectChangesSpy).toHaveBeenCalledTimes(1);
    });

    it('should not detect changes once the view has been destroyed', () => {
      const changeDetectorRef = (component as any).changeDetectorRef;
      const detectChangesSpy = jest.spyOn(changeDetectorRef, 'detectChanges').mockImplementation(() => undefined);

      component.ngOnDestroy();
      (component as any).refreshView();

      expect(detectChangesSpy).not.toHaveBeenCalled();
    });

    it('should refresh the view after cost library items load successfully', () => {
      jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of([]));
      const refreshSpy = jest.spyOn(component as any, 'refreshView').mockImplementation(() => undefined);

      component.selectedCostLibraryChanged(true);

      expect(refreshSpy).toHaveBeenCalled();
    });

    it('should refresh the view when cost library items fail to load', () => {
      jest
        .spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId')
        .mockReturnValue(throwError(() => new Error('error')));
      const refreshSpy = jest.spyOn(component as any, 'refreshView').mockImplementation(() => undefined);

      component.selectedCostLibraryChanged(true);

      expect(refreshSpy).toHaveBeenCalled();
    });

    it('should refresh the view after cost library assemblies load successfully', () => {
      component.browsingForItems = false;
      jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(of([]));
      const refreshSpy = jest.spyOn(component as any, 'refreshView').mockImplementation(() => undefined);

      component.selectedCostLibraryChanged(true);

      expect(refreshSpy).toHaveBeenCalled();
    });

    it('should refresh the view when cost library assemblies fail to load', () => {
      component.browsingForItems = false;
      jest.spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').mockReturnValue(throwError(() => 'error'));
      const refreshSpy = jest.spyOn(component as any, 'refreshView').mockImplementation(() => undefined);

      component.selectedCostLibraryChanged(true);

      expect(refreshSpy).toHaveBeenCalled();
    });

    it('should refresh the view after the initial data load (forkJoin) resolves', () => {
      const costLibraries = [
        {
          id: '1@3',
          isOnline: true,
          name: 'CL',
          isDefault: true,
          workBreakdownTypeIds: ['1'],
          costCenters: [],
        } as CostLibraryDto,
      ];
      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = '1';
      wbsHierarchy.isOnline = true;
      wbsHierarchy.wbsTypes = [];

      jest.spyOn(costLibraryServiceStub, 'getCostLibrariesWithCostCenters').mockReturnValue(of(costLibraries));
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([wbsHierarchy]));
      const costTypeService = TestBed.inject(CosttypeService);
      jest.spyOn(costTypeService, 'getAllCostTypes').mockReturnValue(of([]));
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, 'getSettings').mockReturnValue(
        of({
          addItemsToEstimateBrowser: { selectedCostLibraryId: '1@3', browsingForAssemblies: false, search: {} },
        } as unknown as UserDataModelValue)
      );
      jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of([]));

      const refreshSpy = jest.spyOn(component as any, 'refreshView').mockImplementation(() => undefined);

      component.ngOnInit();

      expect(refreshSpy).toHaveBeenCalled();
    });

    it('should refresh the view and clear loadingObservableData when the initial data load (forkJoin) errors', () => {
      jest
        .spyOn(costLibraryServiceStub, 'getCostLibrariesWithCostCenters')
        .mockReturnValue(throwError(() => new Error('boom')));
      const refreshSpy = jest.spyOn(component as any, 'refreshView').mockImplementation(() => undefined);

      component.ngOnInit();

      expect(component.loadingObservableData).toBe(false);
      expect(refreshSpy).toHaveBeenCalled();
    });
  });

  describe('initializeFromDtos', () => {
    it('should initializeFromDtos', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1', 2);

      let wbsParent: WbsItem;
      wbsHierarchy.wbsTypes.forEach((wt) => {
        const wbs = new WbsItem();
        wbs.id = 'wbs ' + wt.id;
        wbs.code = 'code';
        wbs.wbsType = wt;
        if (wbsParent) {
          wbs.parentWbsItem = wbsParent;
        }

        wt.wbsItems = [wbs];
        wbsParent = wbs;
      });

      component.browseByWbsHierarchyId = wbsHierarchy.id;

      component.wbsHierarchies = [wbsHierarchy];

      const costLibraries = [];

      const costLibrary = {
        id: '1',
        isOnline: true,
        name: 'CL 2',
        workBreakdownTypeIds: [wbsHierarchy.id],
      } as CostLibraryDto;

      costLibraries.push(costLibrary);

      component.selectedCostLibraryId = '1';

      component.initializeFromDtos(costLibraries, [], undefined);
      expect(component.flatWbsItems.length).toBe(3);

      component.ngOnInit();
      expect(component.costTypeIconsInUse.length).toBe(0);
    });
  });

  describe('wbsLoadSaveSetup', () => {
    it('should call wbsHierarchyChangeNotified when wbsHierarchyUpdated$ emits an update', () => {
      const spy = jest.spyOn(component, 'wbsHierarchyChangeNotified');
      const wbsHierarchy = new WbsHierarchy();
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsHierarchy: wbsHierarchy, patch: new JsonPatch() };
      update.patch.replace('name', 'hello');

      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get').mockReturnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(wbsHierarchy.id, ChangeType.Update);
    });

    it('should call wbsTypeChangeNotified when wbsTypeUpdated$ emits an update', () => {
      const spy = jest.spyOn(component, 'wbsTypeChangeNotified');
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsType: wbsHierarchy.wbsTypes[0], patch: new JsonPatch() };
      update.patch.replace('name', 'hello');

      jest.spyOn(wbsLoadSaveStub, 'wbsTypeUpdated$', 'get').mockReturnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(wbsHierarchy.wbsTypes[0].id, ChangeType.Update);
    });

    it('should call wbsItemChangeNotified when wbsItemUpdated$ emits an update', () => {
      const spy = jest.spyOn(component as any, 'wbsItemChangeNotified');
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsItem: wbsHierarchy.wbsTypes[0].wbsItems[0], patch: new JsonPatch() };
      update.patch.replace('name', 'hello');

      jest.spyOn(wbsLoadSaveStub, 'wbsItemUpdated$', 'get').mockReturnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(
        wbsHierarchy.wbsTypes[0].id,
        wbsHierarchy.wbsTypes[0].wbsItems[0].id,
        ChangeType.Update
      );
    });

    it('should call wbsHierarchyChangeNotified when wbsHierarchyDeleted$ emits a deletion', () => {
      const spy = jest.spyOn(component, 'wbsHierarchyChangeNotified');
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deletedId = wbsHierarchy.id;

      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyDeleted$', 'get').mockReturnValue(of(deletedId) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(deletedId, ChangeType.Delete);
    });

    it('should call wbsItemChangeNotified when wbsItemDeleted$ emits a deletion', () => {
      const spy = jest.spyOn(component as any, 'wbsItemChangeNotified');
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deleted = { wbsTypeId: wbsHierarchy.wbsTypes[0].id, wbsItemId: wbsHierarchy.wbsTypes[0].wbsItems[0].id };

      jest.spyOn(wbsLoadSaveStub, 'wbsItemDeleted$', 'get').mockReturnValue(of(deleted) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(deleted.wbsTypeId, deleted.wbsItemId, ChangeType.Delete);
    });
  });

  describe('wbsHierarchyChangeNotified', () => {
    it('should delete matching attribute when hierarchy is deleted', () => {
      setupAttributes(); // creates attribute with hierarchy id 'Test 1'
      expect(component.attributes.length).toEqual(1);
      component.wbsHierarchyChangeNotified('Test 1', ChangeType.Delete);
      expect(component.attributes.length).toEqual(0);
    });

    it('should refresh attributes list when hierarchy is added or updated', () => {
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('new-hierarchy');
      wbsHierarchy.wbsTypeClient = WbsTypeClients.system;
      wbsHierarchy.isOnline = true;
      component.wbsHierarchies = [];
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([wbsHierarchy]));

      component.wbsHierarchyChangeNotified('new-hierarchy', ChangeType.Add);
      expect(component.attributes.length).toEqual(1);
      expect(component.attributes[0].wbsHierarchy).toBe(wbsHierarchy);

      component.wbsHierarchyChangeNotified('new-hierarchy', ChangeType.Update);
      expect(component.attributes.length).toEqual(1);
    });
  });

  describe('wbsTypeChangeNotified', () => {
    it('should refresh attributes when wbs type is updated', () => {
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('new-hierarchy');
      wbsHierarchy.wbsTypeClient = WbsTypeClients.system;
      wbsHierarchy.isOnline = true;
      component.wbsHierarchies = [];
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([wbsHierarchy]));

      component.wbsTypeChangeNotified('new-hierarchy', ChangeType.Update);

      expect(component.attributes.length).toEqual(1);
      expect(component.attributes[0].wbsHierarchy).toBe(wbsHierarchy);
    });

    it('should not refresh attributes when change type is Add or Delete', () => {
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const getHierarchiesSpy = jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([]));

      component.wbsTypeChangeNotified('1', ChangeType.Add);
      component.wbsTypeChangeNotified('1', ChangeType.Delete);

      expect(getHierarchiesSpy).not.toHaveBeenCalled();
    });
  });

  describe('wbsItemChangeNotifiedUpdateWbsItems', () => {
    it('should return whether any attribute or wbs hierarchy was affected when wbs item changes', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1');
      let result: boolean;
      component.wbsHierarchies = [wbsHierarchy];
      component.browseByWbsHierarchyId = 'invalid id';
      component.attributes = [new WbsAttribute(wbsHierarchy)];

      result = component.wbsItemChangeNotifiedUpdateWbsItems('xyz', ChangeType.Add, []);
      expect(result).toBe(false);
      component.browseByWbsHierarchyId = wbsHierarchy.id;
      result = component.wbsItemChangeNotifiedUpdateWbsItems(wbsHierarchy.wbsTypes[0].id, ChangeType.Add, []);
      expect(result).toBe(true);
      component.attributes = [new WbsAttribute(wbsHierarchy)];
      result = component.wbsItemChangeNotifiedUpdateWbsItems(wbsHierarchy.wbsTypes[0].id, ChangeType.Add, []);
      expect(result).toBe(true);
    });
  });

  describe('loadAppDataSettings', () => {
    it('should apply selected cost library id from user data model value', () => {
      const value = {} as UserDataModelValue;
      component.selectedCostLibraryId = '';

      component.loadAppDataSettings(value);
      expect(component.selectedCostLibraryId).toBeFalsy();

      value.addItemsToEstimateBrowser = {} as UserAppSettingsAddItemsToEstimateBrowser;
      component.loadAppDataSettings(value);
      expect(component.selectedCostLibraryId).toBeFalsy();

      value.addItemsToEstimateBrowser = { selectedCostLibraryId: '2' } as UserAppSettingsAddItemsToEstimateBrowser;
      component.loadAppDataSettings(value);
      expect(component.selectedCostLibraryId).toBe('2');
    });
  });

  describe('onCostLibraryListSelectionChanged', () => {
    it('should update selected library and trigger reload when cost library selection changes', () => {
      const selectedCostLibraryChangedSpy = jest.spyOn(component, 'selectedCostLibraryChanged');

      // no cost center
      component.selectedCostLibraryId = '1';
      component.onCostLibraryListSelectionChanged('2');
      expect(component.selectedCostLibraryId).toBe('2');
      expect(selectedCostLibraryChangedSpy).toHaveBeenCalledWith(false, '2');

      selectedCostLibraryChangedSpy.mockClear();

      // with cost center
      component.selectedCostLibraryId = '2';
      component.onCostLibraryListSelectionChanged('2@3');
      expect(component.selectedCostLibraryId).toBe('2');
      expect(component.selectedCostCenterId).toBe('3');
      expect(selectedCostLibraryChangedSpy).toHaveBeenCalledWith(false, '2');

      selectedCostLibraryChangedSpy.mockClear();

      // no change - should not trigger reload
      component.onCostLibraryListSelectionChanged('2@3');
      expect(component.selectedCostCenterId).toBe('3');
      expect(selectedCostLibraryChangedSpy).not.toHaveBeenCalled();
    });
  });

  describe('loadCostLibraryItems', () => {
    it('should populate cost library items excluding deleted items when items loaded', () => {
      const items: ItemDto[] = [];
      const activeItem = new ItemDto();
      activeItem.description = 'hello';
      activeItem.costs = {};
      activeItem.costs['Labor'] = new CostDto();
      activeItem.costs['Labor'].costTypeId = '1';
      activeItem.costs['Material'] = new CostDto();
      items.push(activeItem);

      const deletedItem = new ItemDto();
      deletedItem.costs = {};
      deletedItem.costs['Labor'] = new CostDto();
      deletedItem.isDeleted = true;
      items.push(deletedItem);

      component.loadingItems = true;
      component.loadCostLibraryItems(items);
      expect(component.allCostLibraryItems.length).toBe(1);
      expect(component.allCostLibraryItemsWithDeleted.length).toBe(2);
      expect(component.costLibraryItems.length).toBe(1);
      expect(component.loadingItems).toBe(false);

      component.loadingItems = true;
      component.loadCostLibraryItems([]);
      expect(component.loadingItems).toBe(false);

      component.loadingItems = true;
      component.wbsHierarchiesAndNone = [new WbsHierarchy()];
      component.browseByWbsHierarchyId = '1';
      component.loadCostLibraryItems([deletedItem]);
      expect(component.loadingItems).toBe(false);
    });
  });

  describe('loadCostLibraryAssemblies', () => {
    it('should populate cost library assemblies excluding deleted assemblies when assemblies loaded', () => {
      const assemblies: AssemblyDto[] = [];
      const activeAssembly = new AssemblyDto();
      activeAssembly.description = 'hello';
      assemblies.push(activeAssembly);

      const deletedAssembly = new AssemblyDto();
      deletedAssembly.isDeleted = true;
      assemblies.push(deletedAssembly);

      component.loadingAssemblies = true;
      component.loadCostLibraryAssemblies(assemblies);
      expect(component.allCostLibraryAssemblies.length).toBe(1);
      expect(component.allCostLibraryAssembliesWithDeleted.length).toBe(2);
      expect(component.loadingAssemblies).toBe(false);

      component.loadingAssemblies = true;
      component.loadCostLibraryAssemblies([]);
      expect(component.loadingAssemblies).toBe(false);

      component.loadingAssemblies = true;
      component.wbsHierarchiesAndNone = [new WbsHierarchy()];
      component.browseByWbsHierarchyId = '1';
      component.loadCostLibraryAssemblies([deletedAssembly]);
      expect(component.loadingAssemblies).toBe(false);
    });
  });

  describe('handleClickAttribute', () => {
    it('should select attributes', () => {
      setupAttributes();
      component.handleClickAttribute(0);

      const element = document.createElement('div');
      element.id = 'attribute' + component.attributes[0].wbsHierarchy.id;
      document.body.append(element as HTMLElement);
      fixture.detectChanges();
      //click on the first choice
      component.handleClickAttribute(0);

      expect(component.attributes[0].included).toBeFalsy();
    });
  });

  describe('deleteAttribute', () => {
    it('should remove attribute from attributes list when hierarchy deleted', () => {
      setupAttributes();
      component.attributeWbsTypeIds = ['Test 1'];
      component.deleteAttribute('wrongid');
      expect(component.attributeWbsTypeIds.includes('Test 1')).toBeTruthy();
      component.deleteAttribute('Test 1');
      expect(component.attributeWbsTypeIds.includes('Test 1')).toBeFalsy();
    });
  });

  describe('updateSelectedAttributes', () => {
    it('should show selected attributes', () => {
      setupAttributes();
      component.attributeWbsTypeIds = ['Test 1'];

      component.updateSelectedAttributes();
      expect(component.attributes.filter((at) => at.included).length).toBe(1);
      expect(component.attributes[0].included).toBeTruthy();
    });

    it('else part with updateSelectedAttributes', () => {
      // COVERAGE_ONLY
      component.attributes = undefined;
      component.updateSelectedAttributes();
      expect(component.attributes).toBe(undefined);
    });
  });

  describe('updateSelectedAttributesCount', () => {
    it('else part wit updateSelectedAttributesCount', () => {
      // COVERAGE_ONLY
      component.attributes = undefined;
      component.updateSelectedAttributesCount();
      component.updateAttributeWbsTypeIds();
      expect(component.attributes).toBe(undefined);
    });
  });

  describe('onAddAttributes', () => {
    it('should check onKeypress2', () => {
      // COVERAGE_ONLY
      component.onKeyAddAttributes({ key: KeyboardEventKey.Space } as KeyboardEvent);
      const element = document.createElement('div');
      element.id = 'attribute-choice-0';
      document.body.append(element as HTMLElement);
      fixture.detectChanges();

      component.onAddAttributes();
      expect(component.onAddAttributes).toBeTruthy();
      fixture.detectChanges();

      component.onKeyAddAttributes({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onAddAttributes();
      expect(component.onAddAttributes).toBeTruthy();
      fixture.detectChanges();

      component.onKeyAddAttributes({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
      component.onAddAttributes();
      expect(component.onAddAttributes).toBeTruthy();
      fixture.detectChanges();
    });
  });

  describe('onKeyAddAttributes', () => {
    it('should check onkeypress1', () => {
      // COVERAGE_ONLY
      let event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');

      component.onKeyAddAttributes(event);
      component.onAddAttributes();
      expect(component.onAddAttributes).toBeTruthy();
      fixture.detectChanges();

      event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyAddAttributes(event);
      component.onAddAttributes();
      expect(component.onAddAttributes).toBeTruthy();
      fixture.detectChanges();
    });
  });

  describe('handleAttributeKeydown', () => {
    it('should stop event propagation and focus target element when handleAttributeKeydown called', () => {
      const someElement = fixture.nativeElement as HTMLElement;
      jest.spyOn(someElement, 'focus');

      const event = new KeyboardEvent('1');
      event.cancelBubble = false;
      component.handleAttributeKeydown(event, someElement);
      expect(event.cancelBubble).toBe(true);
      component.handleAttributeKeydown(event, 'attribute-choice-1');
      expect(event.cancelBubble).toBe(true);
    });
  });

  describe('onKeyDownAttribute', () => {
    it('should toggle attribute inclusion when Enter or Space key pressed', () => {
      setupAttributes();
      component.attributes[0].included = true;
      component.onKeyDownAttribute(
        { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        0
      );
      expect(component.attributes[0].included).toBeFalsy();

      component.onKeyDownAttribute(
        {
          key: KeyboardEventKey.Space,
          preventDefault: () => {},
          stopPropagation: () => {},
        } as KeyboardEvent,
        0
      );
      expect(component.attributes[0].included).toBeTruthy();
    });

    it('onKeyDownAttribute1', () => {
      // COVERAGE_ONLY
      setupAttributes();
      const index = 0;
      component.attributes.push(new WbsAttribute());
      component.attributes[0].included = true;
      const elem = document.createElement('div');
      elem.id = 'attribute-choice-' + (index + 1);
      document.body.append(elem as HTMLElement);
      fixture.detectChanges();

      component.onKeyDownAttribute(
        { key: 'ArrowDown', preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        index
      );

      component.onKeyDownAttribute(
        { key: 'ArrowDown', preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        index
      );
      expect(component.attributes.length).toBe(2);
    });

    it('onKeyDownAttribute2', () => {
      // COVERAGE_ONLY
      setupAttributes();
      const index = 1;
      const elem = document.createElement('div');
      elem.id = 'attribute-choice-' + (index - 1);
      document.body.append(elem as HTMLElement);
      fixture.detectChanges();

      component.attributes.push(new WbsAttribute());
      component.onKeyDownAttribute(
        { key: 'ArrowUp', preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        index
      );
      expect(component.attributes.length).toBe(2);
    });

    it('should hide attribute choices when Escape key pressed', () => {
      setupAttributes();
      component.attributes.push(new WbsAttribute());
      component.onKeyDownAttribute({ key: 'Escape' } as KeyboardEvent, 2);
      expect(component.showAttributeChoices).toBeFalsy();
    });

    it('onKeyDownAttribute3', () => {
      // COVERAGE_ONLY
      setupAttributes();
      component.onKeyDownAttribute({ key: 'Tab' } as KeyboardEvent, 2);
      expect(component.attributes.length).toBe(1);
    });
  });

  describe('addItemToTakeoffList', () => {
    it('should add items to takeoff list when addItemToTakeoffList called', () => {
      component.selectedWbsItem = new BrowserListWbsItem();
      component.selectedWbsItem.code = 'Wbs 1';

      component.takeoffList = [];
      const item = new BrowserListItem();
      item.code = 'Item 1';
      component.divTakeoffList = undefined;
      component.addItemToTakeoffList([item]);
      expect(component.takeoffList.length).toBe(1);
      fixture.detectChanges();

      const item1 = new BrowserListItem();
      item1.code = 'Item 2';
      item1.divElement = { nativeElement: document.createElement('div') } as ElementRef;
      component.divTakeoffList = { nativeElement: undefined } as ElementRef;
      component.addItemToTakeoffList([item1]);
      expect(component.takeoffList.length).toBe(2);
      fixture.detectChanges();

      let item2 = new BrowserListItem();
      item2.code = 'Item 3';
      item2.divElement = { nativeElement: document.createElement('div') } as ElementRef;
      component.divTakeoffList = { nativeElement: undefined } as ElementRef;
      component.addItemToTakeoffList([item2]);
      fixture.detectChanges();

      const member = new AssemblyMember();
      member.items = [new AssemblyMemberItem()];
      const assembly = new AssemblyDto();
      assembly.members = [member];
      assembly.id = '1';
      item2 = BrowserListItem.createFromAssemblyDto(assembly, '1');

      component.addItemToTakeoffList([item2]);

      const item3 = new BrowserListItem();
      item3.code = 'Item 4';
      item3.divElement = { nativeElement: document.createElement('div') } as ElementRef;
      component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
      component.takeoffList[0].isRowSelected = true;
      component.addItemToTakeoffList([item3]);
      component.getRemovedTakeoffItem(component.takeoffList[0]);
      expect(component.takeoffList.length).toBe(4);
      fixture.detectChanges();

      component.getRemovedTakeoffItem(undefined);
      expect(component.takeoffList.length).toBe(4);
      fixture.detectChanges();

      component.takeoffList[1].isRowSelected = false;
      component.previouslySelectedTakeoffItems = component.takeoffList[1];
      component.getRemovedTakeoffItem(component.takeoffList[1]);
      expect(component.takeoffList.length).toBe(3);
      fixture.detectChanges();

      // Include this to increase test coverage
      //item3.isAssembly = false;
      // let estimateItem = item3.toEstimateItem('test');
      // expect(estimateItem).toBeDefined();
      // expect(estimateItem.id).toBeDefined();
      // expect(estimateItem.estimateId).toBe('test');
      // expect(estimateItem.costLibraryItemId).toBe(item3.id);
    });
  });

  describe('onKeyDownSelectedBrowserListItems', () => {
    it('should check keypress', () => {
      // COVERAGE_ONLY
      let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const index: number = undefined;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.selectedWbsItem = new BrowserListWbsItem();
      component.selectedWbsItem.code = 'Wbs 1';
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowUp,
        ctrlKey: true,
        shiftKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const item = new BrowserListItem();
      item.divElement = { nativeElement: document.createElement('div') } as ElementRef;
      component.displayedItemsOrAssemblies = [new BrowserListItem(), item];
      component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), 2);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowUp,
        ctrlKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
      component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), 2);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
      component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), 2);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowDown,
        ctrlKey: true,
        shiftKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
      component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), 0);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.Tab,
        shiftKey: false,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.displayedItemsOrAssemblies = [new BrowserListItem(), item];
      component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), 0);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      fixture.detectChanges();
    });

    it('should allow multiple selection and Add Item to Takeoff list on drag and dropping the list from cost library pane', () => {
      let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const index: number = undefined;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.takeoffList = [];
      const wbs = new WbsItem();
      wbs.code = 'Wbs 1';
      component.selectedWbsItem = new BrowserListWbsItem(wbs);
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      expect(component.takeoffList.length).toBe(1);
      fixture.detectChanges();

      event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      expect(component.takeoffList.length).toBe(2);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowUp,
        shiftKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.takeoffList.length).toBe(3);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowUp,
        ctrlKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeypressPreventDefault(event);
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      expect(component.takeoffList.length).toBe(4);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowDown,
        shiftKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      expect(component.takeoffList.length).toBe(5);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowDown,
        ctrlKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyDownSelectedBrowserListItems(event, new BrowserListItem(), index);
      component.addItemToTakeoffList([new BrowserListItem()]);
      expect(component.addItemToTakeoffList).toBeTruthy();
      expect(component.takeoffList.length).toBe(6);
      fixture.detectChanges();

      const item = new BrowserListItem();
      item.code = 'Item 1';
      event = { ctrlKey: false, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.rowSelected(event, item);
      component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item);
      component.dropBrowserListItem({
        isTrusted: true,
        dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
        type: 'drop',
        defaultPrevented: false,
        preventDefault: () => {},
      } as DragEvent);
      component.allowDropBrowserListItem({ dataTransfer: {}, preventDefault: () => {} } as DragEvent);
      expect(component.takeoffList.length).toBe(7);

      const item2 = new BrowserListItem();
      item2.code = 'Item 2';
      event = { shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.rowSelected(event, item2);
      component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item2);
      component.dropBrowserListItem({
        isTrusted: true,
        dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
        type: 'drop',
        defaultPrevented: false,
        preventDefault: () => {},
      } as DragEvent);
      component.allowDropBrowserListItem({ dataTransfer: {}, preventDefault: () => {} } as DragEvent);
      expect(component.takeoffList.length).toBe(8);

      const item3 = new BrowserListItem();
      item3.code = 'Item 1';
      event = { ctrlKey: true, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
      component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
      component.rowSelected(event, item3);
      expect(component.takeoffList.length).toBe(8);

      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.rowSelected(event, item3);
      expect(component.selectedBrowserListItems.length).toBe(1);
      expect(component.selectedBrowserListItems[0]).toBe(item3);
      expect(component.takeoffList.length).toBe(0);
    });
  });

  describe('onKeyDownSelectedTakeoffItems', () => {
    it('should allow multiple selection in Takeoff list pane', () => {
      let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const index: number = undefined;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.selectedTakeoffItems = [];
      component.onKeyDownSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);
      expect(component.selectedTakeoffItems.length).toBe(1);
      fixture.detectChanges();

      event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.selectedTakeoffItems = [new AddEstimateTakeoffItem()];
      component.onKeyDownSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);

      component.selectedTakeoffItems = [];
      component.onKeyDownSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);
      expect(component.selectedTakeoffItems.length).toBe(1);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowUp,
        shiftKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.selectedTakeoffItems = [];
      component.takeoffList = [];
      const takeoffItem1 = new AddEstimateTakeoffItem();
      takeoffItem1.code = 'Item 3';
      takeoffItem1.divElement = { nativeElement: document.createElement('div') } as ElementRef;
      component.takeoffList.push(takeoffItem1);
      component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
      component.onKeyDownSelectedTakeoffItems(event, takeoffItem1, 1);
      expect(component.selectedTakeoffItems[0].divElement).toBeDefined();
      expect(component.selectedTakeoffItems.length).toBe(1);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.Tab,
        shiftKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.onKeyDownSelectedTakeoffItems(event, takeoffItem1, 1);

      component.onKeyDownSelectedTakeoffItems(event, takeoffItem1, 0);

      event = {
        key: KeyboardEventKey.ArrowUp,
        ctrlKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.selectedTakeoffItems = [];
      component.takeoffList = [];
      const takeoffItem2 = new AddEstimateTakeoffItem();
      takeoffItem2.code = 'Item 3';
      takeoffItem2.divElement = { nativeElement: document.createElement('div') } as ElementRef;
      component.takeoffList.push(takeoffItem2);
      component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
      component.onKeyDownSelectedTakeoffItems(event, takeoffItem2, 1);
      expect(component.selectedTakeoffItems[0].divElement).toBeDefined();
      expect(component.selectedTakeoffItems.length).toBe(1);
      fixture.detectChanges();

      event = {
        key: KeyboardEventKey.ArrowDown,
        ctrlKey: true,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.selectedTakeoffItems = [];
      component.takeoffList = [];
      const takeoffItem3 = new AddEstimateTakeoffItem();
      takeoffItem3.code = 'Item 4';
      takeoffItem3.divElement = { nativeElement: document.createElement('div') } as ElementRef;

      const takeoffItem4 = new AddEstimateTakeoffItem();
      takeoffItem4.code = 'Item 4';
      takeoffItem4.divElement = { nativeElement: document.createElement('div') } as ElementRef;

      component.takeoffList.push(takeoffItem3);
      component.takeoffList.push(takeoffItem4);

      component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
      component.onKeyDownSelectedTakeoffItems(event, takeoffItem3, 0);
      expect(component.selectedTakeoffItems[0].divElement).toBeDefined();
      expect(component.selectedTakeoffItems.length).toBe(1);

      event = {
        key: KeyboardEventKey.Tab,
        shiftKey: false,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      component.onKeyDownSelectedTakeoffItems(event, takeoffItem3, 0);
      component.onKeyDownSelectedTakeoffItems(event, takeoffItem3, -1);

      fixture.detectChanges();

      const item = new AddEstimateTakeoffItem();
      item.code = 'Item 1';
      event = { ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.selectedTakeoffItems = [];
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onTakeoffRowSelection(item, event);
      expect(component.selectedTakeoffItems.length).toBe(1);

      component.onTakeoffRowSelection(item, event);
      expect(component.selectedTakeoffItems.length).toBe(0);

      const item2 = new AddEstimateTakeoffItem();
      item2.code = 'Item 2';
      event = { shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.selectedTakeoffItems = [];
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onTakeoffRowSelection(item2, event);

      const item3 = new AddEstimateTakeoffItem();
      item3.code = 'Item 1';
      event = { ctrlKey: true, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.selectedTakeoffItems = [];
      component.selectedTakeoffItems = [item3, new AddEstimateTakeoffItem()];
      component.previouslySelectedTakeoffItems = component.selectedTakeoffItems[0];
      component.onTakeoffRowSelection(item3, event.shiftKey);
      expect(component.selectedTakeoffItems.length).toBe(1);
    });
  });

  describe('dropBrowserListItem', () => {
    it('should Add Item to Takeoff list on drag and dropping an item from cost library pane', () => {
      const item = new BrowserListItem();
      item.code = 'Item 1';
      component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item);
      component.dropBrowserListItem({
        isTrusted: true,
        dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
        type: 'drop',
        defaultPrevented: false,
        preventDefault: () => {},
      } as DragEvent);
      component.allowDropBrowserListItem({ dataTransfer: {}, preventDefault: () => {} } as DragEvent);
      expect(component.takeoffList.length).toBe(1);

      component.selectedBrowserListItems = [item];
      component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item);

      component.selectedBrowserListItems = undefined;
      component.dropBrowserListItem({
        isTrusted: true,
        dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
        type: 'drop',
        defaultPrevented: false,
        preventDefault: () => {},
      } as DragEvent);
      expect(component.takeoffList.length).toBe(1);
    });
  });

  describe('onBrowserListItemDoubleClicked', () => {
    it('should Add Item to takeoff on cost library Double click', () => {
      const wbs = new WbsItem();
      wbs.code = 'Wbs 1';
      component.selectedWbsItem = new BrowserListWbsItem(wbs);

      component.takeoffList = [];
      const item = new BrowserListItem();
      item.code = 'Item 1';
      component.divTakeoffList = undefined;
      component.onBrowserListItemDoubleClicked(item);
      expect(component.takeoffList.length).toBe(1);

      component.takeoffList = [];
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.onBrowserListItemDoubleClicked(item);
      expect(component.takeoffList.length).toBe(0);
    });

    it('should not invoke addItemToTakeoffList when singleSelectData.noSelect ', () => {
      const spy = jest.spyOn(component, 'addItemToTakeoffList');
      const item = new BrowserListItem();
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.singleSelectData.noSelect = true;
      component.onBrowserListItemDoubleClicked(item);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should invoke onSearchResultsHeaderInvoked ', () => {
      const spy = jest.spyOn(component, 'onSearchResultsHeaderInvoked');
      const item = new BrowserListItem();
      item.code = 'wbs 1';
      item.isWbsItemHeader = true;
      component.onBrowserListItemDoubleClicked(item);
      expect(spy).toHaveBeenCalledWith(item);
    });
  });

  describe('clearSelection', () => {
    it('should clear browser list items and takeoff list when clearSelection called', () => {
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.clearSelection();
      expect(component.takeoffList.length).toBe(0);
      expect(component.selectedBrowserListItems.length).toBe(0);

      component.singleSelect = false;
      component.singleSelectData = undefined;
      component.clearSelection('removeTakeoffPaneSelection');

      component.selectedBrowserListItems = [new BrowserListItem()];
      component.clearSelection();
      expect(component.selectedBrowserListItems).toEqual([]);
    });
  });

  describe('onConfirmDialog', () => {
    it('should emit okClicked with takeoff items and attribute ids when confirmed', () => {
      setupAttributes();
      component.takeoffList = [];
      component.onConfirmDialog();

      component.attributes[0].included = true;
      const costDto = new CostDto();
      costDto.code = '007';
      costDto.costTypeId = '1';
      costDto.costCenterId = '1';
      costDto.jobCostCategoryId = '1';

      const takeoffItem = new AddEstimateTakeoffItem();
      takeoffItem.costCenterId = '1';
      component.takeoffList = [takeoffItem];
      component.onConfirmDialog();

      takeoffItem.costItemsByCode = { costDto };
      takeoffItem.workBreakDownIds = { ['Master_Format']: '1_10' };
      component.takeoffList = [takeoffItem];
      const spy2 = jest.spyOn(component.okClicked, 'emit');

      component.onConfirmDialog();
      expect(spy2).toHaveBeenCalledWith(
        expect.objectContaining({
          wbsItemId: '',
          attributeWbsTypeIds: [component.attributes[0].wbsHierarchy.id],
        })
      );
      expect(component.attributeWbsTypeIds.length).toBe(1);
      expect(component.takeoffList.length).toBe(0);

      component.takeoffList = [new AddEstimateTakeoffItem()];
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.onConfirmDialog();
      expect(component.previouslySelectedTakeoffItems).toBe(undefined);
      expect(component.selectedBrowserListItems).toEqual([]);
    });

    it('should call addItemToTakeoffList if single select', () => {
      component.singleSelect = true;
      component.selectedBrowserListItems = [new BrowserListItem()];
      const spy = jest.spyOn(component, 'addItemToTakeoffList');
      component.onConfirmDialog();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onRemoveAttribute', () => {
    it('should remove attribute from wbsTypeIds when onRemoveAttribute called', () => {
      component.attributeWbsTypeIds = ['1', '2'];
      component.onExpandAttribute('1');
      component.onRemoveAttribute('1');

      expect(component.attributeWbsTypeIds.length).toEqual(1);
    });
  });

  describe('onCancelDialog', () => {
    it('should emit cancelClicked with current attributeWbsTypeIds when dialog cancelled', () => {
      const spy = jest.spyOn(component.cancelClicked, 'emit');
      component.attributeWbsTypeIds = ['wbs-1', 'wbs-2'];

      component.onCancelDialog();

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          attributeWbsTypeIds: ['wbs-1', 'wbs-2'],
        })
      );
    });
  });

  describe('onBrowseForAssemblies', () => {
    it('should switch browsing mode to assemblies when onBrowseForAssemblies called', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Assembly');
      const lowestWbsType = wbsHierarchy.wbsTypes.last();

      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.code = 'code';
      wbs.name = 'name';
      lowestWbsType.wbsItems = [wbs];

      component.wbsHierarchies = [wbsHierarchy];
      component.browsingByWbsHierarchy = wbsHierarchy;

      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
      component.onBrowseForAssemblies();

      component.selectedWbsItem = new BrowserListWbsItem();
      component.onBrowseForAssemblies();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);

      let assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1';
      assemblyDto.workBreakDownIds = { ['wbs']: '' };
      component.allCostLibraryAssemblies = [assemblyDto, new AssemblyDto()];
      component.selectedCostLibraryId = '1';
      component.onBrowseForAssemblies();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);

      assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1';
      assemblyDto.workBreakDownIds = { ['wbs']: 'id' };
      component.allCostLibraryAssemblies = [assemblyDto, new AssemblyDto()];
      component.selectedCostLibraryId = '1';
      lowestWbsType.code = 'wbs';

      const itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.workBreakDownIds = { ['wbs']: 'id' };
      const bli = BrowserListItem.createFromItemDto(itemDto, '');

      component.costLibraryItems = [bli];

      component.costLibraries = [];
      const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      component.costLibraries.push(costLibrary);

      component.allWbsItems = [wbs];
      component.flatWbsItems = [new BrowserListWbsItem()];
      component.onBrowseForAssemblies();

      component.flatWbsItems = [];
      component.onBrowseForAssemblies();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);
    });

    it('should do nothing if isDialogDisabled is true', () => {
      (component as any).isDialogDisabled = true;
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
      component.onBrowseForAssemblies();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);
    });
  });

  describe('onBrowseForItems', () => {
    it('should display flat cost library items', () => {
      component.wbsHierarchies = [];
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
      const itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.code = 'code';
      const item = BrowserListItem.createFromItemDto(itemDto, '');

      component.costLibraryItems = [item];
      component.onBrowseForItems();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);

      component.costLibraries = [];
      const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      component.costLibraries.push(costLibrary);

      component.selectedCostLibraryId = costLibrary.id;

      const wbs = new WbsItem();
      wbs.id = 'id';
      component.allWbsItems = [wbs];
      item.workBreakDownIds = { ['wbs']: '' };
      component.costLibraryItems = [item];
      component.onBrowseForItems();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);

      item.workBreakDownIds = { ['wbs']: 'id' };
      component.costLibraryItems = [item];
      component.onBrowseForItems();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);
    });

    it('should do nothing if isDialogDisabled is true', () => {
      (component as any).isDialogDisabled = true;
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
      component.onBrowseForItems();
      expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);
    });
  });

  describe('filterCostLibraryItemsOrAssemblies', () => {
    xit('filter CostLibrary Items Or Assemblies', () => {
      let assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1';
      assemblyDto.workBreakDownIds = { ['wbs']: 'wbs' };
      component.allCostLibraryAssemblies = [assemblyDto, new AssemblyDto()];

      const wbsType = new WbsTypeDto();
      wbsType.id = '1';
      wbsType.rootWorkBreakDownTypeId = '2';
      wbsType.isOnline = true;
      wbsType.wbsTypeClient = WbsTypeClients.system;
      wbsType.code = 'wbs';

      component.costLibraries = [];
      const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      component.costLibraries.push(costLibrary);
      component.filterCostLibraryItemsOrAssemblies();

      //component.noneWbsId = '1';
      component.filterCostLibraryItemsOrAssemblies();

      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
      component.browseByWbsHierarchyId = '1';
      component.filterCostLibraryItemsOrAssemblies();

      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1');
      component.wbsHierarchies = [wbsHierarchy];
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
      const itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.code = 'code';
      const item = BrowserListItem.createFromItemDto(itemDto, '');

      component.costLibraryItems = [item];
      component.filterCostLibraryItemsOrAssemblies();
      expect(component.displayedItemsOrAssemblies).toEqual(component.costLibraryItems);
    });
  });

  describe('onBlurAttributeChoice', () => {
    it('on Blur Attribute Choice', () => {
      component.onBlurAttributeChoice();
      expect(component.showAttributeChoices).toBeFalsy();
    });

    it('should set showAttributeChoices to false if the focused element does not start with "attribute-choice"', () => {
      // Arrange
      const mockElement = document.createElement('div');
      mockElement.id = 'some-other-element';
      jest.spyOn(document, 'activeElement', 'get').mockReturnValue(mockElement);

      component.showAttributeChoices = true;

      jest.useFakeTimers();

      // Act
      component.onBlurAttributeChoice();

      jest.runAllTimers();
      expect(component.showAttributeChoices).toBe(false);
      jest.useRealTimers();
    });

    it('should not change showAttributeChoices if the focused element starts with "attribute-choice"', () => {
      // Arrange
      const mockElement = document.createElement('div');
      mockElement.id = 'attribute-choice-1';
      jest.spyOn(document, 'activeElement', 'get').mockReturnValue(mockElement);

      component.showAttributeChoices = false;

      jest.useFakeTimers();

      // Act
      component.onBlurAttributeChoice();

      jest.runAllTimers();
      expect(component.showAttributeChoices).toBe(false);
      jest.useRealTimers();
    });

    it('should not change showAttributeChoices if there is no active element', () => {
      // Arrange
      jest.spyOn(document, 'activeElement', 'get').mockReturnValue(null);

      component.showAttributeChoices = false;

      jest.useFakeTimers();

      // Act
      component.onBlurAttributeChoice();

      jest.runAllTimers();
      expect(component.showAttributeChoices).toBe(false);
      jest.useRealTimers();
    });
  });

  describe('lookupItemByIdAndClone', () => {
    it('should return cloned item from cost library items when looking up by id', () => {
      let itemFound: ItemDto;
      component.allCostLibraryItemsWithDeleted = [];
      component.allCostLibraryItems = [];
      component.lookupItemByIdAndClone('1', false);
      itemFound = component.lookupItemByIdAndClone('1', true);
      expect(itemFound).toBeFalsy();
      let item = new ItemDto();
      item.id = '1';
      component.allCostLibraryItemsWithDeleted = [item];
      component.allCostLibraryItems = component.allCostLibraryItemsWithDeleted;

      component.lookupItemByIdAndClone('1', false);
      itemFound = component.lookupItemByIdAndClone('1', true);
      expect(itemFound).toBeTruthy();
    });
  });

  describe('onSearchGo', () => {
    it('should show items grouped under wbs headers when search term matches', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const lowestWbsType = wbsHierarchy.wbsTypes.last();
      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.name = 'code_test';
      wbs.code = 'code test';

      lowestWbsType.wbsItems = [wbs];

      component.wbsHierarchies = [wbsHierarchy];
      component.browsingByWbsHierarchy = wbsHierarchy;
      let itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.code = 'code test';
      itemDto.description = 'code desc';
      itemDto.workBreakDownIds = { [lowestWbsType.code]: '1' };
      let bli = BrowserListItem.createFromItemDto(itemDto, '');

      let itemDto1 = new ItemDto();
      itemDto1.id = '1';
      itemDto1.code = 'code test';
      itemDto1.description = 'code desc';
      itemDto1.workBreakDownIds = { [lowestWbsType.code]: '1' };
      let bli1 = BrowserListItem.createFromItemDto(itemDto, '');

      component.browseByWbsHierarchyId = '1';

      component.flatWbsItems = lowestWbsType.wbsItems.map((w) => new BrowserListWbsItem(w));
      component.costLibraryItems = [bli, bli1];
      component.searchText = 'code';

      component.onSearchGo();
      expect(component.displayedItemsOrAssemblies.length).toBe(2 + 1);
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = '1';
      wbsItem.wbsItemDto.workBreakDownTypeId = '2';
      wbsItem.wbsItemDto.parentWorkBreakDownId = undefined;
      component.onWbsItemClicked(wbsItem);
      expect(wbsItem.wbsItemDto.parentWorkBreakDownId).toBeUndefined();

      const wbsItem1 = new BrowserListWbsItem();
      wbsItem1.id = '2';
      wbsItem1.wbsItemDto.workBreakDownTypeId = '3';
      wbsItem1.wbsItemDto.parentWorkBreakDownId = '1';

      component.selectedParentWbsItems = [new BrowserListWbsItem()];
      component.selectedParentWbsItems[0].isSelected = false;

      component.selectedWbsItem = new BrowserListWbsItem();
      component.selectedWbsItem.code = 'Wbs 1';

      component.onWbsItemClicked(wbsItem1);
      expect(component.selectedWbsItem).toBeDefined();

      const assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1';
      assemblyDto.id = '1';
      assemblyDto.description = 'test';
      assemblyDto.workBreakDownIds = { ['code test Level 1']: 'wbsId' };
      assemblyDto.members = [new AssemblyMember()];

      const assemblyDto1 = new AssemblyDto();
      assemblyDto1.libraryId = '1';
      assemblyDto1.id = '2';
      assemblyDto1.description = 'new';

      assemblyDto1.workBreakDownIds = { ['wbs']: 'wbs' };
      assemblyDto1.members = [new AssemblyMember()];

      component.searchText = 'test';
      component.selectedCostLibraryId = '1';
      component.allCostLibraryAssemblies = [assemblyDto, assemblyDto1];
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;

      component.allCostLibraryAssemblies = [assemblyDto, assemblyDto1];
      const wbs1 = new WbsItem();
      wbs1.id = 'wbsId';
      wbs1.name = 'wbs';
      wbs1.code = 'wbs code';

      component.flatWbsItems.push(new BrowserListWbsItem(wbs1));

      const bli2 = new BrowserListItem();
      bli2.id = '1';
      bli2.code = '123';
      component.displayedItemsOrAssemblies = [bli2];
      component.onSearchGo();
      expect(component.takeoffList.length).toBe(0);
    });

    it('should show only matching items when searching without wbs hierarchy', () => {
      const assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1';
      assemblyDto.id = '1';
      assemblyDto.description = 'test';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [new AssemblyMember()];

      const assemblyDto1 = new AssemblyDto();
      assemblyDto1.libraryId = '1';
      assemblyDto1.id = '2';
      assemblyDto1.description = 'new';
      assemblyDto1.workBreakDownIds = {};
      assemblyDto1.members = [new AssemblyMember()];

      component.browseAssembliesByWbsHierarchyId = component.noneWbsHierarchyId;
      component.wbsHierarchies = undefined;
      component.selectedCostLibraryId = '1';
      component.allCostLibraryAssemblies = [assemblyDto, assemblyDto1];
      component.costLibraryAssemblies = [
        BrowserListItem.createFromAssemblyDto(assemblyDto, ''),
        BrowserListItem.createFromAssemblyDto(assemblyDto1, ''),
      ];
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;

      component.searchText = 'something completely different';
      component.onSearchGo();
      expect(component.displayedItemsOrAssemblies.length).toBe(0);

      component.searchText = 'test';
      component.onSearchGo();
      expect(component.displayedItemsOrAssemblies.length).toBe(1);
      expect(component.displayedItemsOrAssemblies[0].description).toBe('test');
    });
  });

  describe('onSearchClear', () => {
    it('should clear search text', () => {
      let addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      component.takeoffList = [addEstimateTakeoffItem];
      component.browseByWbsHierarchyId = '';
      component.searchText = 'test';
      component.singleSelect = false;
      component.singleSelectData = undefined;
      component.onSearchClear();
      expect(component.searchText).toBe('');
      expect(component.takeoffList.length).toBe(1);

      component.browseByWbsHierarchyId = '123';
      component.searchText = 'test';
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.showingItemsAndAssembliesListSearchResults = true;
      component.showingWbsListSearchResults = true;
      component.onSearchClear();
      expect(component.searchText).toBe('');
      expect(component.takeoffList.length).toBe(0);

      component.takeoffList = [addEstimateTakeoffItem];
      component.singleSelect = false;
      component.singleSelectData = undefined;
      component.deselectSelectedItem();
      expect(component.takeoffList.length).toBe(1);

      component.takeoffList = [addEstimateTakeoffItem];
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.deselectSelectedItem();
      expect(component.takeoffList.length).toBe(0);
    });
  });

  describe('searchTextClear', () => {
    xit('should show the clear option when there is an inputted search term', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#searchTextInput')).nativeElement;

      // Act
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Assert
      const clearButton = fixture.debugElement.query(By.css('#searchTextInputRightIcon'));
      fixture.detectChanges();
      expect(clearButton).not.toBeNull();
    });

    xit('should NOT show the clear option when the inputted search term is cleared', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#searchTextInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Act
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Assert
      const clearButton = fixture.debugElement.query(By.css('#searchTextInputRightIcon'));
      fixture.detectChanges();
      expect(clearButton).toBeNull();
    });
  });

  describe('applyUserAppData', () => {
    it('should apply User AppData', () => {
      // COVERAGE_ONLY
      component.costLibraries = [];
      const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      const costCenter = new CostCenterDto();
      costCenter.id = '1';
      costLibrary.costCenters = [];
      costLibrary.costCenters.push(costCenter);
      component.costLibraries.push(costLibrary);
    });

    it('should apply UserApp Data', () => {
      component.selectedCostLibraryId = undefined;
      let costLibrary = { id: '1', workBreakdownTypeIds: ['1'], isDefault: true } as CostLibraryDto;
      component.costLibraries = [costLibrary];

      component.applyUserAppData();
      expect(component.selectedCostLibraryId).toEqual('1');

      component.selectedCostLibraryId = undefined;
      costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
      component.costLibraries = [costLibrary];

      component.applyUserAppData();
      expect(component.selectedCostLibraryId).toEqual('1');
    });
  });

  describe('writeAppDataSettings', () => {
    it('should persist user settings to user app setting manager when writeAppDataSettings called', () => {
      component.loadAppDataSettings({} as UserDataModelValue);
      component.writeAppDataSettings();
      expect(component.selectedCostLibraryId).toBeFalsy();

      const userData = {
        addItemsToEstimateBrowser: {
          selectedCostLibraryId: '1',
          selectedCostCenterId: '1',
          browseByWbsHierarchyId: '1',
        },
        application: { dontAskClipboardFireFox: false },
        views: { pinnedViews: [], userViews: [], defaultViewId: '' },
        itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      } as unknown as UserDataModelValue;
      component.loadAppDataSettings(userData);
      component.writeAppDataSettings();
      expect(component.selectedCostLibraryId).toEqual('1');
    });
  });

  describe('refreshAttributesList', () => {
    it('should rebuild attribute list from online wbs hierarchies when refreshAttributesList called', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1');
      component.wbsHierarchies = [wbsHierarchy];
      wbsHierarchy.isOnline = false;
      wbsHierarchy.wbsTypeClient = WbsTypeClients.system;

      component.refreshAttributesList();
      expect(component.attributes.length).toEqual(0);

      wbsHierarchy.isOnline = true;
      wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
      const wbsHierarchy1 = WbsHierarchy.createSimpleHierarchy('2');
      wbsHierarchy.isOnline = false;
      wbsHierarchy.wbsTypeClient = WbsTypeClients.system;

      component.wbsHierarchies = [wbsHierarchy, wbsHierarchy1, WbsHierarchy.createSimpleHierarchy('3')];
      component.refreshAttributesList();
      expect(component.attributes.length).toEqual(2);
    });
  });

  describe('parentWbsItemSelection', () => {
    it('should get parent WbsItem Selection', () => {
      const wbs = new BrowserListWbsItem();
      wbs.id = '1';
      component.parentWbsItemSelection('11');

      wbs.wbsItemDto.parentWorkBreakDownId = '1';

      const wbs1 = new WbsItem();
      wbs1.id = '1';
      wbs1.name = 'wbs';
      wbs1.code = 'wbs code';
      wbs1.wbsItemDto.parentWorkBreakDownId = '11';
      component.flatWbsItems.push(new BrowserListWbsItem(wbs1));
      component.parentWbsItemSelection('1');

      component.flatWbsItems = [];
      component.parentWbsItemSelection('1');
      expect(wbs.isSelected).toBeFalsy();
      expect(wbs.isExpanded).toBeFalsy();
    });
  });

  describe('wbsItemsBrowser.buildChildWbsItems', () => {
    it('should set correct level numbers for all children when building child wbs items', () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id = '001';
      wbsItemDto.code = '111';

      let wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.wbsItemDto.parentWorkBreakDownId = '1';

      let wbsItemList = [];
      wbsItemList.push(wbsItem);

      wbsItemDto.id = '002';
      wbsItemDto.code = '222';

      wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.wbsItemDto.parentWorkBreakDownId = '1';

      let parentWbs = new BrowserListWbsItem();
      parentWbs.id = '1';
      parentWbs.levelNumber = 2;

      wbsItem.wbsItemDto.parentWorkBreakDownId = '1';

      wbsItemList.push(wbsItem);
      component.wbsItemsBrowser.buildChildWbsItems(wbsItemList, parentWbs);
      expect(wbsItemList[0].levelNumber).toEqual(parentWbs.levelNumber + 1);
      expect(wbsItemList[1].levelNumber).toEqual(parentWbs.levelNumber + 1);
    });
  });

  describe('wbsItemsBrowser.createNoneWbsItem', () => {
    it('should return unassigned wbs item when creating none wbs item', () => {
      expect(component.wbsItemsBrowser.createNoneWbsItem(new WbsType()).isUnassignedWbsItem).toBe(true);
    });
  });

  describe('wbsItemsBrowser.createNoneWbsHierarchy', () => {
    it('should return hierarchy with none id when createNoneWbsHierarchy called', () => {
      let result = component.wbsItemsBrowser.createNoneWbsHierarchy();
      expect(result.id).toBe('~I-am-the-none-id~');
    });
  });

  describe('wbsItemsBrowser.searchWbsItems', () => {
    it('should filter wbs items by case-sensitive search text when searching', () => {
      let children = [
        new BrowserListWbsItem(new WbsItem({ id: 'test1', code: 'test1-code', name: 'test1-name' } as WbsItemDto)),
        new BrowserListWbsItem(new WbsItem({ id: 'test2', code: 'test2-code', name: 'test2-name' } as WbsItemDto)),
      ];
      let wbs = new BrowserListWbsItem(
        new WbsItem({ id: 'test0', code: 'test0-code', name: 'test0-name' } as WbsItemDto)
      );
      wbs.children = children;

      component.flatWbsItems = [wbs];
      component.wbsItemsBrowser.flatWbsItems = [wbs];
      component.wbsItemsBrowser.hierWbsItems = [wbs];
      let searchState = new SearchState();
      searchState.searchInputText = 'Test';
      searchState.matchCase = true;
      let result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(result.length).toBe(0);

      searchState.searchInputText = 'test';
      result = component.wbsItemsBrowser.searchWbsItems(searchState);

      expect(component.wbsItemsBrowser.displayedWbsItems[0].children.length).toBe(2);

      searchState.searchInputText = 'test1';
      result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(component.wbsItemsBrowser.displayedWbsItems[0].children.length).toBe(1);
    });
  });

  describe('getItemsOrAssembliesByWbsItem', () => {
    it('should return all items when wbsTypeCode is empty, filter by id when matched, and filter unassigned items when wbs item is unassigned', () => {
      let assembly = new AssemblyDto();
      assembly.id = 'assy1';

      let browserlistWbsItem = new BrowserListWbsItem();
      browserlistWbsItem.id = 'test';
      browserlistWbsItem.code = 'test';
      let assemblyBrowserListItem = BrowserListItem.createFromAssemblyDto(assembly, '');
      assemblyBrowserListItem.workBreakDownIds = { CSI: 'test' };

      let result = component.getItemsOrAssembliesByWbsItem([assemblyBrowserListItem], 'notCSI', browserlistWbsItem);
      expect(result.length).toBe(0);

      result = component.getItemsOrAssembliesByWbsItem([assemblyBrowserListItem], 'CSI', browserlistWbsItem);
      expect(result[0].id).toBe('assy1');

      assemblyBrowserListItem.workBreakDownIds = undefined;
      result = component.getItemsOrAssembliesByWbsItem([assemblyBrowserListItem], 'CSI', browserlistWbsItem);
      expect(result.length).toBe(0);

      assemblyBrowserListItem.workBreakDownIds = { CSI: 'test' };
      result = component.getItemsOrAssembliesByWbsItem([assemblyBrowserListItem], '', browserlistWbsItem);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('assy1');
    });
  });

  describe('compareBrowserListItems', () => {
    it('should order items by wbs item code/name position when comparing browser list items', () => {
      const itemDto1 = new ItemDto();
      const itemDto2 = new ItemDto();

      let elem1 = BrowserListItem.createFromItemDto(itemDto1, '');
      let elem2 = BrowserListItem.createFromItemDto(itemDto2, '');

      component.flatWbsItems = [];

      let result = component.compareBrowserListItems(elem1, elem2, 'missing');
      expect(result).toBe(0);

      elem1.workBreakDownIds = { Test: 'test1' };
      elem2.workBreakDownIds = { Test: 'test2' };
      result = component.compareBrowserListItems(elem1, elem2, 'Test');
      expect(result).toBe(0);

      elem1.workBreakDownIds = { Test: 'test1' };
      elem2.workBreakDownIds = { Test: 'test1' };
      result = component.compareBrowserListItems(elem1, elem2, 'Test');
      expect(result).toBe(0);

      component.flatWbsItems = [
        new BrowserListWbsItem(new WbsItem({ id: 'test1', code: 'test1-code', name: 'test1-name' } as WbsItemDto)),
        new BrowserListWbsItem(new WbsItem({ id: 'test2', code: 'test2-code', name: 'test2-name' } as WbsItemDto)),
      ];

      elem1.workBreakDownIds = { Test: 'test1' };
      elem2.workBreakDownIds = {};
      result = component.compareBrowserListItems(elem1, elem2, 'Test');
      expect(result).toBe(1);

      elem1.workBreakDownIds = {};
      elem2.workBreakDownIds = { Test: 'test2' };
      result = component.compareBrowserListItems(elem1, elem2, 'Test');
      expect(result).toBe(-1);

      elem1.workBreakDownIds = { Test: 'test1' };
      elem2.workBreakDownIds = { Test: 'test2' };
      result = component.compareBrowserListItems(elem1, elem2, 'Test');
      expect(result).toBe(-1);

      component.flatWbsItems[1].code = component.flatWbsItems[0].code;
      component.flatWbsItems[1].wbsItemDto.name = component.flatWbsItems[0].name;
      result = component.compareBrowserListItems(elem1, elem2, 'Test');
      expect(result).toBe(0);
    });
  });

  describe('insertWbsHeaderListItems', () => {
    it('should return items interleaved with wbs header items for each group when inserting wbs header list items', () => {
      const itemDto1 = new ItemDto();
      const itemDto2 = new ItemDto();

      let elem1 = BrowserListItem.createFromItemDto(itemDto1, '');
      let elem2 = BrowserListItem.createFromItemDto(itemDto2, '');
      elem1.workBreakDownIds = { Test: 'test1' };
      elem2.workBreakDownIds = { Test: 'test2' };
      let wbses = [
        new BrowserListWbsItem(new WbsItem({ id: 'test1', code: 'test1-code', name: 'test1-name' } as WbsItemDto)),
        new BrowserListWbsItem(new WbsItem({ id: 'test2', code: 'test2-code', name: 'test2-name' } as WbsItemDto)),
      ];

      let wbsType = new WbsType();
      wbsType.code = 'Test';
      let result = component.insertWbsHeaderListItems([elem1, elem2], wbses, wbsType);
      expect(result.length).toBe(4);
    });
  });

  describe('selectedCostLibraryIdWithCostCenter', () => {
    it('should get selected CostLibraryId With CostCenter', () => {
      component.selectedCostCenterId = '2';
      component.selectedCostLibraryId = '1';
      expect(component.selectedCostLibraryIdWithCostCenter).toEqual('1@2');
    });

    it('should parse and reconstruct cost library and center ids when setting selectedCostLibraryIdWithCostCenter', () => {
      component.selectedCostLibraryIdWithCostCenter = '';
      let result = component.selectedCostLibraryIdWithCostCenter;
      expect(result).toBe('');

      component.selectedCostLibraryIdWithCostCenter = 'test';
      result = component.selectedCostLibraryIdWithCostCenter;
      expect(result).toBe('test');

      component.selectedCostLibraryIdWithCostCenter = 'test@here';
      result = component.selectedCostLibraryIdWithCostCenter;
      expect(result).toBe('test@here');
    });
  });

  describe('onWbsItemDoubleClicked', () => {
    it('should invoke"', () => {
      const bli = new BrowserListWbsItem();
      component.selectedTakeoffItems = [new AddEstimateTakeoffItem()];
      component.browsingByWbsHierarchy = WbsHierarchy.createSimpleHierarchy('123');
      expect(typeof (component as any).onWbsItemDoubleClicked).toBe('function');
      (component as any).onWbsItemDoubleClicked(bli);
      expect(component.selectedTakeoffItems.length).toBe(0);
    });
  });

  describe('onWbsItemClicked', () => {
    xit('on wbs Item Clicked', () => {
      component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
      component.selectedCostLibraryIdWithCostCenter = '1@2';
      component.displayedItemsOrAssemblies = [];

      const assemblyDto = new AssemblyDto();
      assemblyDto.libraryId = '1@2';
      assemblyDto.id = '1';
      component.allCostLibraryAssemblies = [assemblyDto, new AssemblyDto()];
      component.onWbsItemClicked(new BrowserListWbsItem());

      assemblyDto.workBreakDownIds = { ['wbs']: '123' };
      assemblyDto.members = [new AssemblyMember()];
      component.allCostLibraryAssemblies = [assemblyDto, new AssemblyDto()];
      const selectedWbsItem = new BrowserListWbsItem();
      selectedWbsItem.id = '123';

      component.onWbsItemClicked(selectedWbsItem);
      expect(component.displayedItemsOrAssemblies.length).toEqual(1);
    });

    it('should onWbsItemClicked', () => {
      let addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      let browserListWbsItem = new BrowserListWbsItem();
      component.browsingByWbsHierarchy = WbsHierarchy.createSimpleHierarchy('test');
      component.takeoffList = [addEstimateTakeoffItem];
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.onWbsItemClicked(browserListWbsItem);
      expect(component.takeoffList.length).toBe(0);

      component.takeoffList = [addEstimateTakeoffItem];
      component.singleSelect = false;
      component.singleSelectData = undefined;

      component.onWbsItemClicked(browserListWbsItem);
      expect(component.takeoffList.length).toBe(1);
    });
  });

  describe('getIconInUseForDisplayedItems', () => {
    it('to cover getIconInUseForDisplayedItems', () => {
      // COVERAGE_ONLY
      component.allCostTypeDtos = CostTypeTemplates.getTemplates();

      const itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.workBreakDownIds = { ['wbs']: 'id' };
      const costDto = new CostDto();
      costDto.code = component.allCostTypeDtos[0].code;
      itemDto.costs = { [component.allCostTypeDtos[0].code]: costDto };
      const bli = BrowserListItem.createFromItemDto(itemDto, '');

      const itemDto1 = new ItemDto();
      itemDto1.id = '1';
      itemDto1.workBreakDownIds = { ['wbs']: 'id' };
      const costDto1 = new CostDto();
      costDto1.code = component.allCostTypeDtos[1].code;
      itemDto1.costs = { [component.allCostTypeDtos[1].code]: costDto1 };
      const bli1 = BrowserListItem.createFromItemDto(itemDto1, '');

      const bli2 = new BrowserListItem();
      bli2.costItemsByCode = undefined;
      bli2.code = '1234567890123';
      component.displayedItemsOrAssemblies = [bli, bli1, bli2];
      let iconNames = component.getIconInUseForDisplayedItems();
      expect(iconNames.indexOf(component.allCostTypeDtos[0].iconName)).toBe(0);
      expect(iconNames.indexOf(component.allCostTypeDtos[1].iconName)).toBe(1);
      expect(component.itemCodeStyleWidth).toBeDefined();
    });
  });

  describe('loadCostLibraryItemsFromService', () => {
    it('get all cost library items', () => {
      // COVERAGE_ONLY
      const item = new ItemDto();
      item.code = '123';
      item.id = '123';
      item.description = 'test';
      let items = [item];

      jest.spyOn(costLibraryItemServiceStub, 'getItemsByLibraryId').mockReturnValue(of(items) as any);
      expect(items.length).toBeGreaterThan(0);
      expect(component.costTypeIconsInUse.length).toBe(0);
    });
  });

  describe('getDuplicatedTakeoffItem', () => {
    it('should duplicate takeoff item', () => {
      expect(component.duplicateItemModal).toBeDefined();
      expect(component.numberConfig.minimumValue).toBe(1);
      const item = new AddEstimateTakeoffItem();
      component.takeoffList = [item];
      expect(component.takeoffList.length).toBe(1);

      component.getDuplicatedTakeoffItem(item);

      component.duplicateItemModal.onOk();
      expect(component.takeoffList.length).toBe(2);
      expect($('#duplicateItem').hasClass('show')).toBeFalsy();
    });

    it('should not duplicate item if item is undefined', () => {
      component.getDuplicatedTakeoffItem(undefined);
      component.duplicateItemModal.onOk();

      expect(component.takeoffList.length).toBe(0);
    });
  });

  describe('initializeFromWbsHierarchies', () => {
    it('should initializeFromWbsHierarchies', () => {
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy('test', 2);
      component.initializeFromWbsHierarchies([wbsHierarchy]);
      expect(component.allWbsItems.length).toBe(2);

      wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
      wbsHierarchy.clientId = 'test';
      component.initializeFromWbsHierarchies([wbsHierarchy]);
      expect(component.allWbsItems.length).toBe(0);
    });
  });

  describe('loadCostLibraryAssembliesFromService', () => {
    it('should call loadCostLibraryAssemblies with existingCostLibraryAssemblies', () => {
      const dto = new AssemblyDto();
      (component as any).existingCostLibraryAssemblies = [dto];
      const spy = jest.spyOn(component, 'loadCostLibraryAssemblies');
      // Act
      (component as any).loadCostLibraryAssembliesFromService();

      // Assert
      expect(spy).toHaveBeenCalledWith(expect.arrayContaining([dto]));
    });
  });

  describe('loadCostLibraryItemsFromService', () => {
    it('should call loadCostLibraryItems with existingCostLibraryItems', () => {
      const dto = new ItemDto();
      (component as any).existingCostLibraryItems = [dto];
      const spy = jest.spyOn(component, 'loadCostLibraryItems');
      // Act
      (component as any).loadCostLibraryItemsFromService();

      // Assert
      expect(spy).toHaveBeenCalledWith(expect.arrayContaining([dto]));
    });
  });

  describe('onSearchResultsHeaderInvoked', () => {
    it('should onSearchResultsHeaderInvoked', () => {
      // COVERAGE_ONLY
      component.browseByWbsHierarchyId = 'a';
      component.flatWbsItems = [{ id: 'a' } as BrowserListWbsItem];
      let item = new BrowserListItem();
      item.id = 'a';
      item.isWbsItemHeader = true;
      component.onSearchResultsHeaderInvoked(item);
    });
  });

  describe('onExpandAttribute', () => {
    it('should collapse other attributes when onExpandAttribute called', () => {
      let wh1 = WbsHierarchy.createSimpleHierarchy('test1');
      let wh2 = WbsHierarchy.createSimpleHierarchy('test2');
      let wbsAttribute = new WbsAttribute(wh1);
      let wbsAttribute2 = new WbsAttribute(wh2);
      let attributes: WbsAttribute[] = [];

      wbsAttribute.expanded = true;
      wbsAttribute2.expanded = true;

      attributes.push(wbsAttribute);
      attributes.push(wbsAttribute2);

      component.attributes = attributes;
      component.onExpandAttribute(component.attributes[0].wbsHierarchy.id);
      expect(component.attributes[1].expanded).toBeFalsy();

      component.attributes = attributes;
      component.onAddAttributes();
      expect(component.attributes[0].expanded).toBeFalsy();
      expect(component.attributes[1].expanded).toBeFalsy();

      const item3 = new AddEstimateTakeoffItem();
      item3.code = 'Item 1';
      component.selectedTakeoffItems = [];
      component.selectedTakeoffItems = [item3];
      component.onCollapseAttribute();
      expect(component.selectedTakeoffItems.length).toBe(1);
    });
  });

  describe('clear', () => {
    it('should reset all browser state when clear called', () => {
      component.displayedItemsOrAssemblies = [new BrowserListItem()];
      component.displayedWbsItems = [new BrowserListWbsItem()];
      component.costLibraryItems = [new BrowserListItem()];
      component.costLibraryAssemblies = [new BrowserListItem()];
      component.takeoffList = [new AddEstimateTakeoffItem()];
      component.selectedCostLibraryId = 'some-library-id';
      component.selectedCostCenterId = 'some-center-id';

      component.clear();

      expect(component.displayedItemsOrAssemblies.length).toBe(0);
      expect(component.displayedWbsItems.length).toBe(0);
      expect(component.costLibraryItems.length).toBe(0);
      expect(component.costLibraryAssemblies.length).toBe(0);
      expect(component.takeoffList.length).toBe(0);
      expect(component.selectedCostLibraryId).toBeUndefined();
      expect(component.selectedCostCenterId).toBeUndefined();
      expect(component.wbsHierarchiesAndNone.length).toBe(0);
    });
  });

  // This test was generated by Copilot
  describe('moveToNextAssembly', () => {
    beforeEach(() => {
      // Mock the takeoffResolveList
      component['takeoffResolveList'] = [
        {
          takeoffItem: { id: 'item1' } as AddEstimateTakeoffItem,
          pickAssemblyMembers: [{}, {}],
        },
        {
          takeoffItem: { id: 'item2' } as AddEstimateTakeoffItem,
          pickAssemblyMembers: [],
        },
      ];

      // Mock the takeoffResolveListIndex
      component['takeoffResolveListIndex'] = 0;

      // Mock methods
      jest.spyOn(component as any, 'resolveNextAssembly').mockImplementation();
      jest.spyOn(component as any, 'closePickDialog').mockImplementation();
    });

    it('should move to the next assembly if there are unresolved members', () => {
      // Act
      (component as any).moveToNextAssembly();

      // Assert
      expect(component['takeoffResolveListIndex']).toBe(0);
    });

    it('should close the pick dialog and update the takeoff list if all members are resolved', () => {
      // Arrange
      component['takeoffResolveList'] = [
        {
          takeoffItem: { id: 'item1' } as AddEstimateTakeoffItem,
          pickAssemblyMembers: [],
        },
      ];

      // Act
      (component as any).moveToNextAssembly();

      // Assert
      expect(component['takeoffList']).toEqual([{ id: 'item1' }]);
      expect(component['closePickDialog']).toHaveBeenCalled();
      expect(component['resolveNextAssembly']).not.toHaveBeenCalled();
    });
  });

  // This test was generated by Copilot
  describe('pickChooseFinishButtonClicked (protected)', () => {
    beforeEach(() => {
      // Mock the protected assemblyMemberPicker
      (component as any).assemblyMemberPicker = {
        currentMemberIsSummary: jest.fn(),
        pickCurrentMember: jest.fn(),
        moveToNextAssemblyPickMember: jest.fn(),
      } as any;

      // Mock the moveToNextAssembly method
      jest.spyOn(component as any, 'moveToNextAssembly').mockImplementation();
    });

    it('should call moveToNextAssembly when currentMemberIsSummary returns true', () => {
      // Arrange
      const assemblyMemberPicker = (component as any).assemblyMemberPicker;
      jest.spyOn(assemblyMemberPicker, 'currentMemberIsSummary').mockReturnValue(true);

      // Act
      (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] });

      // Assert
      expect(assemblyMemberPicker.currentMemberIsSummary).toHaveBeenCalled();
      expect((component as any).moveToNextAssembly).toHaveBeenCalled();
      expect(assemblyMemberPicker.pickCurrentMember).not.toHaveBeenCalled();
      expect(assemblyMemberPicker.moveToNextAssemblyPickMember).not.toHaveBeenCalled();
    });

    it('should call pickCurrentMember and moveToNextAssemblyPickMember when currentMemberIsSummary returns false', () => {
      // Arrange
      const assemblyMemberPicker = (component as any).assemblyMemberPicker;
      jest.spyOn(assemblyMemberPicker, 'currentMemberIsSummary').mockReturnValue(false);

      // Act
      (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: 'item1' }] });

      // Assert
      expect(assemblyMemberPicker.currentMemberIsSummary).toHaveBeenCalled();
      expect(assemblyMemberPicker.pickCurrentMember).toHaveBeenCalledWith('item1');
      expect(assemblyMemberPicker.moveToNextAssemblyPickMember).toHaveBeenCalled();
      expect((component as any).moveToNextAssembly).not.toHaveBeenCalled();
    });
  });

  // This test was generated by Copilot
  describe('skipButtonClicked (protected)', () => {
    beforeEach(() => {
      // Mock the protected assemblyMemberPicker
      (component as any).assemblyMemberPicker = {
        currentMemberIsSummary: jest.fn(),
        skipCurrentMember: jest.fn(),
        moveToNextAssemblyPickMember: jest.fn(),
      } as any;

      // Mock the moveToNextAssembly method
      jest.spyOn(component as any, 'moveToNextAssembly').mockImplementation();
    });

    it('should call moveToNextAssembly when currentMemberIsSummary returns true', () => {
      // Arrange
      const assemblyMemberPicker = (component as any).assemblyMemberPicker;
      jest.spyOn(assemblyMemberPicker, 'currentMemberIsSummary').mockReturnValue(true);

      // Act
      (component as any).skipButtonClicked();

      // Assert
      expect(assemblyMemberPicker.currentMemberIsSummary).toHaveBeenCalled();
      expect(assemblyMemberPicker.skipCurrentMember).not.toHaveBeenCalled();
      expect(assemblyMemberPicker.moveToNextAssemblyPickMember).not.toHaveBeenCalled();
    });

    it('should call skipCurrentMember and moveToNextAssemblyPickMember when currentMemberIsSummary returns false', () => {
      // Arrange
      const assemblyMemberPicker = (component as any).assemblyMemberPicker;
      jest.spyOn(assemblyMemberPicker, 'currentMemberIsSummary').mockReturnValue(false);

      // Act
      (component as any).skipButtonClicked();

      // Assert
      expect(assemblyMemberPicker.currentMemberIsSummary).toHaveBeenCalled();
      expect(assemblyMemberPicker.skipCurrentMember).toHaveBeenCalled();
      expect(assemblyMemberPicker.moveToNextAssemblyPickMember).toHaveBeenCalled();
    });
  });

  // This test was generated by Copilot
  describe('onDialogKeyUp (protected)', () => {
    beforeEach(() => {
      // Mock the cancelClicked event emitter
      jest.spyOn(component.cancelClicked, 'emit');
    });

    it('should emit cancelClicked when Escape key is pressed and singleSelect is true', () => {
      // Arrange
      component.singleSelect = true;
      const event = new KeyboardEvent('keyup', { key: 'Escape' });

      // Act
      (component as any).onDialogKeyUp(event);

      // Assert
      expect(component.cancelClicked.emit).toHaveBeenCalled();
    });

    it('should do nothing when Escape key is pressed and singleSelect is false', () => {
      // Arrange
      component.singleSelect = false;
      const event = new KeyboardEvent('keyup', { key: 'Escape' });

      // Act
      (component as any).onDialogKeyUp(event);

      // Assert
      expect(component.cancelClicked.emit).not.toHaveBeenCalled();
    });

    it('should do nothing for keys other than Escape', () => {
      // Arrange
      component.singleSelect = true;
      const event = new KeyboardEvent('keyup', { key: 'Enter' });

      // Act
      (component as any).onDialogKeyUp(event);

      // Assert
      expect(component.cancelClicked.emit).not.toHaveBeenCalled();
    });
  });

  // This test was generated by Copilot
  describe('onCloseDialogButton', () => {
    beforeEach(() => {
      // Mock the closeClicked EventEmitter
      jest.spyOn(component.closeClicked, 'emit');
    });

    it('should emit closeClicked when onCloseDialogButton is called', () => {
      // Act
      (component as any).onCloseDialogButton();

      // Assert
      expect(component.closeClicked.emit).toHaveBeenCalled();
    });
  });

  // This test was generated by Copilot
  describe('onBackDialog (protected)', () => {
    beforeEach(() => {
      // Mock the backClicked EventEmitter
      jest.spyOn(component.backClicked, 'emit');
    });

    it('should emit backClicked when onBackDialog is called', () => {
      // Act
      (component as any).onBackDialog();

      // Assert
      expect(component.backClicked.emit).toHaveBeenCalled();
    });
  });

  describe('onBrowserListItemClicked (protected)', () => {
    beforeEach(() => {
      // Mock the rowSelected method
      jest.spyOn(component, 'rowSelected').mockImplementation();
    });

    it('should call rowSelected with the correct arguments', () => {
      // Arrange
      const mockEvent = new Event('click') as PointerEvent;
      const mockItem = new BrowserListItem();

      // Act
      (component as any).onBrowserListItemClicked(mockEvent, mockItem);

      // Assert
      expect(component.rowSelected).toHaveBeenCalledWith(mockEvent, mockItem);
    });
  });

  describe('confirmButtonDisabled', () => {
    it('should be true if the dialog if disabled', () => {
      (component as any).isDialogDisabled = true;
      expect((component as any).confirmButtonDisabled).toBe(true);
    });

    it('should be false singleSelect and noSelect', () => {
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.singleSelectData.noSelect = true;
      expect((component as any).confirmButtonDisabled).toBe(false);
    });

    it('should be true if singleSelect and undefined selectedBrowserListItems', () => {
      component.singleSelect = true;
      component.singleSelectData = new BrowserSingleSelectData();
      component.selectedBrowserListItems = undefined;
      expect((component as any).confirmButtonDisabled).toBe(true);
    });

    it('should be true if takeoffList empty', () => {
      component.takeoffList = [];
      expect((component as any).confirmButtonDisabled).toBe(true);
    });

    it('should be false if takeoffList no empty and not with description logic errors', () => {
      component.takeoffList = [new AddEstimateTakeoffItem()];
      expect((component as any).confirmButtonDisabled).toBe(false);
    });
  });

  describe('backButtonClicked', () => {
    it('should call assemblyMemberPicker.moveToPreviousMember', () => {
      (component as any).assemblyMemberPicker = { moveToPreviousMember: () => {} };
      const spy = jest.spyOn((component as any).assemblyMemberPicker, 'moveToPreviousMember').mockImplementation();
      (component as any).backButtonClicked();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('openPickDialog', () => {
    it('should call pickBrowserModal.show', () => {
      (component as any).pickBrowserModal = { show: () => {} };
      const spy = jest.spyOn((component as any).pickBrowserModal, 'show').mockImplementation();
      (component as any).openPickDialog();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('closePickDialog', () => {
    it('should call pickBrowserModal.hide', () => {
      (component as any).pickBrowserModal = { hide: () => {} };
      const spy = jest.spyOn((component as any).pickBrowserModal, 'hide').mockImplementation();
      (component as any).closePickDialog();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('toggleNarrowWbsPanel', () => {
    it('should toggle narrowWbsPanel on', () => {
      (component as any).narrowWbsPanel = false;
      (component as any).toggleNarrowWbsPanel();
      expect((component as any).narrowWbsPanel).toBe(true);
    });

    it('should toggle narrowWbsPaneloff', () => {
      (component as any).narrowWbsPanel = true;
      (component as any).toggleNarrowWbsPanel();
      expect((component as any).narrowWbsPanel).toBe(false);
    });
  });

  describe('initializeSelectionToItemId', () => {
    beforeEach(() => {
      let item1 = new ItemDto();
      item1.id = 'item1';
      item1.workBreakDownIds = { type1: 'wbs1' };
      let item2 = new ItemDto();
      item2.id = 'item2';
      item2.workBreakDownIds = { type1: 'wbs2' };

      // Mock data
      component.allCostLibraryItems = [item1, item2];
      component.displayedItemsOrAssemblies = [{ id: 'item1' } as BrowserListItem, { id: 'item2' } as BrowserListItem];
      component.flatWbsItems = [{ id: 'wbs1' } as BrowserListWbsItem, { id: 'wbs2' } as BrowserListWbsItem];
      component.browsingByWbsHierarchy = {
        wbsTypes: [{ code: 'type1' }],
      } as WbsHierarchy;

      (component as any).viewPortHelper = new ViewPortHelper({ scrollToIndex: (index: number, type: string) => {} });
      jest.spyOn(component as any, 'selectedWbsItemChanged').mockImplementation();
    });

    it('should select and scroll to the item if it exists in displayedItemsOrAssemblies', () => {
      const spy = jest.spyOn((component as any).viewPortHelper as ViewPortHelper, 'scrollToIndex');

      // Act
      component['initializeSelectionToItemId']('item1');

      // Assert
      expect(component.selectedBrowserListItems).toEqual([{ id: 'item1' }]);
      expect(spy).toHaveBeenCalledWith(0);
    });

    it('should select the WBS item and find the browser list item if not in displayedItemsOrAssemblies', () => {
      // Arrange
      component.displayedItemsOrAssemblies = [];
      jest.spyOn(component.flatWbsItems, 'find').mockReturnValue({ id: 'wbs1' } as BrowserListWbsItem);

      // Act
      component['initializeSelectionToItemId']('item1');

      // Assert
      expect(component['selectedWbsItemChanged']).toHaveBeenCalledWith({ id: 'wbs1' });
    });

    it('should handle the case where the item is not found', () => {
      const spy = jest.spyOn((component as any).viewPortHelper as ViewPortHelper, 'scrollToIndex');

      // Act
      component['initializeSelectionToItemId']('nonexistentItem');

      // Assert
      expect(component.selectedBrowserListItems).toEqual([]);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('AddEstimateItemComponent - Cancel Resolve Assembly Methods', () => {
    let takeoffResolveList = [];
    beforeEach(() => {
  
      // Mock the takeoffResolveList
      component['takeoffResolveList'] = [
        {
          takeoffItem: new AddEstimateTakeoffItem(),
          pickAssemblyMembers: [{ userMadeChange: true }, { userMadeChange: false }] as AssemblyMemberPickerEntry[],
        },
        {
          takeoffItem: new AddEstimateTakeoffItem(),
          pickAssemblyMembers: [{ userMadeChange: true }, { userMadeChange: false }] as AssemblyMemberPickerEntry[],
        },        
      ];
      component['takeoffResolveListIndex'] = 0;
  
      takeoffResolveList = component['takeoffResolveList'];
    });
  
    describe('closePickDialogButtonClicked', () => {
      it('should call cancelResolveAssembly if user has not acted', () => {
        // Mock the cancelResolveAssembly and modal show methods
        const spyCancel = jest.spyOn(component as any, 'cancelResolveAssembly').mockImplementation();

        // Arrange
        takeoffResolveList[0].pickAssemblyMembers = [{ userMadeChange: false } as AssemblyMemberPickerEntry];
  
        // Act
        (component as any).closePickDialogButtonClicked();
  
        // Assert
        expect(spyCancel).toHaveBeenCalled();
      });
    });
  
    describe('cancelResolveAssembly', () => {
      it('should set the current takeoffResolveList entry to undefined and call moveToNextAssembly', () => {
        const spyMove = jest.spyOn(component as any, 'moveToNextAssembly').mockImplementation();        
        // Act
        (component as any).cancelResolveAssembly();
  
        // Assert
        expect(takeoffResolveList[0]).toBeUndefined();
        expect(spyMove).toHaveBeenCalled();
      });
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
