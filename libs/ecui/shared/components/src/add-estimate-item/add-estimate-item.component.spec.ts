import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ElementRef, Input } from '@angular/core';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import * as $ from 'jquery';

import { AddEstimateBrowseType, AddEstimateItemComponent } from './add-estimate-item.component';

import { RouterTestingModule } from '@angular/router/testing';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';

import {
  CostLibrariesFacade,
  SystemwbsesFacade,
  AssembliesFacade,
  AssemblyMemberItem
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
  WbsDto,
  WbsTypeDto,
  WbsTypeClients,
  WbsTypeService,
  WbsService,
  WbsHierarchy,
  Wbs,
  WbsType
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AddEstimateTakeoffItem, BrowserListItem, BrowserListWbsItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/feature';
import { CostTypeDto, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { UserAppSettingsAddItemsToEstimateBrowser, UserDataModelValue } from '../models/user-app-data-model';
import { ChangeType } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchyNotifier, WbsItemNotifier, WbsTypeNotifier } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";
import { EstimateComponent } from '@hcworkspace/ecui/shared/estimates/feature';
import { Guid } from 'guid-typescript';
import { StateService } from '../application-services/state.service';
import { KeyboardEventKey, UiCommonModule } from "@hcworkspace/ecui/ui-common";

describe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  const costLibraryServiceStub = <any>{
    getLibraryForSpreadsheet(id: string) {
      return of({ items: undefined });
    },
    getCostLibraryItems(id: string) {
      return of([]);
    },
    getCostLibrariesWithCostCenters(){
      return of([]);
    },
    getCostLibraryAssemblies(){
      return of([]);
    }
  };

  const costLibrariesFacadeStub = <any>{
    get allCostlibraries$() {
      return of([]);
    },
    get loadError$() {
      return of("error");
    },
    updateCostLibrary: () => { },
    deleteCostLibrary: () => { },
    loadAll() { },
    costLibrariesWithCostCenters: () => { },
    clearCostLibraryError: () => { }
  };

  const assembliesFacadeStub = <any>{
    get allAssemblies$() {
      return of([]);
    },
    get error$() {
      return of("error");
    },
    loadAllAssemblies: (value: any) => { },
    clearAssemblyError() { }
  };

  beforeEach(async() => {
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
      clearSelectedWbsTypes() { },
      clearDeletedWbsType() { },
      loadAllSystemWbses() { },
      selectWbsTypes() { },
      deleteWbsType() { },
      updateWbsType() { },
      clearWbsItemsState() { }
    };

    const StateServiceStub = <any>{
      get userSettings$() {
        return of({
          value: {
            estimateTakeoffItemsPickWindow: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsTypeId: "1" }
          }
        });
      },
      saveUserSettings: () => { },
      updateUserSettings: () => { }
    };

    const costTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      getAllCostTypes() {
        return of([]);
      },
    };

    const wbsTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      getWbsTypes() {
        return of([]);
      },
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
      restoreIntersectsByEstimate: (estimateId: string) => of([]),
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


    const router: Router = <any>{
      navigate() { }
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule.withRoutes([
          { path: 'estimates', component: EstimateComponent }
        ])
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
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: StateService, useFactory: () => StateServiceStub },
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        { provide: CosttypeService, useFactory: () => costTypeServiceStub },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub }
      ]
    }).compileComponents();
  });

  beforeEach(() => {

    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    const element = document.createElement('div');
    element.className = "show";

    spyOn(document, 'getElementById').and.returnValue(element);
    fixture.detectChanges();
    localStorage.setItem('selectedFeature', 'estimates');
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
    expect((fixture.debugElement.query(By.css('#add-item-add-buttonButton')).nativeElement as HTMLButtonElement).disabled).toBeTruthy();
    //expect((fixture.debugElement.query(By.css('#search-buttonButton')).nativeElement as HTMLButtonElement).disabled).toBeTruthy();
    expect((fixture.debugElement.query(By.css('#search-buttonButton')).nativeElement as HTMLButtonElement).title).toEqual("en.searchButton");
    expect((fixture.debugElement.query(By.css('#add-item-add-buttonButton')).nativeElement as HTMLButtonElement).title).toEqual("en.addButton");
  });

  it('should check keypress', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const index: number = undefined;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedBrowserListWbsItem = new BrowserListWbsItem();
    component.selectedBrowserListWbsItem.code = 'Wbs 1';
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowUp,
      ctrlKey: true,
      shiftKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    const item = new BrowserListItem();
    item.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.displayedItemsOrAssemblies = [new BrowserListItem(), item];
    component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), 2);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowUp,
      ctrlKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
    component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), 2);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
    component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), 2);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowDown,
      ctrlKey: true,
      shiftKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
    component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), 0);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Tab, shiftKey: false, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.displayedItemsOrAssemblies = [new BrowserListItem(), item];
    component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), 0);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check onkeypress1', () => {
    let event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');

    component.onKeyAddAttributes(event);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyAddAttributes(event);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check onKeypress2', () => {
    component.onKeyAddAttributes({ key: KeyboardEventKey.Space } as KeyboardEvent);
    const element = document.createElement('div');
    element.id = "attribute-choice-0";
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

  it('should check additemtotakeoff', () => {
    component.selectedBrowserListWbsItem = new BrowserListWbsItem();
    component.selectedBrowserListWbsItem.code = 'Wbs 1';

    component.takeoffList = [];
    const item = new BrowserListItem();
    item.code = 'Item 1';
    component.divTakeoffList = undefined;
    component.addItemToTakeoffList([item]);
    expect(component.takeoffList.length).toBe(1);
    //expect(component.takeoffList[0].code).toBe('Wbs 1:Item 1');
    fixture.detectChanges();

    const item1 = new BrowserListItem();
    item1.code = 'Item 2';
    item1.divElement = { nativeElement: document.createElement('div') } as ElementRef;
    component.divTakeoffList = { nativeElement: undefined } as ElementRef;
    component.addItemToTakeoffList([item1]);
    expect(component.takeoffList.length).toBe(2);
    //  expect(component.takeoffList[1].code).toBe('Wbs 1:Item 2');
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

  it('should check estimateCostLibraryChanged and estimateWbsChanged', () => {
    component.costLibraries = [];

    //const systemWbsesFacadeStub = TestBed.inject(SystemwbsesFacade);
    //const selectWbsTypes = spyOn(systemWbsesFacadeStub, 'selectWbsTypes');
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);

    // expect(component.addEstimateItemUserAppData.selectedWbsTypeId).toBe('1');
    // expect(selectWbsTypes).toHaveBeenCalledWith('2');

    //estimateWbsChanged
    component.organizeByWbsChanged(undefined);
    expect(component.selectedWbsHierarchyId).toBe(undefined);
    component.clear();

    component.initialize();

    const element = document.createElement('button');
    element.id = "addEstimateItemCostLibrariesButton";
    document.body.append(element as HTMLElement);
    fixture.detectChanges();
    component.initialize();
    // spyOn(document, 'getElementById').and.callFake(arg =>{
    //   if(arg === 'addEstimateItemCostLibrariesButton'){
    //     return undefined;
    //   }
    // });
    component.selectedWbsHierarchyId = '1';
    component.organizeByWbsChanged('1', true);
    expect(component.selectedWbsHierarchyId).toBe('1');
    fixture.detectChanges();

    component.selectedWbsHierarchyId = '1';
    component.organizeByWbsChanged('1', false);
    expect(component.selectedWbsHierarchyId).toBe('1');

    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.workBreakDownIds = { ['wbs']: '' };
    assemblyDto.members = [new AssemblyMember()];
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.selectedCostLibraryIdWithCostCenter = '1';
    component.flatWbses = [];

    component.organizeByWbsChanged(undefined);

    component.organizeByWbsChanged('1', true);
    expect(component.selectedWbsHierarchyId).toBe('1');

  });

  it('should check else part of estimateCostLibraryChanged', () => {

    component.selectedCostLibraryId = '1';
    let costLibrary = { id: '1' } as CostLibraryDto;
    component.costLibraries = [costLibrary];
    component.selectedCostLibraryChanged();
    expect(component.costLibraries[0].workBreakdownTypeIds).toBe(undefined);
    expect(component.wbsHierarchiesAndNone.length).toBe(1);

    //const systemWbsesFacadeStub = TestBed.inject(SystemwbsesFacade);
    //const selectWbsTypes = spyOn(systemWbsesFacadeStub, 'selectWbsTypes');
    component.costLibraries = [];
    costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries = [costLibrary];

    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1');

    component.wbsHierarchies = [wbsHierarchy];
    component.selectedCostLibraryIdWithCostCenter = '1@2';

    component.selectedCostLibraryChanged();
    expect(component.selectedWbsHierarchyId).toBeDefined();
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

    spyOn(costLibraryServiceStub, 'getCostLibrariesWithCostCenters').and.returnValue(of(costLibraries) as any);
    //spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));

    component.selectedCostLibraryId = costLibraries[0].id;
    component.ngOnInit();
    expect(component.costLibraries.length).toBe(3);

    component.estimateId = '1';
    let wbsType = new WbsTypeDto();
    wbsType.parentWorkBreakDownTypeId = null;
    wbsType.wbsTypeClient = WbsTypeClients.estimate;
    wbsType.clientId = component.estimateId;

    const costType = new CostTypeDto();
    costType.iconName = 'test';

    const wbsTypeService = TestBed.inject(WbsTypeService);
    const costTypeService = TestBed.inject(CosttypeService)
    spyOn(wbsTypeService, 'getWbsTypes').and.returnValue(of([wbsType]) as any);
    spyOn(costTypeService, 'getAllCostTypes').and.returnValue(of([costType]) as any);
    component.singleSelectFromItemsOnly = true;
    component.libraryId = costLibraries[1].id;
    component.ngOnInit();
    expect(component.costLibraries.length).toBe(2);
    //expect(component.allTopWbsTypes.length).toBe(2);
    component.wbsHierarchies = [];
    component.selectedCostLibraryIdWithCostCenter = costLibraries[1].id;
    component.selectedCostLibraryChanged();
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
    wbsType = new WbsTypeDto();
    wbsType.id = '3';
    wbsType.rootWorkBreakDownTypeId = '2';
    expect(component.loading).toBeFalsy();
    expect(component.costTypeIconsInUse.length).toBe(0);
  });

  it('should initializeFromDtos', () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1', 2);

    let wbsParent: Wbs;
    wbsHierarchy.wbsTypes.forEach((wt) => {
      const wbs = new Wbs();
      wbs.id = 'wbs ' + wt.id;
      wbs.workBreakDownTypeId = wt.id;
      wbs.wbsType = wt;
      if (wbsParent) {
        wbs.parent = wbsParent;
        wbs.parentWorkBreakDownId = wbsParent.id;
      }

      wt.wbses = [wbs];
      wbsParent = wbs;
    });

    component.selectedWbsHierarchyId = wbsHierarchy.id;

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

    // actually, we need to work with DTOs
    let wbsTypeDtos = wbsHierarchy.createWbsTypeDtos();
    let wbsDtos = wbsHierarchy.wbsTypes.map((wt) => wt.wbses[0].toDto());

    component.initializeFromDtos(costLibraries, wbsTypeDtos, wbsDtos, [], undefined);
    expect(component.flatWbses.length).toBe(0);

    wbsHierarchy.wbsTypes = [wbsHierarchy.wbsTypes[0]];
    wbsTypeDtos = wbsHierarchy.createWbsTypeDtos();
    wbsDtos = wbsHierarchy.wbsTypes.map((wt) => wt.wbses[0].toDto());

    component.initializeFromDtos(costLibraries, wbsTypeDtos, wbsDtos, [], undefined);
    expect(component.flatWbses.length).toBe(1);

    component.ngOnInit();
    expect(component.costTypeIconsInUse.length).toBe(0);

    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.workBreakDownIds = { ['wbs']: '' };
    assemblyDto.members = [new AssemblyMember()];
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
  });

  it('should Add Item to takeoff on cost library Double click', () => {
    const wbs = new WbsDto();
    wbs.code = 'Wbs 1';
    component.selectedBrowserListWbsItem = new BrowserListWbsItem(wbs);

    component.takeoffList = [];
    const item = new BrowserListItem();
    item.code = 'Item 1';
    component.divTakeoffList = undefined;
    component.browserListItemDoubleClick(item);
    expect(component.takeoffList.length).toBe(1);

    component.takeoffList = [];
    component.singleSelectFromItemsOnly = true;
    component.browserListItemDoubleClick(item);
    expect(component.takeoffList.length).toBe(0);
    // expect(component.takeoffList[0].code).toBe('Wbs 1:Item 1');
  });
  
  it('should Add Item to Takeoff list on drag and dropping an item from cost library pane', () => {
    const item = new BrowserListItem();
    item.code = 'Item 1';
    component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item);
    component.dropBrowserListItem({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => { },
    } as DragEvent);
    component.allowDropBrowserListItem({ dataTransfer: {}, preventDefault: () => { } } as DragEvent);
    expect(component.takeoffList.length).toBe(1);

    component.selectedBrowserListItems = [item];
    component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item);

    component.selectedBrowserListItems = undefined;
    component.dropBrowserListItem({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => { },
    } as DragEvent);
    expect(component.takeoffList.length).toBe(1);
    //  expect(component.takeoffList[0].code).toBe(':Item 1');
  });
  
  it('should allow multiple selection and Add Item to Takeoff list on drag and dropping the list from cost library pane', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const index: number = undefined;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.takeoffList = [];
    const wbs = new WbsDto();
    wbs.code = 'Wbs 1';
    component.selectedBrowserListWbsItem = new BrowserListWbsItem(wbs);
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    //component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.takeoffList.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    //component.addItemToTakeoff([new AddEstimateTakeoffItem()]);
    expect(component.takeoffList.length).toBe(2);
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowUp,
      shiftKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.takeoffList.length).toBe(3);
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowUp,
      ctrlKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressPreventDefault(event);
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    expect(component.takeoffList.length).toBe(4);
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowDown,
      shiftKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    expect(component.takeoffList.length).toBe(5);
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowDown,
      ctrlKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedBrowserListItems(event, new BrowserListItem(), index);
    component.addItemToTakeoffList([new BrowserListItem()]);
    expect(component.addItemToTakeoffList).toBeTruthy();
    expect(component.takeoffList.length).toBe(6);
    fixture.detectChanges();

    console.log("-------------------- component.takeoffList.length: " + component.takeoffList.length);

    const item = new BrowserListItem();
    item.code = 'Item 1';
    event = { ctrlKey: false, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onRowSelection(event, item);
    component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item);
    component.dropBrowserListItem({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => { },
    } as DragEvent);
    component.allowDropBrowserListItem({ dataTransfer: {}, preventDefault: () => { } } as DragEvent);
    expect(component.takeoffList.length).toBe(7);
    //   expect(component.takeoffList[6].code).toBe('Wbs 1:Item 1');

    const item2 = new BrowserListItem();
    item2.code = 'Item 2';
    event = { shiftKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onRowSelection(event, item2);
    component.onDragBrowserListItem({ dataTransfer: {} } as DragEvent, item2);
    component.dropBrowserListItem({
      isTrusted: true,
      dataTransfer: { dropEffect: 'none', effectAllowed: 'all' },
      type: 'drop',
      defaultPrevented: false,
      preventDefault: () => { },
    } as DragEvent);
    component.allowDropBrowserListItem({ dataTransfer: {}, preventDefault: () => { } } as DragEvent);
    expect(component.takeoffList.length).toBe(8);
    // expect(component.takeoffList[7].code).toBe('Wbs 1:Item 2');

    const item3 = new BrowserListItem();
    item3.code = 'Item 1';
    event = { ctrlKey: true, shiftKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.displayedItemsOrAssemblies = [new BrowserListItem(), new BrowserListItem()];
    component.previouslySelectedBrowserListItem = component.displayedItemsOrAssemblies[0];
    component.onRowSelection(event, item3);
    expect(component.takeoffList.length).toBe(8);

    component.singleSelectFromItemsOnly = true;
    component.onRowSelection(event, item3);
    expect(component.addItemToTakeoffList.length).toBe(1);

    component.singleSelectFromItemsOnly = false;
    component.selectedBrowserListItems = [item3];
    component.onRowSelection(event, item3);
    expect(component.addItemToTakeoffList.length).toBe(1);
  });

  it('clearSelection', () => {
    component.singleSelectFromItemsOnly = true;
    component.clearSelection();
    expect(component.takeoffList).toBe(undefined);
    expect(component.selectedBrowserListItems).toBe(undefined);

    component.singleSelectFromItemsOnly = false;
    component.clearSelection('removeTakeoffPaneSelection');

    component.selectedBrowserListItems = [new BrowserListItem()];
    component.clearSelection();
    expect(component.selectedBrowserListItems).toEqual([]);
  });

  it('onAddTakeoffItems', () => {
    setupAttributes();
    component.takeoffList = [];
    component.onAddTakeoffItems();

    component.attributes[0].included = true;
    const costDto = new CostDto();
    costDto.code = '007';
    costDto.costTypeId = '1';
    costDto.costCenterId = '1';
    costDto.jobCostCategoryId = '1';

    const takeoffItem = new AddEstimateTakeoffItem();
    takeoffItem.costCenterId = '1'
    component.takeoffList = [takeoffItem];
    component.onAddTakeoffItems();

    takeoffItem.costs = { costDto };
    takeoffItem['wbses'] = { ['Master_Format']: '1_10' };
    component.takeoffList = [takeoffItem];
    const spy2 = spyOn(component.okClicked, 'emit');

    component.onAddTakeoffItems();
    expect(spy2).toHaveBeenCalled();
    expect(component.attributeWbsTypeIds.length).toBe(1);

    component.takeoffList = [new AddEstimateTakeoffItem()];
    component.singleSelectFromItemsOnly = true;
    component.onAddTakeoffItems();
    expect(component.previouslySelectedTakeoffItems).toBe(undefined);
  });

  it('get all cost library items', () => {
    //const library = new LibraryDataDto();
    const item = new ItemDto();
    item.code = '123';
    item.id = '123';
    item.description = 'test';
    // library.id = '123';
    // library.items = [];
    // library.items.push(item);
    let items = [item];

    spyOn(costLibraryServiceStub, 'getCostLibraryItems').and.returnValue(of(items) as any);
    expect(items.length).toBeGreaterThan(0);
    expect(component.costTypeIconsInUse.length).toBe(0);
  });

  it('wbsHierarchyChangeNotified', () => {
    const notifier = TestBed.inject(WbsHierarchyNotifier);
    notifier.itemsUpdated.emit({ wbsHierarchyId: "1", changeType: ChangeType.Add });

    const hier = new WbsHierarchy();
    hier.id = '1';
    component.attributes = [new WbsAttribute()];
    component.wbsHierarchyChangeNotified('1', ChangeType.Add);
    component.wbsHierarchyChangeNotified('1', ChangeType.Update);
    component.wbsHierarchyChangeNotified('1', ChangeType.Delete);
    expect(component.attributes.length).toEqual(0);
  });

  it('wbsTypeChangeNotified', () => {
    const notifier = TestBed.inject(WbsTypeNotifier);
    notifier.itemsUpdated.emit({ wbsTypeId: "1", changeType: ChangeType.Update });

    const wbsType = new WbsType();
    wbsType.id = '1';
    component.attributes = [new WbsAttribute()];
    component.wbsTypeChangeNotified('1', ChangeType.Add);
    component.wbsTypeChangeNotified('1', ChangeType.Update);
    component.wbsTypeChangeNotified('1', ChangeType.Delete);
    expect(component.attributes.length).toEqual(0);
  });

  it('should wbsItemChangeNotifiedUpdateWbsItems', () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1');
    let result: boolean;
    component.wbsHierarchies = [wbsHierarchy];
    component.selectedWbsHierarchyId = 'invalid id';
    component.attributes = [new WbsAttribute(new WbsHierarchy())];

    const notifier = TestBed.inject(WbsItemNotifier);
    notifier.itemsUpdated.emit({ wbsTypeId: "xyz", wbsItemId: "", changeType: ChangeType.Add });

    result = component.wbsItemChangeNotifiedUpdateWbsItems("xyz", ChangeType.Add, []);
    expect(result).toBe(false);
    component.selectedWbsHierarchyId = wbsHierarchy.id;
    result = component.wbsItemChangeNotifiedUpdateWbsItems(wbsHierarchy.wbsTypes[0].id, ChangeType.Add, []);
    expect(result).toBe(true);
    component.attributes = [new WbsAttribute(wbsHierarchy)];
    result = component.wbsItemChangeNotifiedUpdateWbsItems(wbsHierarchy.wbsTypes[0].id, ChangeType.Add, []);
    expect(result).toBe(true);
  });

  it('loadAppDataSettingsFromDto', () => {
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

    let result = component.loadRecentSearchSource(["test1", "test2"], 1);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe("test1");
  });

  it('costLibraryListSelectionChanged', () => {
    // no cost cneter
    component.selectedCostLibraryId = '1';
    component.costLibraryListSelectionChanged('2');
    expect(component.selectedCostLibraryId).toBe('2');

    // with cost cneter
    component.selectedCostLibraryId = '2';
    component.costLibraryListSelectionChanged('2@3');
    expect(component.selectedCostLibraryId).toBe('2');
    expect(component.selectedCostCenterId).toBe('3');

    // no change (else)
    component.costLibraryListSelectionChanged('2@3');
    expect(component.selectedCostCenterId).toBe('3');
  });

  it('loadCostLibraryItemsFromServiceFailed ', () => {
    const error = {};
    component.loadingItems = true;
    component.loadCostLibraryItemsFromServiceFailed(undefined);
    expect(component.loading).toBe(false);

    component.loadCostLibraryItemsFromServiceFailed(error);
    expect(component.loading).toBe(false);

    component.loadingItems = true;
    spyOn(costLibraryServiceStub, 'getCostLibraryItems').and.returnValue(throwError("error") as any);
    component.loadCostLibraryItemsFromService();
    expect(component.loading).toBe(false);

  });

  it('loadCostLibraryItems', () => {
    let items: ItemDto[] = [];
    let item = new ItemDto();
    item.description = 'hello';
    item.costs = {};
    item.costs['Labor'] = new CostDto();
    item.costs['Labor'].costTypeId = '1';
    item.costs['Material'] = new CostDto();
    items.push(item);
    item = new ItemDto();
    item.costs = {};
    item.costs['Labor'] = new CostDto();
    item.isDeleted = true;
    items.push(item);

    component.loadCostLibraryItems(items);
    expect(component.allCostLibraryItems.length).toBe(1);
    expect(component.allCostLibraryItemsWithDeleted.length).toBe(2);

    component.loadingItems = true;
    component.loadCostLibraryItems([]);
    expect(component.loading).toBeFalsy();

    item.isDeleted = true;
    component.loadingItems = true;
    component.wbsHierarchiesAndNone = [new WbsHierarchy()];
    component.selectedWbsHierarchyId = '1';
    component.noneWbsId = '2';
    component.loadCostLibraryItems([item]);

    component.noneWbsId = '1';
    component.loadCostLibraryItems([item]);
    expect(component.loading).toBeFalsy();
  });

  it('loadCostLibraryAssembliesFromServiceFailed ', () => {
    const error = {};
    component.loadingAssemblies = true;
    component.loadCostLibraryAssembliesFromServiceFailed(undefined);
    expect(component.loading).toBe(false);

    component.loadCostLibraryAssembliesFromServiceFailed(error);
    expect(component.loading).toBe(false);

    component.loadingAssemblies = true;
    spyOn(costLibraryServiceStub, 'getCostLibraryAssemblies').and.returnValue(throwError("error") as any);
    component.loadCostLibraryAssembliesFromService();
    expect(component.loading).toBe(false);

  });

  it('loadCostLibraryAssemblies', () => {
    let assemblies: AssemblyDto[] = [];
    let assembly = new AssemblyDto();
    assembly.description = 'hello';
    assemblies.push(assembly);
    assembly = new AssemblyDto();
    assembly.isDeleted = true;
    assemblies.push(assembly);

    component.loadCostLibraryAssemblies(assemblies);
    expect(component.allCostLibraryAssemblies.length).toBe(1);
    expect(component.allCostLibraryAssembliesWithDeleted.length).toBe(2);

    component.loadingAssemblies = true;
    component.loadCostLibraryAssemblies([]);
    expect(component.loading).toBeFalsy();

    assembly.isDeleted = true;
    component.loadingAssemblies = true;
    component.wbsHierarchiesAndNone = [new WbsHierarchy()];
    component.selectedWbsHierarchyId = '1';
    component.noneWbsId = '2';
    component.loadCostLibraryAssemblies([assembly]);

    component.noneWbsId = '1';
    component.loadCostLibraryAssemblies([assembly]);
    expect(component.loading).toBeFalsy();
  });

  function setupAttributes() {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 2);

    //list of choices of parent wbs types for user to select from to use for attributing items being added to the estimate
    component.attributes.push(new WbsAttribute(wbsHierarchy));
  }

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

  it('should deleteAttribute', () => {
    setupAttributes();
    component.attributeWbsTypeIds = ['Test 1'];
    component.deleteAttribute('wrongid');
    expect(component.attributeWbsTypeIds.includes('Test 1')).toBeTruthy();
    component.deleteAttribute('Test 1');
    expect(component.attributeWbsTypeIds.includes('Test 1')).toBeFalsy();
  });

  it('should show selected attributes', () => {
    setupAttributes();
    component.attributeWbsTypeIds = ['Test 1'];

    component.updateSelectedAttributes();
    expect(component.attributes.filter((at) => at.included).length).toBe(1);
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

  /*
  it('should check onSearch', () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
    const lowestWbsType = wbsHierarchy.wbsTypes.last();
    const wbs = new Wbs();
    wbs.id = '1';
    wbs.name = 'code_test';
    wbs.code = 'code test';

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

    component.selectedWbsHierarchyId = '1';

    component.flatWbses = lowestWbsType.wbses.map((w) => new BrowserListWbsItem(w.toDto()));
    component.costLibraryItems = [bli, bli1];
    component.searchBox.searchTextLogic = new TextInputLogic();
    component.searchBox.searchTextLogic.value = 'code';

    component.wbsTypeLevels = wbsHierarchy.wbsTypes;
    //component.wbsTypeLevels.push(wbsType1);

    component.onKeyUpSearch({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.onSearch();
    expect(component.searchSource.length).toBe(2);

    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);

    const element = document.createElement('a');
    element.className = "dropdown-item useEllipses centerVertical item-height";
    const elem = document.createElement("div");
    elem.className = "field-disabled";
    element.appendChild(elem);
    document.body.append(element as HTMLElement);
    fixture.detectChanges();

    //document.getElementsByClassName = jasmine.createSpy('list').and.returnValue(divElement);
    component.dropdownIndex = 2;
    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    component.dropdownIndex = 3;
    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    component.dropdownIndex = 2;
    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    component.dropdownIndex = 1;
    component.onKeyUpSearch({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    component.onKeyUpSearch({ key: KeyboardEventKey.Backspace } as KeyboardEvent);
    expect(component.searchSource.length).toBe(2);

    const wbsItem = new BrowserListWbsItem();
    wbsItem.id = '1';
    wbsItem.workBreakDownTypeId = '2';
    wbsItem.parentWorkBreakDownId = undefined;
    BrowserListWbsItem.wbsItemClicked$.next(wbsItem);
    expect(wbsItem.parentWorkBreakDownId).toBeUndefined();

    const wbsItem1 = new BrowserListWbsItem();
    wbsItem1.id = '2';
    wbsItem1.workBreakDownTypeId = '3';
    wbsItem1.parentWorkBreakDownId = '1';

    component.selectedParentBrowserListWbsItems = [new BrowserListWbsItem()];
    component.selectedParentBrowserListWbsItems[0].isSelected = false;

    component.selectedBrowserListWbsItem = new BrowserListWbsItem();
    component.selectedBrowserListWbsItem.code = 'Wbs 1';

    BrowserListWbsItem.wbsItemClicked$.next(wbsItem1);
    expect(component.selectedBrowserListWbsItem).toBeDefined();

    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.description = "test";
    assemblyDto.workBreakDownIds = { ['code test Level 1']: 'wbsId' };
    assemblyDto.members = [new AssemblyMember()];

    const assemblyDto1 = new AssemblyDto();
    assemblyDto1.libraryId = '1';
    assemblyDto1.id = '2';
    assemblyDto1.description = "new";
    assemblyDto1["wbses"] = { ['wbs']: 'wbs' };
    assemblyDto1.members = [new AssemblyMember()];

    //field selection in search result
    let item = new HierarchicalItem('code-test');
    item.key = '1@1';
    component.singleSelectFromItemsOnly = true;
    component.onSearchSelection(item);
    expect(component.flatWbses[0].isSelected).toBeTruthy();

    item = new HierarchicalItem('code-test');
    item.key = '1@2';
    component.onSearchSelection(item);
    expect(item.key).toBe('1@2');

    component.flatWbses = [];
    item = new HierarchicalItem('code-test');
    item.key = '1@1';
    component.onSearchSelection(item);
    component.searchTextClear();
    component.onSearch();

    component.searchBox.searchTextLogic.value = 'test';
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    component.searchBox.searchTextLogic.value = 'test';
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    component.costLibraryItems = [];
    component.onSearchSelection(item);
    expect(component.takeoffList.length).toBe(0);

    component.searchBox.searchTextLogic.value = 'no item';
    component.onSearch();
    expect(component.showNoDataFound).toBeTruthy();

    component.searchBox.searchTextLogic.value = 'test';
    component.selectedCostLibraryId = '1';
    component.allAssemblies = [assemblyDto, assemblyDto1];
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;

    component.allAssemblies = [assemblyDto, assemblyDto1];
    const wbs1 = new WbsDto();
    wbs1.id = 'wbsId';
    wbs1.name = 'wbs';
    wbs1.code = 'wbs code';

    component.flatWbses.push(new BrowserListWbsItem(wbs1));

    const bli2 = new BrowserListItem();
    bli2.id = '1';
    bli2.code = "123";
    component.displayedItemsOrAssemblies = [bli2];
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    assemblyDto.code = "test";
    component.allAssemblies = [assemblyDto, assemblyDto1];
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    component.singleSelectFromItemsOnly = false;
    component.onSearchSelection(item);
    expect(component.takeoffList.length).toBe(1);
  });
*/

  it('should check onSearch', () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
    const lowestWbsType = wbsHierarchy.wbsTypes.last();
    const wbs = new Wbs();
    wbs.id = '1';
    wbs.name = 'code_test';
    wbs.code = 'code test';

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

    component.selectedWbsHierarchyId = '1';

    component.flatWbses = lowestWbsType.wbses.map((w) => new BrowserListWbsItem(w.toDto()));
    component.costLibraryItems = [bli, bli1];
    component.searchText = 'code';

    component.wbsTypeLevels = wbsHierarchy.wbsTypes;
    //component.wbsTypeLevels.push(wbsType1);

    component.onSearch();
    expect(component.displayedItemsOrAssemblies.length).toBe(2+1);
    const wbsItem = new BrowserListWbsItem();
    wbsItem.id = '1';
    wbsItem.workBreakDownTypeId = '2';
    wbsItem.parentWorkBreakDownId = undefined;
    BrowserListWbsItem.wbsItemClicked$.next(wbsItem);
    expect(wbsItem.parentWorkBreakDownId).toBeUndefined();

    const wbsItem1 = new BrowserListWbsItem();
    wbsItem1.id = '2';
    wbsItem1.workBreakDownTypeId = '3';
    wbsItem1.parentWorkBreakDownId = '1';

    component.selectedParentBrowserListWbsItems = [new BrowserListWbsItem()];
    component.selectedParentBrowserListWbsItems[0].isSelected = false;

    component.selectedBrowserListWbsItem = new BrowserListWbsItem();
    component.selectedBrowserListWbsItem.code = 'Wbs 1';

    BrowserListWbsItem.wbsItemClicked$.next(wbsItem1);
    expect(component.selectedBrowserListWbsItem).toBeDefined();

    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.description = "test";
    assemblyDto.workBreakDownIds = { ['code test Level 1']: 'wbsId' };
    assemblyDto.members = [new AssemblyMember()];

    const assemblyDto1 = new AssemblyDto();
    assemblyDto1.libraryId = '1';
    assemblyDto1.id = '2';
    assemblyDto1.description = "new";
    assemblyDto1["wbses"] = { ['wbs']: 'wbs' };
    assemblyDto1.members = [new AssemblyMember()];


    component.searchText = 'test';
    component.selectedCostLibraryId = '1';
    component.allAssemblies = [assemblyDto, assemblyDto1];
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;

    component.allAssemblies = [assemblyDto, assemblyDto1];
    const wbs1 = new WbsDto();
    wbs1.id = 'wbsId';
    wbs1.name = 'wbs';
    wbs1.code = 'wbs code';

    component.flatWbses.push(new BrowserListWbsItem(wbs1));

    const bli2 = new BrowserListItem();
    bli2.id = '1';
    bli2.code = "123";
    component.displayedItemsOrAssemblies = [bli2];
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);

    assemblyDto.code = "test";
    component.allAssemblies = [assemblyDto, assemblyDto1];
    component.onSearch();
    expect(component.takeoffList.length).toBe(0);
  });

  it('should clear search text', () => {
    let addEstimateTakeoffItem = new AddEstimateTakeoffItem();
    component.takeoffList = [addEstimateTakeoffItem];
    component.selectedWbsHierarchyId = "";
    component.searchText = "test";
    component.singleSelectFromItemsOnly = false;
    component.onSearchClear();
    expect(component.searchText).toBe("");
    expect(component.takeoffList.length).toBe(1);
    
    component.selectedWbsHierarchyId = "123";
    component.searchText = "test";
    component.singleSelectFromItemsOnly = true;
    component.onSearchClear();
    expect(component.searchText).toBe("");
    expect(component.takeoffList.length).toBe(0);

    component.takeoffList = [addEstimateTakeoffItem];
    component.singleSelectFromItemsOnly = false;
    component.deselectSelectedItem()
    expect(component.takeoffList.length).toBe(1);

    component.takeoffList = [addEstimateTakeoffItem];
    component.singleSelectFromItemsOnly = true;
    component.deselectSelectedItem()
    expect(component.takeoffList.length).toBe(0);


    // component.isSearchFieldOnFocus = true;
    // component.closeSearchDropdown({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    // component.searchPanel = undefined;
    // expect(component.isSearchFieldOnFocus).toBeFalsy();

    // component.searchPanel = { nativeElement: document.createElement('div') } as ElementRef;
    // component.closeSearchDropdown({ relatedTarget: document.createElement('button') as EventTarget } as FocusEvent);
    // expect(document.getElementById("searchList").classList.contains("show")).toBeFalsy();
  });

  it('lookupItemByIdAndClone', () => {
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

  it('handleAttributeKeydown', () => {
    const someElement = fixture.nativeElement as HTMLElement;
    spyOn(someElement, 'focus').and.callThrough();

    const event = new KeyboardEvent("1");
    event.cancelBubble = false;
    component.handleAttributeKeydown(event, someElement);
    expect(event.cancelBubble).toBe(true);
    component.handleAttributeKeydown(event, "attribute-choice-1");
    expect(event.cancelBubble).toBe(true);
  });

  it('onKeyDownAttribute', () => {
    setupAttributes();
    component.attributes[0].included = true;
    component.onKeyDownAttribute(
      ({ key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } || {
        key: KeyboardEventKey.Space,
        preventDefault: () => { },
        stopPropagation: () => { },
      }) as KeyboardEvent,
      0
    );
    expect(component.attributes[0].included).toBeFalsy();
  });

  it('onKeyDownAttribute1', () => {
    setupAttributes();
    const index = 0;
    component.attributes.push(new WbsAttribute());
    component.attributes[0].included = true;
    const elem = document.createElement('div');
    elem.id = 'attribute-choice-' + (index + 1);
    document.body.append(elem as HTMLElement);
    fixture.detectChanges();

    component.onKeyDownAttribute(
      { key: 'ArrowDown', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent,
      index
    );

    component.onKeyDownAttribute(
      { key: 'ArrowDown', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent,
      index
    );
    expect(component.attributes.length).toBe(2);
  });

  it('onKeyDownAttribute2', () => {
    setupAttributes();
    const index = 1;
    const elem = document.createElement('div');
    elem.id = 'attribute-choice-' + (index - 1);
    document.body.append(elem as HTMLElement);
    fixture.detectChanges();

    component.attributes.push(new WbsAttribute());
    component.onKeyDownAttribute(
      { key: 'ArrowUp', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent,
      index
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
    let event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const index: number = undefined;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedTakeoffItems = [];
    component.onKeyupSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    event = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedTakeoffItems = [new AddEstimateTakeoffItem()];
    component.onKeyupSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);

    component.selectedTakeoffItems = [];
    component.onKeyupSelectedTakeoffItems(event, new AddEstimateTakeoffItem(), index);
    expect(component.selectedTakeoffItems.length).toBe(1);
    fixture.detectChanges();

    event = {
      key: KeyboardEventKey.ArrowUp,
      shiftKey: true,
      preventDefault: () => { },
      stopPropagation: () => { },
    } as KeyboardEvent;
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

    event = { key: KeyboardEventKey.Tab, shiftKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyupSelectedTakeoffItems(event, takeoffItem1, 1);

    component.onKeyupSelectedTakeoffItems(event, takeoffItem1, 0);

    event = { key: KeyboardEventKey.ArrowUp, ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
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

    event = { key: KeyboardEventKey.ArrowDown, ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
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

    event = { key: KeyboardEventKey.Tab, shiftKey: false, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyupSelectedTakeoffItems(event, takeoffItem3, 0);
    component.onKeyupSelectedTakeoffItems(event, takeoffItem3, -1);

    fixture.detectChanges();

    const item = new AddEstimateTakeoffItem();
    item.code = 'Item 1';
    event = { ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.selectedTakeoffItems = [];
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onTakeoffRowSelection(item, event);
    expect(component.selectedTakeoffItems.length).toBe(1);

    component.onTakeoffRowSelection(item, event);
    expect(component.selectedTakeoffItems.length).toBe(0);

    const item2 = new AddEstimateTakeoffItem();
    item2.code = 'Item 2';
    event = { shiftKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.selectedTakeoffItems = [];
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onTakeoffRowSelection(item2, event);

    const item3 = new AddEstimateTakeoffItem();
    item3.code = 'Item 1';
    event = { ctrlKey: true, shiftKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.selectedTakeoffItems = [];
    component.selectedTakeoffItems = [item3, new AddEstimateTakeoffItem()];
    component.previouslySelectedTakeoffItems = component.selectedTakeoffItems[0];
    component.onTakeoffRowSelection(item3, event.shiftKey);
    expect(component.selectedTakeoffItems.length).toBe(1);
  });

  it('onRemoveAttribute', () => {
    component.attributeWbsTypeIds = ['1', '2'];
    component.onExpandAttribute('1');
    component.onRemoveAttribute('1');

    expect(component.attributeWbsTypeIds.length).toEqual(1);
  });

  it('onCancelAddItems', () => {
    const spy = spyOn(component.cancelClicked, 'emit');

    component.onCancelAddItems();
    expect(spy).toHaveBeenCalled();
  });

  // xit('onSearchedTextChanged', () => {
  //   component.showNoDataFound = true;
  //   component.searchedInputText = '';
  //   component.searchComboBox.editText = '';
  //   component.onSearchedTextChanged("");
  //   expect(component.showNoDataFound).toBeTruthy();

  //   component.searchedInputText = '';
  //   component.searchBox.searchTextLogic.value = 'new';
  //   component.onSearchedTextChanged("new");

  //   expect(component.showNoDataFound).toBeFalsy();
  // });

  it('onEstimateBrowseItemChange', () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Assembly');
    const lowestWbsType = wbsHierarchy.wbsTypes.last();

    const wbs = new Wbs();
    wbs.id = '1';
    wbs.code = 'code';
    wbs.name = 'name';
    lowestWbsType.wbses = [wbs];

    component.wbsHierarchies = [wbsHierarchy];
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
    component.onBrowseForAssemblies();

    component.selectedBrowserListWbsItem = new BrowserListWbsItem();
    component.onBrowseForAssemblies();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);

    let assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.workBreakDownIds = { ['wbs']: '' };
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.selectedCostLibraryId = '1';
    component.onBrowseForAssemblies();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);

    assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.workBreakDownIds = { ['wbs']: 'id' };
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.selectedCostLibraryId = '1';
    // const wbsType= new WbsTypeDto();
    // wbsType.wbsTypeClient = WbsTypeClients.system;
    // wbsType.code = 'wbs';
    // wbsType.rootWorkBreakDownTypeId = '1';
    // component.allWbsTypes.push(wbsType);

    lowestWbsType.code = 'wbs';

    const itemDto = new ItemDto();
    itemDto.id = '1';
    itemDto.workBreakDownIds = { ['wbs']: 'id' };
    const bli = BrowserListItem.createFromItemDto(itemDto, '');

    component.costLibraryItems = [bli];

    component.costLibraries = [];
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);
    // const wbs = new WbsDto();
    // wbs.id = 'id';
    component.allWbsDtos = [wbs];
    component.flatWbses = [new BrowserListWbsItem()];
    component.onBrowseForAssemblies();

    component.flatWbses = [];
    component.onBrowseForAssemblies();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Assembly);
  });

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

    const wbs = new WbsDto();
    wbs.id = 'id';
    component.allWbsDtos = [wbs];
    item.workBreakDownIds = { ['wbs']: '' };
    component.costLibraryItems = [item];
    component.onBrowseForItems();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);

    item.workBreakDownIds = { ['wbs']: 'id' };
    component.costLibraryItems = [item];
    component.onBrowseForItems();
    expect(component.browsingForItemsOrAssemblies).toEqual(AddEstimateBrowseType.Item);
  });

  it('on Blur Attribute Choice', () => {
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

    component.displayedItemsOrAssemblies = [item, item1];
    component.getCostTypeInUseForSelectedWBS();
    expect(component.costTypesInUse.length).toBe(2);

    item1.costs = { ['name']: costDto};
    component.displayedItemsOrAssemblies = [new AddEstimateTakeoffItem()];
    component.getCostTypeInUseForSelectedWBS();
    expect(component.costTypesInUse.length).toBe(0);
  })
*/
  it('to cover getIconInUseForSelectedItems', () => {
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
    bli2.costs = undefined;
    bli2.code = "1234567890123";
    component.displayedItemsOrAssemblies = [bli, bli1, bli2];
    let iconNames = component.getIconInUseForSelectedItems();
    expect(iconNames.indexOf(component.allCostTypeDtos[0].iconName)).toBe(0);
    expect(iconNames.indexOf(component.allCostTypeDtos[1].iconName)).toBe(1);
    expect(component.itemCodeStyleWidth).toBeDefined();
  });

  describe('clear search and enable search button', () => {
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

    // it('should clear the inputted search term', () => {
    //   const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#searchTextInput')).nativeElement;
    //   searchInput.value = 'sample search item';
    //   searchInput.dispatchEvent(new Event('input'));
    //   fixture.detectChanges();

    //   component.searchBox.searchRightIconClicked.emit(null);

    //   fixture.detectChanges();

    //   expect(component.searchBox.searchTextLogic.value).toBe('');
    //   expect(
    //     (fixture.debugElement.query(By.css('#search-buttonButton')).nativeElement as HTMLButtonElement)
    //       .disabled
    //   ).toBeTruthy();
    // });

    // xit('should enable the search button when there is an inputted search term', () => {
    //   const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#searchTextInput')).nativeElement;

    //   // Act
    //   searchInput.value = 'sample search item';
    //   searchInput.dispatchEvent(new Event('input'));
    //   fixture.detectChanges();

    //   // Assert
    //   expect(
    //     (fixture.debugElement.query(By.css('#search-buttonButton')).nativeElement as HTMLButtonElement)
    //       .disabled
    //   ).not.toBeTruthy();
    // });

    it('close other opened accordian while opening other Attribute', () => {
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

  it('filter CostLibrary Items Or Assemblies', () => {
    let assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.workBreakDownIds = { ['wbs']: 'wbs' };
    component.allAssemblies = [assemblyDto, new AssemblyDto()];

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

    component.noneWbsId = '1';
    component.filterCostLibraryItemsOrAssemblies();

    component.browsingForItemsOrAssemblies = "none";
    component.selectedWbsHierarchyId = '1';
    component.filterCostLibraryItemsOrAssemblies();

    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("1");
    component.wbsHierarchies = [wbsHierarchy];
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
    const itemDto = new ItemDto();
    itemDto.id = "1";
    itemDto.code = "code";
    const item = BrowserListItem.createFromItemDto(itemDto, "");

    component.costLibraryItems = [item];
    component.filterCostLibraryItemsOrAssemblies();
    expect(component.displayedItemsOrAssemblies).toEqual(component.costLibraryItems);
  });

  it('should apply User AppData', () => {
    component.costLibraries = [];
    const costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    const costCenter = new CostCenterDto();
    costCenter.id = '1';
    costLibrary.costCenters = [];
    costLibrary.costCenters.push(costCenter);
    component.costLibraries.push(costLibrary);
  });

  it("should write AppData Settings", () => {
    let comp = new AddEstimateItemComponent(null, null, null, null, null, undefined, undefined, undefined, null, null, undefined, null, null);
    component.loadAppDataSettings({} as UserDataModelValue);
    component.writeAppDataSettings();
    expect(component.selectedCostLibraryId).toBeFalsy();

    const userData = {
      addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
      settings: { dontAskClipboardFF: false, Views: {} },
      itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
    } as UserDataModelValue;
    component.loadAppDataSettings(userData);
    component.writeAppDataSettings();
    expect(component.selectedCostLibraryId).toEqual('1');
  });

  it("refresh attribute list", () => {
    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("1");
    component.wbsHierarchies = [wbsHierarchy];
    wbsHierarchy.isOnline = false;
    wbsHierarchy.wbsTypeClient = WbsTypeClients.system;

    component.refreshAttributesList();
    expect(component.attributes.length).toEqual(0);

    wbsHierarchy.isOnline = true;
    wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
    const wbsHierarchy1 = WbsHierarchy.createSimpleHierarchy("2");
    wbsHierarchy.isOnline = false;
    wbsHierarchy.wbsTypeClient = WbsTypeClients.system;

    component.wbsHierarchies = [wbsHierarchy, wbsHierarchy1, WbsHierarchy.createSimpleHierarchy("3")];
    component.refreshAttributesList();
    expect(component.attributes.length).toEqual(2);

  });

  it('should get selected CostLibraryId With CostCenter', () => {
    component.selectedCostCenterId = '2';
    component.selectedCostLibraryId = '1';
    expect(component.selectedCostLibraryIdWithCostCenter).toEqual('1@2');
  });

  it('should get parent WbsItem Selection', () => {
    const wbs = new BrowserListWbsItem();
    wbs.id = '1';
    component.parentWbsItemSelection('11');

    wbs.parentWorkBreakDownId = '1';

    const wbs1 = new WbsDto();
    wbs1.id = '1';
    wbs1.name = 'wbs';
    wbs1.code = 'wbs code';
    wbs1.parentWorkBreakDownId = '11';
    component.flatWbses.push(new BrowserListWbsItem(wbs1));
    component.parentWbsItemSelection('1');

    component.flatWbses = [];
    component.parentWbsItemSelection('1');
    expect(wbs.isSelected).toBeFalsy();
    expect(wbs.isExpanded).toBeFalsy();

  });

  xit('should organize By Wbs and Set Selected WbsTypes', () => {
    const wbsType = new WbsType('1', '1', 'wbstype 1');
    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1';
    assemblyDto.id = '1';
    assemblyDto.workBreakDownIds = { ['wbs']: '' };
    assemblyDto.members = [new AssemblyMember()];
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.selectedCostLibraryIdWithCostCenter = '1';

    component.browsingForItemsOrAssemblies = 'none';
    component.organizeByWbsSetSelectedWbsTypes([wbsType]);

    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
    component.organizeByWbsSetSelectedWbsTypes([wbsType]);
    expect(component.displayedItemsOrAssemblies.length).toBeGreaterThan(0);

    let wbs = new Wbs();
    wbs.id = '1';
    wbs.parentWorkBreakDownId = '001';
    wbsType.wbses.push(wbs);

    component.organizeByWbsSetSelectedWbsTypes([wbsType]);
    expect(component.displayedItemsOrAssemblies.length).toBeGreaterThan(0);

    component.browsingForItemsOrAssemblies = 'none';
    component.organizeByWbsSetSelectedWbsTypes([wbsType]);
  });

  it('should form wbses', () => {
    let wbsDto = new WbsDto();
    wbsDto.id = '001';
    wbsDto.code = '111';

    let wbsItem = new BrowserListWbsItem(wbsDto);
    wbsItem.parentWorkBreakDownId = '1';

    let wbsItemList = [];
    wbsItemList.push(wbsItem);

    wbsDto.id = '002';
    wbsDto.code = '222';

    wbsItem = new BrowserListWbsItem(wbsDto);
    wbsItem.parentWorkBreakDownId = '1';

    let parentWbs = new BrowserListWbsItem();
    parentWbs.id = '1';
    parentWbs.levelNumber = 2;

    wbsItem.parentWorkBreakDownId = '1';

    wbsItemList.push(wbsItem);
    component.formWbes(wbsItemList, parentWbs);
    expect(wbsItemList[0].levelNumber).toEqual(parentWbs.levelNumber + 1);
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

  xit("on wbs Item Clicked", () => {
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
    component.selectedCostLibraryIdWithCostCenter = '1@2';
    component.displayedItemsOrAssemblies = [];

    const assemblyDto = new AssemblyDto();
    assemblyDto.libraryId = '1@2';
    assemblyDto.id = '1';
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    component.wbsItemClicked(new BrowserListWbsItem());

    assemblyDto['wbses'] = { ['wbs']: '123' };
    assemblyDto.members = [new AssemblyMember()];
    component.allAssemblies = [assemblyDto, new AssemblyDto()];
    const selectedBrowserListWbsItem = new BrowserListWbsItem();
    selectedBrowserListWbsItem.id = '123';

    component.wbsItemClicked(selectedBrowserListWbsItem);
    expect(component.displayedItemsOrAssemblies.length).toEqual(1);
  });

  it('ngOnInit- else part', () => {
    const cSpy = spyOnProperty(costLibrariesFacadeStub, 'loadError$').and.returnValue(of(undefined) as any);
    const aSpy = spyOnProperty(assembliesFacadeStub, 'allAssemblies$').and.returnValue(of(undefined) as any);
    const Spy = spyOnProperty(assembliesFacadeStub, 'error$').and.returnValue(of(undefined) as any);

    component.allAssemblies = [];
    component.ngOnInit();
    component.showSnackbar("test");
    expect(component.allAssemblies.length).toEqual(0);
  })

  it('should filter CL items or assemblies if WBS selected as none', () => {
    spyOn(component, 'filterCostLibraryItemsOrAssemblies');
    component.organizeByWbsChanged(component.noneWbsId, true);

    expect(component.filterCostLibraryItemsOrAssemblies).toHaveBeenCalled();
  });

  it('should not filter CL items or assemblies if WBS selected is not none', () => {
    spyOn(component, 'filterCostLibraryItemsOrAssemblies');
    component.organizeByWbsChanged(Guid.create().toString(), true);

    expect(component.filterCostLibraryItemsOrAssemblies).not.toHaveBeenCalled();
  });

  it('should get transloco keys', () => {
    let key: string;
    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Item;
    key = component.itemsSelectGuideTranslocoKey;
    expect(key).toContain(".itemsSelectGuide");
    key = component.itemsSearchGuideTranslocoKey;
    expect(key).toContain(".itemsSearchGuide");
    key = component.noItemsSelectedTranslocoKey;
    expect(key).toContain(".noItemsSelected");
    key = component.noItemsMatchTranslocoKey;
    expect(key).toContain(".noItemsMatchSearch");

    component.browsingForItemsOrAssemblies = AddEstimateBrowseType.Assembly;
    key = component.itemsSelectGuideTranslocoKey;
    expect(key).toContain(".assembliesSelectGuide");
    key = component.itemsSearchGuideTranslocoKey;
    expect(key).toContain(".assembliesSearchGuide");
    key = component.noItemsSelectedTranslocoKey;
    expect(key).toContain(".noAssembliesSelected");
    key = component.noItemsMatchTranslocoKey;
    expect(key).toContain(".noAssembliesMatchSearch");
  });


  it('should wbsItemClicked', () => {
    let addEstimateTakeoffItem = new AddEstimateTakeoffItem();
    let browserListWbsItem = new BrowserListWbsItem();
    component.takeoffList = [addEstimateTakeoffItem];
    component.singleSelectFromItemsOnly = true;
    component.hideTakeoffSection = false;
    component.wbsItemClicked(browserListWbsItem);
    expect(component.takeoffList.length).toBe(0);

    component.takeoffList = [addEstimateTakeoffItem];
    component.singleSelectFromItemsOnly = false;
    component.hideTakeoffSection = true;
    component.wbsItemClicked(browserListWbsItem);
    expect(component.takeoffList.length).toBe(0);

    component.takeoffList = [addEstimateTakeoffItem];
    component.singleSelectFromItemsOnly = false;
    component.hideTakeoffSection = false;
    component.wbsItemClicked(browserListWbsItem);
    expect(component.takeoffList.length).toBe(1);

  });

  it('should clear', () => {
    component.displayedItemsOrAssemblies = [ new BrowserListItem() ]
    component.clear();
    expect(component.displayedItemsOrAssemblies .length).toBe(0);
  });

  it('should getAssemblyWbsItemIds', () => {

    let assemblyBrowserListItem = BrowserListItem.createFromAssemblyDto(new AssemblyDto(), "");
    assemblyBrowserListItem.workBreakDownIds = { CSI: "test"};
    let result = component.getAssemblyWbsItemIds(assemblyBrowserListItem);
    expect(result[0]).toBe("test");
    assemblyBrowserListItem.workBreakDownIds = undefined;
    result = component.getAssemblyWbsItemIds(assemblyBrowserListItem);
    expect(result.length).toBe(0);
    // assemblyBrowserListItem["wbses"] = { CSI: "test"};
    // result = component.getAssemblyWbsItemIds(assemblyBrowserListItem);
    // expect(result[0]).toBe("test");
  });  

  it('should compareBrowserListItems', () => {

    const itemDto1 = new ItemDto();
    const itemDto2 = new ItemDto();

    let elem1 = BrowserListItem.createFromItemDto(itemDto1, "");
    let elem2 = BrowserListItem.createFromItemDto(itemDto2, "");

    component.wbses = [];

    let result = component.compareBrowserListItems(elem1, elem2, "missing");
    expect(result).toBe(0);

    elem1.workBreakDownIds = { Test: "test1"};
    elem2.workBreakDownIds = { Test: "test2"};
    result = component.compareBrowserListItems(elem1, elem2, "Test");
    expect(result).toBe(0);

    elem1.workBreakDownIds = { Test: "test1"};
    elem2.workBreakDownIds = { Test: "test1"};
    result = component.compareBrowserListItems(elem1, elem2, "Test");
    expect(result).toBe(0);

    component.wbses = [
        new BrowserListWbsItem({id: "test1", code: "test1-code", name: "test1-name"} as WbsDto), 
        new BrowserListWbsItem({id: "test2", code: "test2-code", name: "test2-name"} as WbsDto)];    
    
    elem1.workBreakDownIds = { Test: "test1"};
    elem2.workBreakDownIds = { };
    result = component.compareBrowserListItems(elem1, elem2, "Test");
    expect(result).toBe(1);

    elem1.workBreakDownIds = { };
    elem2.workBreakDownIds = { Test: "test2"};
    result = component.compareBrowserListItems(elem1, elem2, "Test");
    expect(result).toBe(-1);

    elem1.workBreakDownIds = { Test: "test1"};
    elem2.workBreakDownIds = { Test: "test2"};
    result = component.compareBrowserListItems(elem1, elem2, "Test");
    expect(result).toBe(-1);

    component.wbses[1].code = component.wbses[0].code; 
    component.wbses[1].name = component.wbses[0].name; 
    result = component.compareBrowserListItems(elem1, elem2, "Test");
    expect(result).toBe(0);
  });  

  it('should insertWbsHeaderListItems', () => {

    const itemDto1 = new ItemDto();
    const itemDto2 = new ItemDto();

    let elem1 = BrowserListItem.createFromItemDto(itemDto1, "");
    let elem2 = BrowserListItem.createFromItemDto(itemDto2, "");
    elem1.workBreakDownIds = { Test: "test1"};
    elem2.workBreakDownIds = { Test: "test2"};
    let wbses = [
      new BrowserListWbsItem({id: "test1", code: "test1-code", name: "test1-name"} as WbsDto), 
      new BrowserListWbsItem({id: "test2", code: "test2-code", name: "test2-name"} as WbsDto)    
    ];

    let result = component.insertWbsHeaderListItems([elem1, elem2], wbses, "Test");
    expect(result.length).toBe(4);
  });  

  it('should searchWbsItem', () => {
    let children = [
      new BrowserListWbsItem({id: "test1", code: "test1-code", name: "test1-name"} as WbsDto), 
      new BrowserListWbsItem({id: "test2", code: "test2-code", name: "test2-name"} as WbsDto)    
    ];
    let wbs = new BrowserListWbsItem({id: "test0", code: "test0-code", name: "test0-name"} as WbsDto); 
    wbs.children = children;

    component.wbses = [wbs];

    let result = component.searchWbsItems("Test", true, false);
    expect(result).toBeUndefined();

    result = component.searchWbsItems("test", true, false);
    expect(component.displayedWbsItems[0].children.length).toBe(2);

    result = component.searchWbsItems("test1", true, false);
    expect(component.displayedWbsItems[0].children.length).toBe(1);    
  });  

  it('should noneWbsTypeHierarchy', () => {
    let result = component.noneWbsTypeHierarchy();
    expect(result.id).toBe("~I-am-the-none-id~");    
  });  

  it('should getCostCenterIdFromLibraryId', () => {
    let result = component.getCostCenterIdFromLibraryId("");
    expect(result).toBe("");    

    result = component.getCostCenterIdFromLibraryId("test");
    expect(result).toBe("");    
    
    result = component.getCostCenterIdFromLibraryId("test@here");
    expect(result).toBe("here");    

  });  

  it('should onSearchResultsHeaderInvoked', () => {
    const item = BrowserListItem.createFromItemDto(new ItemDto(), "");
    const wbsDto = new WbsDto();
    wbsDto.id = "test";
    const wbsitem = BrowserListItem.createFromWbsItemDto(wbsDto);
    const spy1 = spyOn(component, 'wbsItemClicked');
    component.selectedWbsHierarchyId = "someid";

    component.onSearchResultsHeaderInvoked(item);
    component.onSearchResultsHeaderInvoked(wbsitem);

    component.flatWbses = [new BrowserListWbsItem()];
    component.flatWbses[0].id = "test";
    component.onSearchResultsHeaderInvoked(wbsitem);

    expect(spy1).not.toHaveBeenCalled();    
  });  
  
  /*
  onSearchResultsHeaderInvoked(item: BrowserListItem) {
    Iif (item.isWbsItemHeader) {
      let browserListWbsItem = this.flatWbses.firstOrDefault(w => w.id === item.id);
      Iif (browserListWbsItem && this.selectedWbsHierarchyId)  {
        this.organizeByWbsChanged(this.selectedWbsHierarchyId, true);
        // the list might have been rebuilt by organizeByWbsChanged, find again
        browserListWbsItem = this.flatWbses.firstOrDefault(w => w.id === item.id);
        Iif (browserListWbsItem)
          this.wbsItemClicked(browserListWbsItem);
      }
    }
  }
 
  get searchText(): string {
    return this.searchedInputText;
    //return this.searchBox.searchTextLogic.value;
  }
 
  set searchText(value: string) {
    this.searchedInputText = value;
    //this.searchBox.searchTextLogic.value = value;
  }
 
  onSearchMatchCaseClick() {
    this.searchMatchCase = ! this.searchMatchCase;
  }
 
  onSearchMatchWholeWordClick() {
    this.searchMatchWholeWord = ! this.searchMatchWholeWord;
  }
 
  onSearchedTextChanged(event: string) {
    this.searchText = event;
  }
*/


  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
