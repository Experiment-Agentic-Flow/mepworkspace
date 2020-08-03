import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { Key } from '@grapecity/wijmo';
import { of } from 'rxjs';
import * as $ from 'jquery';

import { AddEstimateItemComponent } from './add-estimate-item.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

import { RouterTestingModule } from '@angular/router/testing';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';

import {
  CostLibrariesFacade,
  SystemwbsesFacade,
  CostLibraryService,
  TwinePersistConfigService,
  WbsTypeService,
  FeatureFacade,
  WbsService,
  CostLibraryDto, ItemDto, LibraryDataDto, WbsDto, WbsTypeDto
} from '@hcworkspace/twine-persist';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

import { AddEstimateWbsItem, AddEstimateTakeOffItem } from '../../models/estimate-model';
import { Attribute } from './attributes/models/attribute';
import { AttributeComponent } from './attributes/attribute/attribute.component';

describe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  beforeEach(async(() => {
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

    const costLibraryServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      }
    };

    const costLibrariesFacadeStub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      updateCostLibrary: () => {},
      deleteCostLibrary: () => {},
      loadAll() {},
      costLibrariesWithCostCenters: () => {}
    };

    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({});
      },
      saveUserAppSettings: () => {}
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
      }
    };

    const featureFacadeStub = <any>{
      get featureFlagData$() {
        return of({});
      }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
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
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check keypress', () => {
    let event = { keyCode: Key.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    let index: number;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = { keyCode: Key.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = { keyCode: Key.Up, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = {
      keyCode: Key.Up,
      ctrlKey: true,
      shiftKey: true,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    component.selectedCostLibraryItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
    component.previouslySelected = component.selectedCostLibraryItems[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), 2);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = { keyCode: Key.Up, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
    component.previouslySelected = component.selectedCostLibraryItems[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), 2);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = { keyCode: Key.Up, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
    component.previouslySelected = component.selectedCostLibraryItems[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), 2);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = {
      keyCode: Key.Down,
      ctrlKey: true,
      shiftKey: true,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as KeyboardEvent;
    component.selectedCostLibraryItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
    component.previouslySelected = component.selectedCostLibraryItems[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), 0);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();

    event = { keyCode: Key.Down, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
    component.previouslySelected = component.selectedCostLibraryItems[0];
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), 0);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check onkeypress1', () => {
    component.onKeyAddAttributes({ keyCode: Key.Enter } as KeyboardEvent);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();

    component.onKeyAddAttributes({ keyCode: Key.Space } as KeyboardEvent);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();
  });

  // Build server gives: An error was thrown in afterAll
  // build	21-Feb-2020 03:10:47	  Uncaught TypeError: Cannot read property 'length' of undefined thrown
  it('should check onKeypress2', () => {
    component.onKeyAddAttributes({ keyCode: Key.Up } as KeyboardEvent);
    component.onAddAttributes();
    expect(component.onAddAttributes).toBeTruthy();
    fixture.detectChanges();
  });

  it('should check additemtotakeoff', () => {
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';

    component.takeOffList = [];
    let item = new AddEstimateTakeOffItem();
    item.code = 'Item 1';
    component.divTakeOffList = undefined;
    component.addItemToTakeOff([item]);
    expect(component.takeOffList.length).toBe(1);
    expect(component.takeOffList[0].code).toBe('Wbs 1:Item 1');
    fixture.detectChanges();

    let item1 = new AddEstimateTakeOffItem();
    item1.code = 'Item 2';
    item1.divElement = { nativeElement: 'div' } as ElementRef;
    component.divTakeOffList = { nativeElement: undefined } as ElementRef;
    component.addItemToTakeOff([item1]);
    expect(component.takeOffList.length).toBe(2);
    expect(component.takeOffList[1].code).toBe('Wbs 1:Item 2');
    fixture.detectChanges();

    let item2 = new AddEstimateTakeOffItem();
    item2.code = 'Item 3';
    item2.divElement = { nativeElement: 'div' } as ElementRef;
    component.divTakeOffList = { nativeElement: undefined } as ElementRef;
    component.addItemToTakeOff([item2]);
    component.onKeyDownSelectedTakeOffItems({ keyCode: Key.Up } as KeyboardEvent, 2);
    expect(component.takeOffList[0].divElement).toBeDefined();
    fixture.detectChanges();

    component.onKeyDownSelectedTakeOffItems({ keyCode: Key.Down } as KeyboardEvent, 1);
    expect(component.takeOffList[1].divElement).toBeDefined();
    fixture.detectChanges();

    let item3 = new AddEstimateTakeOffItem();
    item3.code = 'Item 4';
    item3.divElement = { nativeElement: 'div' } as ElementRef;
    component.divTakeOffList = { nativeElement: 'div' } as ElementRef;
    component.addItemToTakeOff([item3]);
    component.getRemovedTakeOffItem(component.takeOffList[0]);
    expect(component.takeOffList.length).toBe(3);
    fixture.detectChanges();

    component.getRemovedTakeOffItem(undefined);
    expect(component.takeOffList.length).toBe(3);
    fixture.detectChanges();

    component.takeOffList = [];
    component.onKeyDownSelectedTakeOffItems({ keyCode: Key.Up } as KeyboardEvent, 0);
    expect(component.takeOffList.length).toBe(0);
    fixture.detectChanges();

    component.takeOffList = [];
    component.onKeyDownSelectedTakeOffItems({ keyCode: Key.Down } as KeyboardEvent, 0);
    expect(component.takeOffList.length).toBe(0);
    fixture.detectChanges();

    // Include this to increase test coverage
    let estimateItem = item3.toEstimateItem('test');
    expect(estimateItem).toBeDefined();
    expect(estimateItem.id).toBeDefined();
    expect(estimateItem.estimateId).toBe('test');
    expect(estimateItem.costLibraryItemId).toBe(item3.id);
  });

  it('should check estimateCostLibraryChanged and estimateWbsChanged', () => {
    component.allTopWbsTypes = [];
    component.costLibraries = [];

    let systemWbsesFacadeStub = TestBed.get(SystemwbsesFacade);
    let selectWbsTypes = spyOn(systemWbsesFacadeStub, 'selectWbsTypes');
    let costLibrary = { id: '1', workBreakdownTypeIds: ['1'] } as CostLibraryDto;
    component.costLibraries.push(costLibrary);

    let wbsType = new WbsTypeDto();
    wbsType.id = '1';
    wbsType.rootWorkBreakDownTypeId = '2';
    wbsType.isOnline = true;
    component.allTopWbsTypes.push(wbsType);
    component.wbsTypes = [];
    component.estimateCostLibraryChanged('1@2');
    expect(component.addEstimateItemUserAppData.selectedWbsTypeId).toBe('1');
    expect(selectWbsTypes).toHaveBeenCalledWith('2');

    //estimateWbsChanged
    component.estimateWbsChanged(undefined);
    expect(component.addEstimateItemUserAppData.selectedWbsTypeId).toBe(undefined);
    component.clear();
    component.initialize();
    // spyOn(document, 'getElementById').and.callFake(arg =>{
    //   if(arg === 'addEstimateItemCostLibrariesButton'){
    //     return undefined;
    //   }
    // });
    // component.initialize();
    component.addEstimateItemUserAppData.selectedWbsTypeId = '1';
    component.estimateWbsChanged('1', true);
    expect(component.addEstimateItemUserAppData.selectedWbsTypeId).toBe('1');
    fixture.detectChanges();

    component.addEstimateItemUserAppData.selectedWbsTypeId = '1';
    component.estimateWbsChanged('1', false);
    expect(component.addEstimateItemUserAppData.selectedWbsTypeId).toBe('1');
  });

  it('should check ngOnInit - AllCostLibraries and AllSystemWbses', () => {
    let costLibraryFacade = TestBed.get(CostLibrariesFacade);
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let costLibraries = [
      { id: '1@3', isOnline: true, name: 'CL 2', isDefault: true, workBreakdownTypeIds: ['1', '2'] } as CostLibraryDto,
      { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibraryDto
    ];
    let wbses = [];
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.isOnline = true;
    wbses.push(wbs);

    wbs = new WbsTypeDto();
    wbs.id = '2';
    wbs.isOnline = true;
    wbses.push(wbs);

    spyOnProperty(costLibraryFacade, 'allCostlibraries$', 'get').and.returnValue(of(costLibraries));
    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));
    component.loaded = true;
    component.ngOnInit();
    expect(component.costLibraries.length).toBe(2);
    expect(component.allTopWbsTypes.length).toBe(2);
    component.wbsTypes = [];

    component.estimateCostLibraryChanged(costLibraries[1].id);
    fixture.detectChanges();

    component.addEstimateItemUserAppData.selectedCostLibraryId = '1';
    component.estimateCostLibraryChanged(costLibraries[0].id);

    component.costLibraries = costLibraries;
    component.addEstimateItemUserAppData.selectedCostLibraryId = '4';
    component.estimateCostLibraryChanged('3@5');

    component.costLibraries = costLibraries;
    component.addEstimateItemUserAppData.selectedCostLibraryId = '3';
    component.allTopWbsTypes = [];
    let wbsType = new WbsTypeDto();
    wbsType.id = '3';
    wbsType.rootWorkBreakDownTypeId = '2';
    component.allTopWbsTypes.push(wbsType);
    component.estimateCostLibraryChanged('1@6');
    expect(costLibraries[1].workBreakdownTypeIds[0]).not.toEqual(component.allTopWbsTypes[0].id);
  });

  it('should check ngOnInit - GetSelectedWbsTypes', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let wbses = [];
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.parentWorkBreakDownTypeId = '1';
    wbs.order = 1;
    wbs.wbses = [new WbsDto()];
    wbs.wbses[0].id = '1';
    wbses.push(wbs);

    let wbs1 = new WbsTypeDto();
    wbs1.id = '2';
    wbs1.order = 2;
    wbs1.parentWorkBreakDownTypeId = '2';
    wbs1.wbses = [new WbsDto()];
    wbs1.wbses[0].id = '2';
    wbs1.wbses[0].parentWorkBreakDownId = '1';
    wbses.push(wbs1);

    let wbs2 = new WbsTypeDto();
    wbs2.id = '3';
    wbs2.order = 3;
    wbs2.parentWorkBreakDownTypeId = '3';
    wbs2.wbses = [new WbsDto()];
    wbs2.wbses[0].id = '3';
    wbs2.wbses[0].parentWorkBreakDownId = '2';
    wbses.push(wbs2);

    spyOnProperty(systemWbsesFacade, 'getSelectedWbsTypes$', 'get').and.returnValue(of(wbses));
    component.ngOnInit();
    expect(component.flatWbses.length).toBe(3);
    expect(component.wbses.length).toBe(1);
    expect(component.wbses[0].id).toBe('1');
    expect(component.wbses[0].children.length).toBe(1);
    expect(component.wbses[0].children[0].id).toBe('2');
    expect(component.wbses[0].children[0].children.length).toBe(1);
    expect(component.wbses[0].children[0].children[0].id).toBe('3');
    fixture.detectChanges();

    component.parentWbsItemSelection('4');
    expect(wbses[2].id).not.toBe('4');
    fixture.detectChanges();

    component.parentWbsItemSelection('3');
    expect(wbses[2].id).toBe('3');
  });

  // all the expectations have already been commented out
  xit('should check ngOnInit - AddEstimateItem.wbsItem', () => {
    let wbsItem = new AddEstimateWbsItem();
    wbsItem.id = '1';
    wbsItem.parentWorkBreakDownId = '12';
    component.costLibraryItems = [
      new AddEstimateTakeOffItem(),
      new AddEstimateTakeOffItem(),
      new AddEstimateTakeOffItem()
    ];
    component.costLibraryItems[0].id = '1';
    component.costLibraryItems[0].workBreakDownIds = { '1': '1' };
    component.costLibraryItems[1].id = '2';
    component.costLibraryItems[1].workBreakDownIds = { '2': '2' };
    component.costLibraryItems[2].id = '3';
    component.costLibraryItems[2].workBreakDownIds = { '1': '1', '2': '2' };

    component.selectedParentEstimateWbsItems = [new AddEstimateWbsItem()];
    component.selectedParentEstimateWbsItems[0].isSelected = false;
    AddEstimateWbsItem.wbsItem.next(wbsItem);
    // fixture.detectChanges();
    // expect(component.selectedCostLibraryItems.length).toBe(2);
    // expect(component.selectedCostLibraryItems[0].item.id).toBe('1');
    // expect(component.selectedCostLibraryItems[1].item.id).toBe('3');
    let wbsItem1 = new AddEstimateWbsItem();
    wbsItem1.id = '2';
    AddEstimateWbsItem.wbsItem.next(wbsItem1);
    // fixture.detectChanges();
    // expect(component.selectedCostLibraryItems.length).toBe(2);
    // expect(component.selectedCostLibraryItems[0].item.id).toBe('2');
    // expect(component.selectedCostLibraryItems[1].item.id).toBe('3');
  });
  it('should Add Item to takeoff on cost library Double click', () => {
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';

    component.takeOffList = [];
    let item = new AddEstimateTakeOffItem();
    item.code = 'Item 1';
    component.divTakeOffList = undefined;
    component.addItemToTakeOffOnDoubleClick(item);
    expect(component.takeOffList.length).toBe(1);
    expect(component.takeOffList[0].code).toBe('Wbs 1:Item 1');
  });
  it('should Add Item to Takeoff list on drag and dropping an item from cost library pane', () => {
    let item = new AddEstimateTakeOffItem();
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
    expect(component.takeOffList.length).toBe(1);
    expect(component.takeOffList[0].code).toBe('Item 1');
  });
  it('should allow multiple selection and Add Item to Takeoff list on drag and dropping the list from cost library pane', () => {
    let event = { keyCode: Key.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    let index: number;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.takeOffList = [];
    component.selectedEstimateWbsItem = new AddEstimateWbsItem();
    component.selectedEstimateWbsItem.code = 'Wbs 1';
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    //component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.takeOffList.length).toBe(1);
    fixture.detectChanges();

    event = { keyCode: Key.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    //component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.takeOffList.length).toBe(2);
    fixture.detectChanges();

    event = { keyCode: Key.Up, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.takeOffList.length).toBe(3);
    fixture.detectChanges();

    event = { keyCode: Key.Up, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressPreventDefault(event);
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    expect(component.takeOffList.length).toBe(4);
    fixture.detectChanges();

    event = { keyCode: Key.Down, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    expect(component.takeOffList.length).toBe(5);
    fixture.detectChanges();

    event = { keyCode: Key.Down, ctrlKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupSelectedItems(event, new AddEstimateTakeOffItem(), index);
    component.addItemToTakeOff([new AddEstimateTakeOffItem()]);
    expect(component.addItemToTakeOff).toBeTruthy();
    expect(component.takeOffList.length).toBe(6);
    fixture.detectChanges();

    let item = new AddEstimateTakeOffItem();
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
    expect(component.takeOffList.length).toBe(7);
    expect(component.takeOffList[6].code).toBe('Wbs 1:Item 1');

    let item2 = new AddEstimateTakeOffItem();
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
    expect(component.takeOffList.length).toBe(8);
    expect(component.takeOffList[7].code).toBe('Wbs 1:Item 2');

    let item3 = new AddEstimateTakeOffItem();
    item3.code = 'Item 1';
    event = { ctrlKey: true, shiftKey: true, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    component.selectedCostLibraryItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
    component.previouslySelected = component.selectedCostLibraryItems[0];
    component.onRowSelection(event.shiftKey, item3);
    expect(component.takeOffList.length).toBe(8);
  });

  it('clearSelection', () => {
    component.selectedIndexes = [new AddEstimateTakeOffItem()];
    component.clearSelection();
    expect(component.selectedIndexes).toEqual([]);
  });

  it('onAddTakeOffItems', () => {
    setupAttributes();
    component.attributes[0].included = true;
    component.takeOffList = [new AddEstimateTakeOffItem()];
    const spy2 = spyOn(component.okClicked, 'emit');

    component.onAddTakeOffItems();
    expect(spy2).toHaveBeenCalled();
    expect(component.attributeWbsTypeIds.length).toBe(1);
  });

  it('get all cost library items', () => {
    let library = new LibraryDataDto();
    let item = new ItemDto();
    item.code = '123';
    item.id = '123';
    item.description = 'test';
    library.id = '123';
    library.items = [];
    library.items.push(item);

    let costLibraryService = TestBed.get(CostLibraryService);
    spyOn(costLibraryService, 'getLibraryForSpreadsheet').and.returnValue(of(library));
    component.wbsTypes = [];
    component.estimateCostLibraryChanged('1');
    expect(library.items.length).toBeGreaterThan(0);
  });

  function setupAttributes() {
    //parent wbs type
    let wbsType = new WbsTypeDto();
    wbsType.id = '1';
    component.allWbsTypes = [];
    component.allWbsTypes.push(wbsType);
    component.allTopWbsTypes = [];
    component.allTopWbsTypes.push(wbsType);

    //child wbs type
    let wbsType2 = new WbsTypeDto();
    wbsType2.id = '2';
    wbsType2.parentWorkBreakDownTypeId = '1';
    component.allWbsTypes.push(wbsType2);

    //all wbs types
    let wbsTypes: WbsTypeDto[] = [];
    wbsTypes.push(wbsType);
    wbsTypes.push(wbsType2);

    //list of choices of parent wbs types for user to select from to use for attributing items being added to the estimate
    component.attributes.push(new Attribute(wbsType, wbsTypes));
  }

  it('should select attributes', () => {
    setupAttributes();

    //click on the first choice
    component.handleClickAttribute(0);

    expect(component.attributes[0].included).toBeTruthy();
  });

  it('should show selected attributes', () => {
    setupAttributes();
    component.attributeWbsTypeIds = ['1'];

    component.updateSelectedAttributes();
    expect(component.attributes.filter(at => at.included).length).toBe(1);
    expect(component.attributes[0].included).toBeTruthy();
  });

  it('should duplicate takeoff item', () => {
    expect(component.duplicateItemModal).toBeDefined();
    expect(component.numberConfig.minimumValue).toBe(1);
    expect($('#duplicateItem').hasClass('show')).toBeFalsy();

    let item = new AddEstimateTakeOffItem();
    component.takeOffList = [item];
    expect(component.takeOffList.length).toBe(1);

    component.getDuplicatedTakeOffItem(item);
    expect($('#duplicateItem').hasClass('show')).toBeTruthy();

    component.duplicateItemModal.onOk();
    expect(component.takeOffList.length).toBe(2);
    expect($('#duplicateItem').hasClass('show')).toBeFalsy();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
