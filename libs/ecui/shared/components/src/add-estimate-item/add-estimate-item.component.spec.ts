import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';
import * as $ from 'jquery';

import { AddEstimateBrowseType, AddEstimateItemComponent } from './add-estimate-item.component';

import { RouterTestingModule } from '@angular/router/testing';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';

import {
  TwinePersistConfigService,
  FeatureFacade
} from '@hcworkspace/ecui/twine-persist';
import {
  CostLibrariesFacade,
  SystemwbsesFacade,
  LibraryDataDto,
  AssembliesFacade
} from '@hcworkspace/ecui/cost-library/data-access';
import {
  CostLibraryDto,
  CostCenterDto,
  CostDto,
  AssemblyMember
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostLibraryService,
  ItemDto,
  AssemblyDto} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ApplicationSettingsFacade, UserData} from '@hcworkspace/ecui/application-settings';
import { WbsAttribute } from './attributes/models/wbs-attribute';
import { AttributeComponent } from './attributes/attribute/attribute.component';
import {
  WbsDto,
  WbsTypeDto,
  WbsTypeClients,
  WbsTypeService,
  WbsService,
  WbsHierarchy,
  Wbs
} from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { AddEstimateTakeoffItem, AddEstimateWbsItem } from '@hcworkspace/ecui/estimates/data-access';
import { EstimateService } from '@hcworkspace/ecui/estimates/data-access';
import { UiCommonModule } from '../../../../ui-common/src/lib/ui-common.module';
import { TextInputLogic } from '../../../../ui-common/src/lib/components/textinput/logic/text-input-logic';
import { HierarchicalItem } from '../../../../ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { KeyboardEventKey } from '../../../../ui-common/src/lib/components/common/keyboard';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/feature';
import { CostTypeDto, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { UserAppDataViewModel } from "../models/user-app-data-model";
import { ChangeType } from "@hcworkspace/ecui/utils-common";

describe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  const costLibraryServiceStub = <any>{
    getLibraryForSpreadsheet(id: string) {
      return of({ items: undefined });
    },
    getCostLibraryItems(id: string) {
      return of([]);
    }
  };

  beforeEach(waitForAsync(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get deletedWbsType$() {
        return of([]);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getSelectedWbsTypes$() {
        return of([]);
      },
      clearSelectedWbsTypes() {},
      clearDeletedWbsType() {},
      loadAllSystemWbses() {},
      selectWbsTypes() {},
      deleteWbsType() {},
      updateWbsType() {},
      clearWbsItemsState() {}
    };

    const costLibrariesFacadeStub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      get loadError$() {
        return of("error");
      },
      updateCostLibrary: () => {},
      deleteCostLibrary: () => {},
      loadAll() {},
      costLibrariesWithCostCenters: () => {},
      clearCostLibraryError: () => {}
    };

    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({
          value: {
            estimateTakeoffItemsPickWindow: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsTypeId: "1" }
          }
        });
      },
      saveUserAppSettings: () => {}
    };

    const costTypeServiceStub = <any>{
        get() {
          return of([]);
        },
        getAllCostTypes() {
          return of([]);
        }
      };
  
    const wbsTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      getWbsTypes() {
        return of([]);
      }
    };

    const wbsServiceStub = <any>{
      get() {
        return of([]);
      },
      getWbses() {
        return of([]);
      },
      getAllWbsEstimateIntersects: (estimateId: string) => of([]),
      getWbsEstimateIntersects: (estimateId: string, wbsTypeId: string) => of({}),
      addWbsEstimateIntersects: (items: object[]) => of([]),
      updateWbsEstimateIntersect: (items: object[]) => of([]),
      deleteWbsEstimateIntersect: (items: object[]) => of(true),      
      deleteIntersectsByEstimate: (estimateId: string) => of(true),
      restoreIntersectsByEstimate: (estimateId: string) => of([])      
    };

    const formulaServiceStub = <any>{
      get() {
        return of([]);
      },
      getFormulas() {
        return of([]);
      }
    };

   const formulaRepositoryStub = <any>{
      get() {
        return of([]);
      },
      getFormulas() {
        return of([]);
      }
    };

    const featureFacadeStub = <any>{
      get featureFlagData$() {
        return of({});
      }
    };

    const estimateServiceStub = <any>{
      get() {
        return of([]);
      }
    };

    const assembliesFacadeStub = <any>{
      get allAssemblies$() {
        return of([]);
      },
      get error$() {
        return of("error");
      },
      loadAllAssemblies: (value: any) => {},
      clearAssemblyError() {}
    };

    const router: Router = <any>{
      navigate() {}
    };  

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule
      ],
      declarations: [
        AddEstimateItemComponent,
        EstimateClItemRowComponent,
        TakeoffItemsComponent,
        AttributeComponent,
        EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        { provide: CosttypeService, useFactory: () => costTypeServiceStub },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    localStorage.setItem('selectedFeature',"estimates");
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Should check the initial state of components in page', async () => {
    await fixture.whenRenderingDone();

    expect(fixture.debugElement.query(By.css('#addEstimateDialog')).nativeElement).not.toBeNull();
    expect(fixture.debugElement.query(By.css('#titleRow')).nativeElement).not.toBeNull();
    expect(fixture.debugElement.query(By.css('#dropdownRow')).nativeElement).not.toBeNull();
    expect(fixture.debugElement.query(By.css('#searchBarRow')).nativeElement).not.toBeNull();
    expect(fixture.debugElement.query(By.css('#wbsCLRow')).nativeElement).not.toBeNull();
    expect(fixture.debugElement.query(By.css('#estTakeoffAttributeSection')).nativeElement).not.toBeNull();
    expect(fixture.debugElement.query(By.css('#noItemsSelected')).nativeElement).toBeTruthy();
    expect(fixture.debugElement.query(By.css('#itemsSelectGuide')).nativeElement).toBeTruthy();
    expect((fixture.debugElement.query(By.css('#estimate-add-item-add-buttonButton')).nativeElement as HTMLButtonElement).disabled).toBeTruthy();
    expect((fixture.debugElement.query(By.css('#estimate-add-item-search-barButton')).nativeElement as HTMLButtonElement).disabled).toBeTruthy();
    expect((fixture.debugElement.query(By.css('#estimate-add-item-search-barButton')).nativeElement as HTMLButtonElement).title).toEqual("en.search");
    expect((fixture.debugElement.query(By.css('#estimate-add-item-add-buttonButton')).nativeElement as HTMLButtonElement).title).toEqual("en.add");
  });

  it('should check keypress', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const index: number = undefined;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowUp,
      ctrlKey: true,
      shiftKey: true,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem(), new AddEstimateTakeoffItem()];
    component.previouslySelected = component.selectedCostLibraryItemsOrAssemblies[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), 2);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem(), new AddEstimateTakeoffItem()];
    component.previouslySelected = component.selectedCostLibraryItemsOrAssemblies[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), 2);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem(), new AddEstimateTakeoffItem()];
    component.previouslySelected = component.selectedCostLibraryItemsOrAssemblies[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), 2);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowDown,
      ctrlKey: true,
      shiftKey: true,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem(), new AddEstimateTakeoffItem()];
    component.previouslySelected = component.selectedCostLibraryItemsOrAssemblies[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), 0);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowDown, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem(), new AddEstimateTakeoffItem()];
    component.previouslySelected = component.selectedCostLibraryItemsOrAssemblies[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), 0);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check onkeypress1', () => {
    let event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');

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

  it('should check onKeypress2', () => {
    component.onKeyAddAttributes({ key: KeyboardEventKey.Space } as KeyboardEvent);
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

  it('should check additemtotakeoff', () => {
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';

    component.takeoffList = [];
    const item = new AddEstimateTakeoffItem();
    item.code = 'Item 1';
    component.divTakeoffList = undefined;
    component.addItemToTakeoff([item]);
    expect(component.takeoffList.length).toBe(1);
    //expect(component.takeoffList[0].code).toBe('Wbs 1:Item 1');
    fixture.detectChanges();

    const item1 = new AddEstimateTakeoffItem();
    item1.code = 'Item 2';
    item1.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.divTakeoffList = { nativeElement: undefined } as ElementRef;
    component.addItemToTakeoff([item1]);
    expect(component.takeoffList.length).toBe(2);
  //  expect(component.takeoffList[1].code).toBe('Wbs 1:Item 2');
    fixture.detectChanges();

    const item2 = new AddEstimateTakeoffItem();
    item2.code = 'Item 3';
    item2.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.divTakeoffList = { nativeElement: undefined } as ElementRef;
    component.addItemToTakeoff([item2]);
    fixture.detectChanges();

    const item3 = new AddEstimateTakeoffItem();
    item3.code = 'Item 4';
    item3.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
    component.takeoffList[0].isRowSelected = true;
    component.addItemToTakeoff([item3]);
    component.getRemovedTakeoffItem(component.takeoffList[0]);
    expect(component.takeoffList.length).toBe(3);
    fixture.detectChanges();

    component.getRemovedTakeoffItem(undefined);
    expect(component.takeoffList.length).toBe(3);
    fixture.detectChanges();

    component.takeoffList[1].isRowSelected = false;
    component.getRemovedTakeoffItem(component.takeoffList[1]);
    expect(component.takeoffList.length).toBe(2);
    fixture.detectChanges();

    // Include this to increase test coverage
    //item3.isAssembly = false;
    // let estimateItem = item3.toEstimateItem('test');
    // expect(estimateItem).toBeDefined();
    // expect(estimateItem.id).toBeDefined();
    // expect(estimateItem.estimateId).toBe('test');
    // expect(estimateItem.costLibraryItemId).toBe(item3.id);
  });

  it('should check estimateCostLibraryChanged and estimateWbsChanged', () => {
    component.allTopWbsTypes = [];
    component.allWbsTypes = [];
    component.costLibraries = [];
 
    //const systemWbsesFacadeStub = TestBed.inject(SystemwbsesFacade);
    //const selectWbsTypes = spyOn(systemWbsesFacadeStub, 'selectWbsTypes');
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);
    
    const wbsType = new WbsTypeDto();
    wbsType.id = '1';
    wbsType.rootWorkBreakDownTypeId = '2';
    wbsType.isOnline = true;
    component.allTopWbsTypes.push(wbsType);
    component.wbsHierarchyDtos = [];
    component.estimateCostLibraryChanged('1@2');
    // expect(component.addEstimateItemUserAppData.selectedWbsTypeId).toBe('1');
    // expect(selectWbsTypes).toHaveBeenCalledWith('2');

    //estimateWbsChanged
    component.organizeByWbsChanged(undefined);
    expect(component.selectedWbsTypeId).toBe(undefined);
    component.clear();
    component.initialize();
    // spyOn(document, 'getElementById').and.callFake(arg =>{
    //   if(arg === 'addEstimateItemCostLibrariesButton'){
    //     return undefined;
    //   }
    // });
    // component.initialize();
    component.selectedWbsTypeId = '1';
    component.organizeByWbsChanged('1', true);
    expect(component.selectedWbsTypeId).toBe('1');
    fixture.detectChanges();

    component.selectedWbsTypeId = '1';
    component.organizeByWbsChanged('1', false);
    expect(component.selectedWbsTypeId).toBe('1');
  });

  it('should check else part of estimateCostLibraryChanged', () => {
    component.costLibraries = [];
 
    //const systemWbsesFacadeStub = TestBed.inject(SystemwbsesFacade);
    //const selectWbsTypes = spyOn(systemWbsesFacadeStub, 'selectWbsTypes');
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);

    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("1");

    component.wbsHierarchies = [wbsHierarchy];
    component.selectedCostLibraryIdWithCostCenter = "1@2";

    component.selectedCostLibraryChanged();
    expect(component.selectedWbsTypeId).toBeDefined();
    expect(component.loading).toBeFalsy();
  });

  it('should check ngOnInit - AllCostLibraries and AllSystemWbses', () => {
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    //const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);

    const costCenters: CostCenterDto[] = [];
    const costCenter = new CostCenterDto();
    costCenter.id = '1';
    costCenter.libraryId = '1@3';
    costCenter.name = 'west';
    costCenters.push(costCenter);
    const costLibraries = [
      {
        id: '1@3',
        isOnline: true,
        name: 'CL 2',
        isDefault: true,
        workBreakdownTypeIds: ['1', '2'],
        costCenters
      } as CostLibraryDto,
      {
        id: '1@3',
        isOnline: true,
        name: 'CL 21',
        isDefault: true,
        workBreakdownTypeIds: ['1', '2'],
        costCenters
      } as CostLibraryDto,
      { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto
    ];
    // const wbses = [];
    // let wbs = new WbsTypeDto();
    // wbs.id = '1';
    // wbs.isOnline = true;
    // wbses.push(wbs);

    wbs = new WbsTypeDto();
    wbs.id = '2';
    wbs.isOnline = true;
    wbses.push(wbs);

    wbs = new WbsTypeDto();
    wbs.id = '3';
    wbs.name = 'wbs 3';
    wbs.wbsTypeClient = WbsTypeClients.estimate;
    wbses.push(wbs);

    spyOnProperty(costLibraryFacade, 'allCostlibraries$', 'get').and.returnValue(of(costLibraries));
    //spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));

    component.selectedCostLibraryId = costLibraries[0].id;
    component.ngOnInit();
    expect(component.costLibraries.length).toBe(3);
    expect(component.allTopWbsTypes.length).toBeGreaterThan(0);

    component.estimateId= '1';
    let wbsType = new WbsTypeDto();
    wbsType.parentWorkBreakDownTypeId = null;
    wbsType.wbsTypeClient = WbsTypeClients.estimate;
    wbsType.clientId = component.estimateId;

    const costType = new CostTypeDto();
    costType.iconName = "test";

    const wbsTypeService = TestBed.inject(WbsTypeService);
    const costTypeService = TestBed.inject(CosttypeService)
    spyOn(wbsTypeService, 'getWbsTypes').and.returnValue(of([wbsType]));
    spyOn(costTypeService, 'getAllCostTypes').and.returnValue(of([costType]));
    component.singleSelectFromItemsOnly = true;
    component.libraryId = costLibraries[1].id;
    component.ngOnInit();
    expect(component.costLibraries.length).toBe(2);
    //expect(component.allTopWbsTypes.length).toBe(2);
    component.wbsHierarchies = [];
    component.selectedCostLibraryIdWithCostCenter = costLibraries[1].id;
    component.selectedCostLibraryChanged();
    component.estimateCostLibraryChanged(costLibraries[2].id);
    fixture.detectChanges();

    component.costLibraries = costLibraries;
    component.selectedCostLibraryId = '3';
    //component.allTopWbsTypes = [];
    // const wbsType = new WbsTypeDto();
    // wbsType.id = '3';
    // wbsType.rootWorkBreakDownTypeId = '2';
    //component.allTopWbsTypes.push(wbsType);

    component.selectedCostLibraryChanged();
    component.costLibraries = costLibraries;
    component.addEstimateItemUserAppData.selectedCostLibraryId = '3';
    component.allTopWbsTypes = [];
    wbsType = new WbsTypeDto();
    wbsType.id = '3';
    wbsType.rootWorkBreakDownTypeId = '2';
    component.allTopWbsTypes.push(wbsType);
    component.estimateCostLibraryChanged('1@6');
    expect(costLibraries[1].workBreakdownTypeIds[0]).not.toEqual(component.allTopWbsTypes[0].id);
    expect(component.loading).toBeFalsy();
    expect(component.costTypeIconsInUse.length).toBe(0);
  });

  it('should initializeFromDtos', () => {
    const wbsHierarchy  = WbsHierarchy.createSimpleHierarchy("1", 2);

    let wbsParent: Wbs;
    wbsHierarchy.wbsTypes.forEach(wt => {
      const wbs = new Wbs();
      wbs.id = "wbs " + wt.id;
      wbs.workBreakDownTypeId = wt.id;
      wbs.wbsType = wt;
      if (wbsParent) {
        wbs.parent = wbsParent;
        wbs.parentWorkBreakDownId = wbsParent.id;
      }

      wt.wbses = [wbs];
      wbsParent = wbs;
    });

       
    component.selectedWbsTypeId = wbsHierarchy.id;
    
    component.wbsHierarchies = [wbsHierarchy];

    const costLibraries = [];
 
    const costLibrary = { 
      id: '1', 
      isOnline: true,
      name: 'CL 2',
      workBreakdownTypeIds: [wbsHierarchy.id] } as CostLibraryDto;

    costLibraries.push(costLibrary);

    component.selectedCostLibraryId = '1';

    // actually, we need to work with DTOs
    let wbsTypeDtos = wbsHierarchy.createWbsTypeDtos();
    let wbsDtos = wbsHierarchy.wbsTypes.map(wt => wt.wbses[0].toDto());

    component.initializeFromDtos(costLibraries, wbsTypeDtos, wbsDtos, [], undefined);
    expect(component.flatWbses.length).toBe(0);

    wbsHierarchy.wbsTypes = [wbsHierarchy.wbsTypes[0]];
    wbsTypeDtos = wbsHierarchy.createWbsTypeDtos();
    wbsDtos = wbsHierarchy.wbsTypes.map(wt => wt.wbses[0].toDto());

    component.initializeFromDtos(costLibraries, wbsTypeDtos, wbsDtos, [], undefined);
    expect(component.flatWbses.length).toBe(1);
    
    component.ngOnInit();
    expect(component.costTypeIconsInUse.length).toBe(0);

    component.selectedBrowseItem ="Assembly";
    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.workBreakDownIds = {['wbs']: ''};
    assemblyDto.members = [new AssemblyMember()];
    component.allAssemblies = [assemblyDto, new AssemblyDto()];

    component.addEstimateItemUserAppData.selectedCostLibraryId = '1';
    component.organizeByWbsSetSelectedWbsTypes(wbses1);
  });

  // TODO: Put back expect
  xit('should check ngOnInit - AddEstimateItem.wbsItem', () => {
    const wbsItem = new AddEstimateWbsItem();
    wbsItem.id = '1';
    wbsItem.parentWorkBreakDownId = '12';
    component.costLibraryItems = [
      new AddEstimateTakeoffItem(),
      new AddEstimateTakeoffItem(),
      new AddEstimateTakeoffItem()
    ];
    component.costLibraryItems[0].id = '1';
    component.costLibraryItems[0].workBreakDownIds = { '1': '1' };
    component.costLibraryItems[1].id = '2';
    component.costLibraryItems[1].workBreakDownIds = { '2': '2' };
    component.costLibraryItems[2].id = '3';
    component.costLibraryItems[2].workBreakDownIds = { '1': '1', '2': '2' };

    component.selectedParentEstimateWbsItems = [new AddEstimateWbsItem()];
    component.selectedParentEstimateWbsItems[0].isSelected = false;
    AddEstimateWbsItem.wbsItemClicked$.next(wbsItem);
    fixture.detectChanges();
   // expect(component.selectedCostLibraryItemsOrAssemblies.length).toBe(2);
  //  expect(component.selectedCostLibraryItemsOrAssemblies[0].id).toBe('1');
  //  expect(component.selectedCostLibraryItemsOrAssemblies[1].id).toBe('3');
    const wbsItem1 = new AddEstimateWbsItem();
    wbsItem1.id = '2';
    AddEstimateWbsItem.wbsItemClicked$.next(wbsItem1);
    fixture.detectChanges();
    // expect(component.selectedCostLibraryItemsOrAssemblies.length).toBe(2);
    // expect(component.selectedCostLibraryItemsOrAssemblies[0].id).toBe('2');
    // expect(component.selectedCostLibraryItemsOrAssemblies[1].id).toBe('3');
    expect(component.costTypeIconsInUse.length).toBe(0);
  });
  it('should Add Item to takeoff on cost library Double click', () => {
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';

    component.takeoffList = [];
    const item = new AddEstimateTakeoffItem();
    item.code = 'Item 1';
    component.divTakeoffList = undefined;
    component.addItemToTakeoffOnDoubleClick(item);
    expect(component.takeoffList.length).toBe(1);
   // expect(component.takeoffList[0].code).toBe('Wbs 1:Item 1');
  });
  it('should Add Item to Takeoff list on drag and dropping an item from cost library pane', () => {
    const item = new AddEstimateTakeoffItem();
    item.code = 'Item 1';
    component.onDrag({ dataTransfer: {} } as DragEvent, item);
    component.drop({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => {}
    } as DragEvent);
    component.allowDrop({ dataTransfer: {}, preventDefault: () => {} } as DragEvent);
    expect(component.takeoffList.length).toBe(1);

    component.selectedIndexes = [item];
    component.onDrag({ dataTransfer: {} } as DragEvent, item);

    component.selectedIndexes = undefined;
    component.drop({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => {}
    } as DragEvent);
    expect(component.takeoffList.length).toBe(1);
  //  expect(component.takeoffList[0].code).toBe(':Item 1');
  });
  it('should allow multiple selection and Add Item to Takeoff list on drag and dropping the list from cost library pane', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const index: number = undefined;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.takeoffList = [];
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    //component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.takeoffList.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    //component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.takeoffList.length).toBe(2);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.takeoffList.length).toBe(3);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressPreventDefault(event);
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    expect(component.takeoffList.length).toBe(4);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowDown, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    expect(component.takeoffList.length).toBe(5);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowDown, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeoffItem(), index);
    component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.addItemToTakeoff).toBeTruthy();
    expect(component.takeoffList.length).toBe(6);
    fixture.detectChanges();

    const item = new AddEstimateTakeoffItem();
    item.code = 'Item 1';
    event = { ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onRowSelection(event, item);
    component.onDrag({ dataTransfer: {} } as DragEvent, item);
    component.drop({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => {}
    } as DragEvent);
    component.allowDrop({ dataTransfer: {}, preventDefault: () => {} } as DragEvent);
    expect(component.takeoffList.length).toBe(7);
 //   expect(component.takeoffList[6].code).toBe('Wbs 1:Item 1');

    const item2 = new AddEstimateTakeoffItem();
    item2.code = 'Item 2';
    event = { shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onRowSelection(event, item2);
    component.onDrag({ dataTransfer: {} } as DragEvent, item2);
    component.drop({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => {}
    } as DragEvent);
    component.allowDrop({ dataTransfer: {}, preventDefault: () => {} } as DragEvent);
    expect(component.takeoffList.length).toBe(8);
   // expect(component.takeoffList[7].code).toBe('Wbs 1:Item 2');

    const item3 = new AddEstimateTakeoffItem();
    item3.code = 'Item 1';
    event = { ctrlKey: true, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem(), new AddEstimateTakeoffItem()];
    component.previouslySelected = component.selectedCostLibraryItemsOrAssemblies[0];
    component.onRowSelection(event.shiftKey, item3);
    expect(component.takeoffList.length).toBe(8);

    component.singleSelectFromItemsOnly = true;
    component.onRowSelection(item3, event.shiftKey);
    expect(component.addItemToTakeoff.length).toBe(1);
  });

  it('clearSelection', () => {
    component.singleSelectFromItemsOnly = true;
    component.clearSelection();
    expect(component.takeoffList).toBe(undefined);
    expect(component.selectedIndexes).toBe(undefined);

    component.singleSelectFromItemsOnly = false;
    component.selectedIndexes = [new AddEstimateTakeoffItem()];
    component.clearSelection();
    expect(component.selectedIndexes).toEqual([]);
  });

  it('onAddTakeoffItems', () => {
    setupAttributes();
    component.attributes[0].included = true;
    const costDto = new CostDto();
    costDto.code = '007';
    costDto.costTypeId = '1';
    costDto.costCenterId = '1';
    costDto.jobCostCategoryId = '1';

    const takeoffItem = new AddEstimateTakeoffItem();
    takeoffItem.costCenterId = '1'
    takeoffItem.costs = { costDto };
    takeoffItem['wbses'] = { ['Master_Format']: '1_10' };
    component.takeoffList = [takeoffItem];
    const spy2 = spyOn(component.okClicked, 'emit');

    component.onAddTakeoffItems();
    expect(spy2).toHaveBeenCalled();
    expect(component.attributeWbsTypeIds.length).toBe(1);

    component.takeoffList = [new AddEstimateTakeoffItem()];
    component.onAddTakeoffItems();
    expect(component.previouslySelectedTakeoffItems).toBe(undefined);
  });

  xit('get all cost library items', () => {
    //const library = new LibraryDataDto();
    const item = new ItemDto();
    item.code = '123';
    item.id = '123';
    item.description = 'test';
    // library.id = '123';
    // library.items = [];
    // library.items.push(item);
    let items = [item];

    spyOn(costLibraryServiceStub, 'getCostLibraryItems').and.returnValue(of(items));
    component.addEstimateItemUserAppData.selectedWbsTypeId = '1';
    expect(items.length).toBeGreaterThan(0);
    expect(component.costTypeIconsInUse.length).toBe(0);
  });

  it('wbsHierarchyWasChanged', () => {
    const hier = new WbsHierarchy();
    hier.id = "1";
    component.attributes = [new WbsAttribute()];
    component.wbsHierarchyWasChanged("1", ChangeType.Add);
    component.wbsHierarchyWasChanged("1", ChangeType.Update);
    component.wbsHierarchyWasChanged("1", ChangeType.Delete);
    expect(component.attributes.length).toEqual(0);
  });  
  
  it('loadAppDataSettingsFromDto', () => {
    const userAppDataDto = new UserData();
    component.selectedCostLibraryId = "";
    component.loadAppDataSettingsFromDto(userAppDataDto);
    expect(component.selectedCostLibraryId).toBeFalsy();

    userAppDataDto.value = new UserAppDataViewModel();
    component.loadAppDataSettingsFromDto(userAppDataDto);
    expect(component.selectedCostLibraryId).toBeFalsy();

    userAppDataDto.value.estimateTakeoffItemsPickWindow = {};
    component.loadAppDataSettingsFromDto(userAppDataDto);        
    expect(component.selectedCostLibraryId).toBeFalsy();

    userAppDataDto.value.estimateTakeoffItemsPickWindow = {selectedCostLibraryId: "2"};
    component.loadAppDataSettingsFromDto(userAppDataDto);
    expect(component.selectedCostLibraryId).toBe("2");        

  });  

  it('costLibraryListSelectionChanged', () => {
    // no cost cneter
    component.selectedCostLibraryId = "1";    
    component.costLibraryListSelectionChanged("2");
    expect(component.selectedCostLibraryId).toBe("2");

    // with cost cneter
    component.selectedCostLibraryId = "2";    
    component.costLibraryListSelectionChanged("2@3");
    expect(component.selectedCostLibraryId).toBe("2");
    expect(component.selectedCostCenterId).toBe("3");

    // no change (else)
    component.costLibraryListSelectionChanged("2@3");
    expect(component.selectedCostCenterId).toBe("3");
  });  

  it('loadCostLibraryItemsFromServiceFailed ', () => {
    const error = {};
    component.loading = true;
    component.loadCostLibraryItemsFromServiceFailed(undefined);    
    expect(component.loading).toBe(false);
  });  

  it('loadCostLibraryItems', () => {
    let items: ItemDto[] = [];
    let item = new ItemDto();
    item.description = "hello";
    item.costs = {};
    item.costs["Labor"] = new CostDto();
    item.costs["Labor"].costTypeId = "1";
    item.costs["Material"] = new CostDto();
    items.push(item);
    item = new ItemDto();
    item.costs = {};
    item.costs["Labor"] = new CostDto();
    item.isDeleted = true; 
    items.push(item);

    component.loadCostLibraryItems(items);    
    expect(component.allCostLibraryItems.length).toBe(1);
    expect(component.allCostLibraryItemsWithDeleted.length).toBe(2);
  });  

  function setupAttributes() {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);

    //list of choices of parent wbs types for user to select from to use for attributing items being added to the estimate
    component.attributes.push(new WbsAttribute(wbsHierarchy));
  }

  it('should select attributes', () => {
    setupAttributes();

    //click on the first choice
    component.handleClickAttribute(0);

    expect(component.attributes[0].included).toBeTruthy();
  });

  it('should deleteAttribute', () => {
    setupAttributes();
    component.attributeWbsTypeIds = ["Test 1"];
    component.deleteAttribute("wrongid");
    expect(component.attributeWbsTypeIds.includes("Test 1")).toBeTruthy();
    component.deleteAttribute("Test 1");
    expect(component.attributeWbsTypeIds.includes("Test 1")).toBeFalsy();
  });

  it('should show selected attributes', () => {
    setupAttributes();
    component.attributeWbsTypeIds = ["Test 1"];

    component.updateSelectedAttributes();
    expect(component.attributes.filter(at => at.included).length).toBe(1);
    expect(component.attributes[0].included).toBeTruthy();
  });

  it('else part with updateSelectedAttributes', () => {
    component.attributes = undefined;
    component.updateSelectedAttributes();
    expect(component.attributes).toBe(undefined);
  });

  it('should duplicate takeoff item', () => {
    expect(component.duplicateItemModal).toBeDefined();
    expect(component.numberConfig.minimumValue).toBe(1);
    // TODO: Fix it
    //expect($('#duplicateItem').hasClass('show')).toBeFalsy();

    const item = new AddEstimateTakeoffItem();
    component.takeoffList = [item];
    expect(component.takeoffList.length).toBe(1);

    component.getDuplicatedTakeoffItem(item);
    // TODO: Fix test failure on build server
    //expect($('#duplicateItem').hasClass('show')).toBeTruthy();

    component.duplicateItemModal.onOk();
    expect(component.takeoffList.length).toBe(2);
    expect($('#duplicateItem').hasClass('show')).toBeFalsy();
  });

  it('should not duplicate item if item is undefined', () => {
    component.getDuplicatedTakeoffItem(undefined);
    component.duplicateItemModal.onOk();

    expect(component.takeoffList.length).toBe(0);
  });

  it('should check onSearch', () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
    const lowestWbsType = wbsHierarchy.wbsTypes.last();
    const wbs = new Wbs();
    wbs.id = "1";
    wbs.name = "code_test";
    wbs.code = "code test";
    
    lowestWbsType.wbses = [wbs];

    component.wbsHierarchies = [wbsHierarchy];
    // const wbses = [];
    // const wbs = new WbsTypeDto();
    // wbs.id = '1';
    // wbs.code = 'code_test';
    // wbs.name = 'code name';
    // wbs.parentWorkBreakDownTypeId = '1';
    // wbs.order = 1;
    // wbs.wbses = [new WbsDto()];
    // wbs.wbses[0].id = '1';
    // wbses.push(wbs);

    const ct = new AddEstimateTakeoffItem();
    ct.itemDto = new ItemDto();
    ct.id = '1';
    ct.code = 'code test';
    ct.description = 'code desc';
    ct.workBreakDownIds = { [lowestWbsType.code]: '1' };

    const ct1 = new AddEstimateTakeoffItem();
    ct1.itemDto = new ItemDto();
    ct1.id = '1';
    ct1.code = 'code test';
    ct1.workBreakDownIds = { [lowestWbsType.code]: '1' };

    // const wbsType = new WbsTypeDto();
    // wbsType.id = '1';
    // wbsType.rootWorkBreakDownTypeId = '2';
    // wbsType.isOnline = true;
    // wbsType.name = 'code';
    // //component.allTopWbsTypes.push(wbsType);

    component.selectedWbsTypeId = '1';

    component.flatWbses = lowestWbsType.wbses.map(w => new AddEstimateWbsItem(w.toDto()));
    component.costLibraryItems = [ct, ct1];
    component.searchBox.searchTextLogic = new TextInputLogic();
    component.searchBox.searchTextLogic.value = 'code';
    // const wbsType1: WbsTypeDto = {
    //   code: wbs.code,
    //   clientId: '1',
    //   created: new Date(),
    //   createdBy: '',
    //   id: '1',
    //   isDefault: false,
    //   isJobCostCategory: false,
    //   isOnline: true,
    //   lastModified: new Date(),
    //   lastModifiedBy: '',
    //   name: 'new',
    //   order: 1,
    //   parentWorkBreakDownTypeId: '',
    //   rootWorkBreakDownTypeId: '',
    //   wbsHierarchyId: '',
    //   wbsTypeClient: WbsTypeClients.system,
    //   wbses: []
    // };
    component.wbsTypeLevels = wbsHierarchy.wbsTypes;
    //component.wbsTypeLevels.push(wbsType1);

    component.onKeyUpSearch({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.onSearch();
    expect(component.searchSource.length).toBe(2);

    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    component.onKeyUpSearch({ key: KeyboardEventKey.Backspace } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    const wbsItem = new AddEstimateWbsItem();
    wbsItem.id = '1';
    wbsItem.workBreakDownTypeId = '2';
    wbsItem.parentWorkBreakDownId = undefined;
    AddEstimateWbsItem.wbsItemClicked$.next(wbsItem);
    expect(wbsItem.parentWorkBreakDownId).toBeUndefined();

    const wbsItem1 = new AddEstimateWbsItem();
    wbsItem1.id = '2';
    wbsItem1.workBreakDownTypeId = '3';
    wbsItem1.parentWorkBreakDownId = '1';

    component.selectedParentEstimateWbsItems = [new AddEstimateWbsItem()];
    component.selectedParentEstimateWbsItems[0].isSelected = false;

    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';

    AddEstimateWbsItem.wbsItemClicked$.next(wbsItem1);
    expect(component.selectedEstimateWbsItem).toBeDefined();

    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.description = "test";
    assemblyDto.workBreakDownIds = {['wbs']: 'wbs'};
    assemblyDto.members = [new AssemblyMember()];

    //field selection in search result
    let item = new HierarchicalItem('code-test');
    item.key = '1@1';
    component.singleSelectFromItemsOnly = true;
    component.onFieldSelection(item);
    expect(component.flatWbses[0].isSelected).toBeTruthy();

    item = new HierarchicalItem('code-test');
    item.key = '1@2';
    component.onFieldSelection(item);
    expect(item.key).toBe('1@2');

    component.flatWbses = [];
    item = new HierarchicalItem('code-test');
    item.key = '1@1';
    component.onFieldSelection(item);
    component.searchTextClear();
    component.onSearch();

    component.searchBox.searchTextLogic.value = 'test';
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    component.selectedBrowseItem = "Assembly"; 
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.searchBox.searchTextLogic.value = 'test';
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    component.costLibraryItems = [];
    component.onFieldSelection(item);
    expect(component.takeoffList.length).toBe(0);

    component.searchBox.searchTextLogic.value = 'no item';
    component.onSearch();
    expect(component.showNoDataFound).toBeTruthy();
  });

  it('should clear search text', () => {
    component.closeSearchDropdown({} as FocusEvent);
    component.searchBox.searchTextLogic = new TextInputLogic();
    component.searchBox.searchTextLogic.value = 'test';
    component.searchTextClear();
    expect(component.searchBox.searchTextLogic.value).toBe('');

    component.singleSelectFromItemsOnly = true;
    component.searchBox.searchTextLogic.value = 'test';
    component.searchTextClear();
    expect(component.searchBox.searchTextLogic.value).toBe('');
    expect(component.takeoffList.length).toBe(0);

    const isDisabled = component.searchButtonDisabled;
    expect(component.searchButtonDisabled).toBe(true);

    component.searchBox.searchTextLogic.value = undefined;
    expect(component.searchButtonDisabled).toBe(true);
  });

  it('should clear search text', () => {
    component.searchBox.searchTextLogic = new TextInputLogic();
    component.searchBox.searchTextLogic.value = undefined;
    expect(component.searchBox.searchTextLogic.value).toBe(undefined);

    component.searchBox.searchTextLogic.value = 'test';
    let isDisabled = component.searchButtonDisabled;
    expect(component.searchButtonDisabled).toBe(false);

    component.searchBox.searchTextLogic.value = 'co';
    isDisabled = component.searchButtonDisabled;
    expect(component.searchButtonDisabled).toBe(true);
  });

  it('lookupItemByIdAndClone', () => {

    let itemFound: ItemDto; 
    component.allCostLibraryItemsWithDeleted = [];
    component.allCostLibraryItems = [];
    component.lookupItemByIdAndClone("1", false);
    itemFound = component.lookupItemByIdAndClone("1", true);
    expect(itemFound).toBeFalsy();
    let item = new ItemDto();
    item.id = "1";
    component.allCostLibraryItemsWithDeleted = [item];
    component.allCostLibraryItems = component.allCostLibraryItemsWithDeleted;

    component.lookupItemByIdAndClone("1", false);
    itemFound = component.lookupItemByIdAndClone("1", true);
    expect(itemFound).toBeTruthy();
  });


  it('handleAttributeKeydown', () => {
    const someElement = fixture.nativeElement as HTMLElement;
    const event = new KeyboardEvent("1");
    event.cancelBubble = false;
    component.handleAttributeKeydown(event, someElement);
    expect(event.cancelBubble).toBe(true);
    component.handleAttributeKeydown(event, "some elemnt id");
    expect(event.cancelBubble).toBe(true);

  });

  it('onKeyDownAttribute', () => {
    setupAttributes();
    component.attributes[0].included = true;
    component.onKeyDownAttribute(
      ({ key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } || {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {}
      }) as KeyboardEvent,
      0
    );
    expect(component.attributes[0].included).toBeFalsy();
  });

  it('onKeyDownAttribute1', () => {
    setupAttributes();
    component.attributes.push(new WbsAttribute());
    component.attributes[0].included = true;
    component.onKeyDownAttribute(
      { key: 'ArrowDown', preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
      0
    );
    expect(component.attributes.length).toBe(2);
  });

  it('onKeyDownAttribute2', () => {
    setupAttributes();
    component.attributes.push(new WbsAttribute());
    component.onKeyDownAttribute(
      { key: 'ArrowUp', preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
      1
    );
    expect(component.attributes.length).toBe(2);
  });

  it('onKeyDownAttribute3', () => {
    setupAttributes();
    component.attributes.push(new WbsAttribute());
    component.onKeyDownAttribute({ key: 'Escape' } as KeyboardEvent, 2);
    expect(component.showAttributeChoices).toBeFalsy();
  });

  it('onKeyDownAttribute3', () => {
    setupAttributes();
    component.onKeyDownAttribute({ key: 'Tab' } as KeyboardEvent, 2);
    expect(component.attributes.length).toBe(1);
  });

  it('else part wit updateSelectedAttributesCount', () => {
    component.attributes = undefined;
    component.updateSelectedAttributesCount();
    component.updateAttributeWbsTypeIds();
    expect(component.attributes).toBe(undefined);
  });

  it('should allow multiple selection in Takeoff list pane', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const index: number = undefined;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedTakeoffItems = [];
    component.onKeyupSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedTakeoffItems = [];
    component.onKeyupSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedTakeoffItems = [];
    component.takeoffList = [];
    const takeoffItem1 = new AddEstimateTakeoffItem();
    takeoffItem1.code = 'Item 3';
    takeoffItem1.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.takeoffList.push(takeoffItem1);
    component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
    component.onKeyupSelectedTakeoffItems(event, takeoffItem1, 1);
    expect(component.selectedTakeoffItems[0].divElement).toBeDefined();
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedTakeoffItems = [];
    component.takeoffList = [];
    const takeoffItem2 = new AddEstimateTakeoffItem();
    takeoffItem2.code = 'Item 3';
    takeoffItem2.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.takeoffList.push(takeoffItem2);
    component.divTakeoffList = { nativeElement: document.createElement('div') } as ElementRef;
    component.onKeyupSelectedTakeoffItems(event, takeoffItem2, 1);
    expect(component.selectedTakeoffItems[0].divElement).toBeDefined();
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowDown, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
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
    component.onKeyupSelectedTakeoffItems(event, takeoffItem3, 0);
    expect(component.selectedTakeoffItems[0].divElement).toBeDefined();
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    const item = new AddEstimateTakeoffItem();
    item.code = 'Item 1';
    event = { ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedTakeoffItems = [];
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onTakeoffRowSelection(item, event);
    expect(component.selectedTakeoffItems.length).toBe(1);

    const item2 = new AddEstimateTakeoffItem();
    item2.code = 'Item 2';
    event = { shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedTakeoffItems = [];
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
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

  it('onRemoveAttribute',()=>{
    component.attributeWbsTypeIds = ['1','2'];
    component.onExpandAttribute('1');
    component.onRemoveAttribute('1');

    expect(component.attributeWbsTypeIds.length).toEqual(1);
  })

  it('onCancelAddItems',()=>{
    const spy = spyOn(component.cancelClicked,'emit');

    component.onCancelAddItems();
    expect(spy).toHaveBeenCalled();
  })

  it('onSearchedTextChanged',()=>{
    component.showNoDataFound = true;
    component.searchedInputText ='';
    component.searchBox.searchTextLogic.value = '';
    component.onSearchedTextChanged();
    expect(component.showNoDataFound).toBeTruthy();

    component.searchedInputText ='';
    component.searchBox.searchTextLogic.value = 'new';
    component.onSearchedTextChanged();

    expect(component.showNoDataFound).toBeFalsy();

  });

  it('onEstimateBrowseItemChange',()=>{
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Assembly");
    const lowestWbsType = wbsHierarchy.wbsTypes.last();

    const wbs = new Wbs();
    wbs.id = "1";
    wbs.code = "code";
    wbs.name = "name";
    lowestWbsType.wbses = [wbs];

    component.wbsHierarchies = [wbsHierarchy];
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
    component.onBrowseForAssemblies();

    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.onBrowseForAssemblies();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);

    let assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.workBreakDownIds = {['wbs']: ''};
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.selectedCostLibraryId = '1';
    component.onBrowseForAssemblies();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);

    assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.workBreakDownIds = {['wbs']: 'id'};
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.selectedCostLibraryId = '1';
    // const wbsType= new WbsTypeDto();
    // wbsType.wbsTypeClient = WbsTypeClients.system;
    // wbsType.code = 'wbs';
    // wbsType.rootWorkBreakDownTypeId = '1';
    // component.allWbsTypes.push(wbsType);

    lowestWbsType.code = "wbs";
    
    const clItem = new AddEstimateTakeoffItem();
    clItem.id = '1';
    clItem.workBreakDownIds = {['wbs']:'id'};
    component.costLibraryItems = [clItem];

    component.costLibraries = [];
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);
    // const wbs = new WbsDto();
    // wbs.id = 'id';
    component.allWbsDtos = [wbs];
    component.onBrowseForAssemblies();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);
  });

  it('should display flat cost library items', () => {
    component.wbsHierarchies = [];
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
    const item = new AddEstimateTakeoffItem();
    item.id = "1";
    item.code= "code";
    component.costLibraryItems = [item];
    component.onBrowseForItems();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);

    component.costLibraries = [];
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);
    const wbs = new WbsDto();
    wbs.id = 'id';
    component.allWbsDtos = [wbs];
    item.workBreakDownIds = {['wbs']:''};
    component.costLibraryItems = [item];
    component.onBrowseForItems();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);

    item.workBreakDownIds = {['wbs']:'id'};
    component.costLibraryItems = [item];
    component.onBrowseForItems();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);
  })

  it('on Blur Attribute Choice',()=>{
    component.onBlurAttributeChoice();
    expect(component.showAttributeChoices).toBeFalsy();
  });

  /*
  it('to cover getCostTypeInUseForSelectedWBS',()=>{
    component.costTypeTemplate = CostTypeTemplates.getTemplates();
    const item = new AddEstimateTakeoffItem();
    item.itemDto = new ItemDto();
    const costDto = new CostDto();
    costDto.costTypeId = component.costTypeTemplate[0].id;
    item.costs = { [component.costTypeTemplate[0].name]: costDto};

    const item1=  new AddEstimateTakeoffItem();
    item1.itemDto = new ItemDto();
    const costDto1 = new CostDto();
    costDto1.costTypeId = component.costTypeTemplate[1].id;
    item1.costs = { [component.costTypeTemplate[1].name]: costDto};

    component.selectedCostLibraryItemsOrAssemblies = [item, item1];
    component.getCostTypeInUseForSelectedWBS();
    expect(component.costTypesInUse.length).toBe(2);

    item1.costs = { ['name']: costDto};
    component.selectedCostLibraryItemsOrAssemblies = [new AddEstimateTakeoffItem()];
    component.getCostTypeInUseForSelectedWBS();
    expect(component.costTypesInUse.length).toBe(0);
  })
*/
  it('to cover getIconInUseForSelectedItems',()=>{
    component.allCostTypeDtos = CostTypeTemplates.getTemplates();
    const item = new AddEstimateTakeoffItem();
    item.itemDto = new ItemDto();
    const costDto = new CostDto();
    costDto.code = component.allCostTypeDtos[0].code;
    item.costs = { [component.allCostTypeDtos[0].code]: costDto};

    const item1=  new AddEstimateTakeoffItem();
    item1.itemDto = new ItemDto();
    const costDto1 = new CostDto();
    costDto1.code = component.allCostTypeDtos[1].code;
    item1.costs = { [component.allCostTypeDtos[1].code]: costDto1};

    component.selectedCostLibraryItemsOrAssemblies = [item, item1];
    let iconNames = component.getIconInUseForSelectedItems();
    expect(iconNames.indexOf(component.allCostTypeDtos[0].iconName)).toBe(0);
    expect(iconNames.indexOf(component.allCostTypeDtos[1].iconName)).toBe(1);
    expect(component.itemCodeStyleWidth).toBeDefined();
  })

  describe('clear search and enable search button', () => {
    it('should show the clear option when there is an inputted search term', () => {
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

    it('should NOT show the clear option when the inputted search term is cleared', () => {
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

    it('should clear the inputted search term', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#searchTextInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      component.searchBox.searchRightIconClicked.emit(null);
     
      fixture.detectChanges();

      expect(component.searchBox.searchTextLogic.value).toBe('');
      expect((fixture.debugElement.query(By.css('#estimate-add-item-search-barButton')).nativeElement as HTMLButtonElement).disabled).toBeTruthy();
    });

    it('should enable the search button when there is an inputted search term', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#searchTextInput')).nativeElement;

      // Act
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Assert
      expect((fixture.debugElement.query(By.css('#estimate-add-item-search-barButton')).nativeElement as HTMLButtonElement).disabled).not.toBeTruthy();
    });

    it('close other opened accordian while opening other Attribute', () => {
      let wh1 = WbsHierarchy.createSimpleHierarchy("test1");
      let wh2 = WbsHierarchy.createSimpleHierarchy("test2");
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

  it("filter CostLibrary Items Or Assemblies",()=>{
    component.selectedBrowseItem = "Assembly";
    let assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.workBreakDownIds = {['wbs']: 'wbs'};
    component.allAssemblies = [assemblyDto, new AssemblyDto()];

    component.allWbsTypes = [];
    const wbsType = new WbsTypeDto();
    wbsType.id = '1';
    wbsType.rootWorkBreakDownTypeId = '2';
    wbsType.isOnline = true;
    wbsType.wbsTypeClient = WbsTypeClients.system;
    wbsType.code = 'wbs';
    component.allWbsTypes.push(wbsType);

    component.costLibraries = [];
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);
    component.filterCostLibraryItemsOrAssemblies();

    component.addEstimateItemUserAppData.selectedWbsTypeId = '1';
    component.addEstimateItemUserAppData.selectedCostLibraryId = '1';
    component.noneWbsId = '1';
    component.filterCostLibraryItemsOrAssemblies();

  });

  it("should apply User AppData",()=>{
    component.costLibraries = [];
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    const costCenter = new CostCenterDto();
    costCenter.id = "1";
    costLibrary.costCenters = [];
    costLibrary.costCenters.push(costCenter);
    component.costLibraries.push(costLibrary);
    expect(component.addEstimateItemUserAppData.selectedCostLibraryId).toEqual('1');
    expect(component.addEstimateItemUserAppData.selectedCostCenterId).toEqual('1');
  })

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
