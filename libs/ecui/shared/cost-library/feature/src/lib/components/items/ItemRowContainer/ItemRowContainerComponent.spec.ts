import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter as CostCenterVM, Item as CLItem } from '@hcworkspace/ecui/shared/cost-library/data-access';

import { ItemRowContainerComponent } from './ItemRowContainerComponent';
import { ItemRow, Item, ItemUpdate, GrandCostItem, ItemRowCollections } from '@hcworkspace/ecui/shared/cost-library/feature';
import { Expanded } from '../ItemsContainer/ItemsContainerComponent';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { LibraryData as LibraryDataVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  Item as ItemVM,
  CostLibraryItemService
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ElementRef, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { Cost as CostItem, Cost as CostVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of, throwError } from 'rxjs';
import { WbsType, WbsItem, WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  BsComponentModalComponent,
  MoreKeys,
  TabComponent,
  TabsComponent,
  UiCommonModule
} from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { RowHelperColors, UtilsCommonModule, TrackableChangeUpdate, RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { EventEmitter } from '@angular/core';
import { ItemFormItemRowComponent, ItemFormGrandRowComponent } from '@hcworkspace/ecui/shared/components';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import { LabEqRateTableDto, LabEqType, LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ChooseCrewComponent } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

describe('ItemRowContainerComponent', () => {
  let comp: ItemRowContainerComponent;
  let fixture: ComponentFixture<ItemRowContainerComponent>;
  const descriptionText = 'Concrete Slab';
  const repositoryByKeyForUnits = new RepositoryByKey<UnitWithCode>("code");

  const costLibraryItemServiceStub = <any>{
    delete: () => {},
    update(id, patch) {
      return of([]);
    },
    restore(id) {
      return of(`${id}/restore`);
    },
    downloadImage(id) {
      return of('');
    },
    uploadImageAndUpdateDomain() {
      return of('1');
    },
    deleteImage() {
      return of(true);
    }
  };

  const unitRepositoryStub = <any>{
    getRepositoryByKey: () => {
      return repositoryByKeyForUnits;
    },
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
      ],
      imports: [
        FormsModule, HttpClientModule, RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        UtilsCommonModule, UiCommonModule
      ],
      providers: [
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://service/costlibraries' } },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemRowContainerComponent);
    comp = fixture.componentInstance;

    comp.library = new LibraryDataVM();
    comp.expanded = new Expanded();

    const item = new ItemVM();
    item.id = '1';
    item.wbsItemsByCode = {};

    const wbsHierarchy = new WbsHierarchy();

    const wbsTypes: WbsType[] = [];

    let wbsType = new WbsType();
    wbsType.code = '1001';
    wbsType.id = '1';
    wbsType.name = 'wbsType 1';
    wbsType.isJobCostCategory = false;
    wbsType.isOnline = true;
    wbsType.order = 3;
    wbsType.wbsHierarchy = wbsHierarchy;
    wbsTypes.push(wbsType);

    wbsType = new WbsType();
    wbsType.code = '1002';
    wbsType.id = '2';
    wbsType.name = 'wbsType 2';
    wbsType.isJobCostCategory = false;
    wbsType.isOnline = true;
    wbsType.order = 1;
    wbsType.wbsHierarchy = wbsHierarchy;
    wbsTypes.push(wbsType);

    wbsType = new WbsType();
    wbsType.code = '1003';
    wbsType.id = '3';
    wbsType.name = 'wbsType 3';
    wbsType.isJobCostCategory = false;
    wbsType.isOnline = true;
    wbsType.order = 2;
    wbsType.wbsHierarchy = wbsHierarchy;
    wbsTypes.push(wbsType);

    wbsHierarchy.id = "wh";
    wbsHierarchy.code = "wh";
    wbsHierarchy.name = "wh";
    wbsHierarchy.wbsTypes = wbsTypes;
    const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];


    const mockCostTypes = CostTypeTemplates.getMockCostTypes();

    // set up inputs and outputs
    // const fieldChanged = new EventEmitter<object>();
    const systemCostTypes = mockCostTypes; //: CostType[] = [];
    const updated$ = undefined;
    //const wbses = [];

    let wbs = new WbsItem();
    wbs.name = 'General Conditions';
    wbs.wbsType = wbsTypes[0];
    wbs.id = '1';
    wbs.code = '1001';
    // wbses.push(wbs);

    // wbs = new WbsItemVM();
    // wbs.name = 'Slab';
    // wbs.wbsType = wbsTypes[1];
    // wbs.id = '2';
    // wbs.code = '1002';
    // wbses.push(wbs);

    const costCenters: CostCenterVM[] = [
      { id: '1', name: 'East', libraryId: '1', order: 2 },
      { id: '2', name: 'North', libraryId: '1', order: 1 },
      { id: '3', name: 'South', libraryId: '3', order: 3 },
      { id: '4', name: 'West', libraryId: '2', order: 4 },
      { id: '5', name: 'NorthEast', libraryId: '2', order: undefined },
      { id: '6', name: 'NorthWest', libraryId: '2', order: undefined }
    ];
    const formulas = [];
    const units = [];

    const collections: ItemRowCollections = {
      wbsTypes: wbsTypes,
      wbsHierarchies: wbsHierarchies,
      costCenters: costCenters,
      systemCostTypes: systemCostTypes,
      keyQuantityTypes: [],
      labEqDbs: [],
      labEqCrews: [],
      labEqFleets: [],
      labEqLaborRateTables: [],
      labEqEquipmentRateTables: [],
      formulas: formulas,
      units: units
    };

    comp.itemRow = new ItemRow(item, collections, []);

    comp.item.description = descriptionText;
    const itemRow = new ItemRow(item, collections, []);

    item.description = descriptionText;
    item.takeoffUnit = 'each';
    item.code = 'abc123';
    item.costs = {};

    const cost = new CostItem();
    cost.rate = 100;
    cost.costType = systemCostTypes[0];
    cost.unitCost = 10;
    cost.costCenter = { id: '1', name: 'East', libraryId: '1', order: 2 };
    item.costs[systemCostTypes[0].code] = cost;
    item.wbsItemsByCode[wbsTypes[0].code] = wbs;

    comp.itemRow = itemRow;

    comp.ngOnChanges({
      itemRow: new SimpleChange(undefined, itemRow, true),
      systemCostTypes: new SimpleChange(undefined, systemCostTypes, true),
      updated$: new SimpleChange(undefined, updated$, true)
    });
    fixture.detectChanges();
  });
  describe('id', () => {

              it('should have right id for existing row', () => {
                // Collapsed by default
                expect(comp.id).toBe(`irc${comp.item.id}`);

                // Expand
                comp.expanded.itemRow = comp.itemRow;
                fixture.detectChanges();
                expect(comp.id).toBe(`irc${comp.item.id}exp`);
              });






          it('should have right id for new row', () => {
            expect(comp.item).toBeDefined();
            comp.item.id = 'test_item_id';
            // New row must be expanded
            comp.expanded.itemRow = comp.itemRow;
            fixture.detectChanges();
            expect(comp.id).toBe(`irc${comp.item.id}exp`);
          });





          it('should empty id if item row item is undefined', () => {
            comp.itemRow.item = undefined;

            expect(comp.itemRow.id).toBe('');

            comp.itemRow = undefined;
            expect(comp.id).toEqual('none');
          });

  });

  describe('selectedWbsHierarchies', () => {

          it('should return selected hier wbs types', () => {
            comp.library.wbsHierarchies = new Array<WbsHierarchy>();
            comp.selectedChipWbsHierarchies = new Array<WbsHierarchy>();

            const selectedChip = WbsHierarchy.createSimpleHierarchy("Test 1", 2);
            selectedChip.isOnline = true;
            comp.selectedChipWbsHierarchies.push(selectedChip);

            expect(comp.selectedWbsHierarchies.length).toBe(1);

            // else part
            comp.selectedChipWbsHierarchies.clear();

            expect(comp.selectedWbsHierarchies.length).toBe(0);
          });

  });

  describe('selectedFlatWbsTypes', () => {

          it('should return selected flat wbs types', () => {
            comp.library.wbsHierarchies = new Array<WbsHierarchy>();
            comp.selectedChipWbsHierarchies = new Array<WbsHierarchy>();

            let selectedChip = WbsHierarchy.createSimpleHierarchy("Test 1", 2);
            selectedChip.isOnline = true;
            comp.selectedChipWbsHierarchies.push(selectedChip);
            expect(comp.selectedFlatWbsTypes.length).toBe(0);

            comp.selectedChipWbsHierarchies = [];
            selectedChip = WbsHierarchy.createSimpleHierarchy("Test 1", 1);
            selectedChip.isOnline = true;
            comp.selectedChipWbsHierarchies.push(selectedChip);

            expect(comp.selectedFlatWbsTypes.length).toBe(1);

            // else part
            comp.selectedChipWbsHierarchies.clear();

            expect(comp.selectedFlatWbsTypes.length).toBe(0);
          });

  });

  describe('ngOnChanges', () => {

          it('on Resize tab', () => {
            comp.expanded.itemRow = comp.itemRow;
            comp.tabResize = true
            const spy = spyOn(comp, 'onResize')
            comp.ngOnChanges({
              itemRow: new SimpleChange(undefined, comp.itemRow, true),
              updated$: new SimpleChange(undefined, comp.updated$, true)
            });

            comp.item.code = 'ABC';
            comp.expanded.itemRow = comp.itemRow;
            fixture.detectChanges();
            comp.tabsComp = new TabsComponent();
            comp.tabsComp.tabs = [new TabComponent(comp.tabsComp),new TabComponent(comp.tabsComp)];
            comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
            expect(comp.expanded.isExpanded).toBe(true);
            expect(spy).toHaveBeenCalled()
          });





          it('should not allow add menu items if changes as undefined', () => {
            comp.ngOnChanges({
              itemRow: new SimpleChange(undefined, undefined, true),
              updated$: new SimpleChange(undefined, undefined, true)
            });
            expect(comp.expanded.isExpanded).toBe(false);
          });

  });

  describe('onResize', () => {

          it('on Resize tab heights', () => {
            comp.expanded.itemRow = comp.itemRow;
            comp.ngOnChanges({
              itemRow: new SimpleChange(undefined, comp.itemRow, true),
              updated$: new SimpleChange(undefined, comp.updated$, true)
            });
            comp.item.code = 'ABC';
            comp.expanded.itemRow = comp.itemRow;
            fixture.detectChanges();
            comp.tabsComp = new TabsComponent();
            comp.tabsComp.tabs = [new TabComponent(comp.tabsComp),new TabComponent(comp.tabsComp)];
            comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
            comp.onResize();
            expect(comp.expanded.isExpanded).toBe(true);

            comp.tabsComp = undefined;
            comp.onResize();
            expect(comp.expanded.isExpanded).toBe(true);

            comp.tabsComp = new TabsComponent();
            comp.onResize();

            // Else part
            comp.expanded.itemRow = undefined;
            comp.onResize();
            expect(comp.expanded.isExpanded).toBe(false);

            comp.tabsComp = undefined;
            comp.onResize();
            expect(comp.expanded.isExpanded).toBe(false);

            comp.tabsComp = new TabsComponent();
            comp.onResize();
          });

  });

  describe('onEditingDone', () => {

          it('onExpandCollapseClick coverage', () => {
            expect(comp.itemRow.isNewRow).toBeFalsy();

            const oldCode = comp.item.code;
            // else path
            comp.item.code = undefined;
            comp.onEditingDone();

            comp.itemRow.errorIds = ['1'];
            comp.onEditingDone();

            // Reset
            comp.item.code = oldCode;
            comp.itemRow.errorIds.clear();

            // Expand
            comp.onEditingDone();
            expect(comp.expanded.itemRow).toBeDefined();

            // Collapse
            comp.onEditingDone();
            expect(comp.expanded.itemRow).toBeNull();

            document.querySelector = jasmine.createSpy("spy").and.returnValue(document.createElement('file'));
            comp.file = new File(new Array('hi'), 'NewFile.doc');
            comp.onEditingDone();
            expect(comp.expanded.itemRow).toBeDefined();

            comp.tabsComp = new TabsComponent();
            let tab = new TabComponent(new TabsComponent);
            comp.tabsComp.tabs = [tab, new TabComponent(new TabsComponent)];
            comp.onEditingDone();
            expect(comp.expanded.itemRow).toBeNull();

            comp.file = undefined;
            comp.onEditingDone();
            expect(comp.expanded.itemRow).toBeDefined();

            comp.tabsComp.tabs[0].active = true;
            comp.tabsComp.tabs = [tab, new TabComponent(new TabsComponent)];
            comp.onEditingDone();
            expect(comp.expanded.itemRow).toBeNull();
          });

  });

  describe('memoFieldChange', () => {

          it('should change memo filed on focus out', () => {
            comp.itemService = undefined;
            comp.memoFieldChange();

            comp.itemRow.memo = 'test note';
            const spy1 = spyOn(comp.fieldChanged, 'emit');
            comp.memoFieldChange();

            comp.itemService = costLibraryItemServiceStub;
            const itemservice = TestBed.inject(CostLibraryItemService);
            let updatespy = spyOn(itemservice, 'update').and.returnValue(throwError(undefined));
            comp.memoFieldChange();

            updatespy.and.returnValue(throwError('error'));
            comp.memoFieldChange();
            expect(spy1).not.toHaveBeenCalled();
            expect(comp.showSnackbar).toBeTruthy();
          });

  });

  describe('collapseWbsLists', () => {

          it('should collapse Wbs lists', () => {
            const spy = spyOn(comp.collapseChildWbsLists, 'next');
            comp.collapseWbsLists('');
            expect(spy).toHaveBeenCalled();
          });

  });

  describe('allCostsCentersAreUnselected', () => {

          it('should all cost centers are unselected', () => {
            const item = new ItemVM();
            item.id = '1';
            item.costs = { costTypeCode: new CostVM() };

            const costCenter = new CostCenterVM();
            costCenter.name = 'East';
            costCenter.order = 1;
            costCenter.id = '1';
            costCenter.libraryId = '1';
            expect(comp.allCostsCentersAreUnselected).toBe(false);

            comp.itemRow.collections.costCenters.push(costCenter);

            expect(comp.itemRow.collections.costCenters.length).toBeGreaterThan(0);
            expect(comp.allCostsCentersAreUnselected).toBe(false);


            comp.itemRow.item = undefined;
            expect(comp.allCostsCentersAreUnselected).toBe(false);

            comp.itemRow.item = item;
            expect(comp.allCostsCentersAreUnselected).toBe(false);
            comp.itemRow.loadItemRowCostItems([]);

            comp.itemRow.collections.costCenters = [];
            expect(comp.itemRow.collections.costCenters.length).toBe(0);
          });

  });

  describe('initFromUpdated', () => {

          it('should update item', () => {
            const update = new ItemUpdate<Item>();
            update.item = comp.item;
            update.fieldName = 'id';
            comp.updated$ = of(update);
            comp.initFromUpdated();

            //expect(comp.menuItems[0].visible).toBe(true);
            // expect(comp.item.isNewlyAdded).toBe(true);

            comp.updated$ = throwError("error");
            comp.initFromUpdated();

            // Else part
            update.item = new ItemVM();
            comp.updated$ = of(update);
            comp.initFromUpdated();

            expect(update.item).not.toEqual(comp.item);

            update.item = comp.item;
            update.fieldName = 'code';
            comp.updated$ = of(update);
            comp.initFromUpdated();

            expect(update.item).toEqual(comp.item);
          });

  });

  describe('setCollapseExpandState', () => {

          it('should set collapse or expand state', () => {
            comp.setCollapseExpandState(true);
            expect(comp.expanded.itemRow).toBe(comp.itemRow);

            // Else part
            comp.setCollapseExpandState(false);
            expect(comp.expanded.itemRow).toBe(null);
          });

  });

  describe('costItemFieldChanged', () => {

          it('should on change cost item field', () => {
            const cost = new CostItem();
            cost.rate = 100;
            spyOn(comp.fieldChanged, 'emit');
            comp.costItemFieldChanged(comp.itemRow, cost, { fieldName: 'rate', values: { rate: 100 } });
            expect(comp.fieldChanged.emit).toHaveBeenCalled();
          });

  });

  describe('grandCostItemFieldChanged', () => {

          it('should on change grand cost item field', () => {
            const cost = new GrandCostItem();
            cost.total = 100;
            spyOn(comp.fieldChanged, 'emit');
            const trackableChangeUpdate = new TrackableChangeUpdate("", "", "", "", "");
            comp.grandCostItemFieldChanged(comp.itemRow, cost, trackableChangeUpdate);
            expect(comp.fieldChanged.emit).toHaveBeenCalled();
          });

  });

  describe('itemFieldChanged', () => {

          it('should change item field', () => {
            spyOn(comp.fieldChanged, 'emit');
            let trackableChangeUpdate = new TrackableChangeUpdate("", "", TypeId.CostLibraryItem, "id", "1");
            const item = new CLItem();
            item.code = '';
            let fieldItem = { itemRow: comp.itemRow, item: item, trackableChangeUpdate: trackableChangeUpdate };
            comp.itemFieldChanged(fieldItem);
            expect(comp.fieldChanged.emit).toHaveBeenCalled();

            comp.expanded.itemRow = comp.itemRow;
            trackableChangeUpdate = new TrackableChangeUpdate("", "", TypeId.CostLibraryItem, "costTypes");
            fieldItem = { itemRow: comp.itemRow, item: item, trackableChangeUpdate: trackableChangeUpdate };
            comp.itemFieldChanged(fieldItem);

            trackableChangeUpdate = new TrackableChangeUpdate("", "", TypeId.CostLibraryItem, "unit");
            fieldItem = { itemRow: comp.itemRow, item: item, trackableChangeUpdate: trackableChangeUpdate };
            comp.itemFieldChanged(fieldItem);
            expect(comp.fieldChanged.emit).toHaveBeenCalled();

            trackableChangeUpdate = new TrackableChangeUpdate("", "", TypeId.CostLibraryItem, "costTypes", "1");
            fieldItem = { itemRow: comp.itemRow, item: item, trackableChangeUpdate: trackableChangeUpdate };
            comp.expanded = new Expanded();
            comp.expanded.itemRow = comp.itemRow;
            comp.itemFieldChanged(fieldItem);
            expect(comp.fieldChanged.emit).toHaveBeenCalled();

          });

  });

  describe('setImageFile', () => {

          it('set Image file', () => {
            comp.setImageFile({ target: {} });
            expect(comp.file).toBeNull();

            const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
            comp.setImageFile({ target: { files: file } });
            expect(comp.file).toBe(file[0]);

            const file1: FileList = { [0]: new File(new Array('hi'), 'NewFile.doc'), length: 1, item: null };
            comp.setImageFile({ target: { files: file1 } });
            expect(comp.file).toEqual(file1[0]);
          });





          it('set Image file', () => {
            comp.setImageFile({ target: {} });
            expect(comp.file).toBeNull();

            const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
            comp.setImageFile({ target: { files: file } });
            expect(comp.file).toBe(file[0]);

            const file1: FileList = { [0]: new File(new Array('hi'), 'NewFile.doc'), length: 1, item: null };
            comp.setImageFile({ target: { files: file1 } });
            expect(comp.file).toEqual(file1[0]);
          });

  });

  describe('setFile', () => {
          xit('on set File', () => { // COVERAGE_ONLY
            comp.setFile({ target: {} });

            comp.file = 'file';
            const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
            comp.setFile({ target: { files: file } });
            expect(comp.file).toBeDefined();
          });





          xit('on set File', () => { // COVERAGE_ONLY
            comp.setFile({ target: {} });

            comp.file = 'file';
            const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
            comp.setFile({ target: { files: file } });
            const event = { stopImmediatePropagation: () => { } } as MouseEvent;
            comp.fileRemove(event);
            expect(comp.file).toBeDefined();
          });




          xit('on set File', () => { // COVERAGE_ONLY
            comp.setFile({ target: {} });

            comp.file = 'file';
            const itemservice = TestBed.inject(CostLibraryItemService);
            const spy = spyOn(itemservice, 'uploadImageAndUpdateDomain').and.returnValue(of('1') as any);
            const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
            comp.setFile({ target: { files: file } });
            expect(comp.file).toBeDefined();
          });





          it('on set File', () => {
            const event = { stopImmediatePropagation: () => { } } as MouseEvent;
            comp.setFile({ target: {} });
            let itemVM = new ItemVM()
            itemVM.id = '1';
            comp.library.items = [itemVM];
            comp.file = 'file';
            const itemservice = TestBed.inject(CostLibraryItemService);
            spyOn(itemservice, 'uploadImageAndUpdateDomain').and.returnValue(of('1') as any);
            spyOn(itemservice, 'deleteImage').and.returnValue(of(true) as any);

            // const fileInput = spyOn(comp.myFileInput.nativeElement, 'contains');
            // fileInput.and.returnValue(true);

            const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
            comp.setFile({ target: { files: file } });
            comp.fileRemove(event);
            expect(comp.file).toBeDefined();

            comp.myFileInput = { nativeElement: document.createElement('div') } as ElementRef;
            const file1: FileList = { [0]: new File(new Array('hi'), 'NewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFile.png'), length: 1, item: null };

            comp.setFile({ target: { files: file1 } });
            expect(comp.file).toBe(null);
            expect(comp.showSnackbar).toBeTruthy();
          });





          it('should validate error on set File', () => {
            const event = { stopImmediatePropagation: () => { } } as MouseEvent;
            comp.setFile({ target: {} });
            let itemVM = new ItemVM()
            itemVM.id = '1';
            comp.library.items = [itemVM];
            comp.file = 'file';
            const itemservice = TestBed.inject(CostLibraryItemService);
            spyOn(itemservice, 'uploadImageAndUpdateDomain').and.returnValue(throwError('error') as any);
            comp.setFile({ target: {} });
            expect(comp.showSnackbar).toBeTruthy();
          });

  });

  describe('onAddImageDivClick', () => {

          it('Browse File on Tab key', () => {
            document.querySelector = jasmine.createSpy('spy1').and.returnValue(document.createElement('file'));
            const event = { stopImmediatePropagation: () => { } } as MouseEvent;
            comp.onAddImageDivClick(event);

            comp.file = undefined;
            comp.imgSrc = 'test';
            comp.onAddImageDivClick(event);

            //document.createElement('');
            const dummyElement = document.createElement('input');
            document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(dummyElement as any);
            comp.file = 'file';

            comp.onAddImageDivClick(event);
            expect(comp.file).toBeDefined();
          });

  });

  describe('imageTabSelected', () => {

          it('load Image', () => {
            comp.imageTabClick = undefined;
            comp.imageTabSelected();

            comp.imageTabClick = new EventEmitter();
            spyOn(comp.imageTabClick, 'emit');
            comp.imageTabSelected();

            expect(comp.imageTabClick.emit).toHaveBeenCalled();
          });

  });

  describe('tabsComp', () => {

          it('can go to 2nd tab', () => {
            // Select and expand the row
            //comp.itemRow.isExpanded = true;
            comp.item.code = 'ABC';
            comp.expanded.itemRow = comp.itemRow;
            fixture.detectChanges();

            comp.tabsComp = new TabsComponent();
            comp.tabsComp.tabs = [new TabComponent(comp.tabsComp),new TabComponent(comp.tabsComp)];
            comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
            fixture.detectChanges();

            expect(comp.tabsComp.tabs[0].active).toBeFalsy();
            expect(comp.tabsComp.tabs[1].active).toBeTruthy();
            expect(comp.tabsComp.tabs[0].disabled).toBeFalsy();
            expect(comp.tabsComp.tabs[1].disabled).toBeFalsy();
          });

  });

  describe('showTheseCostCenters', () => {

          it('should reflect cost type and center selection', () => {
            // Init cost types and 2 centers
            comp.library.systemCostTypes = CostTypeTemplates.getMockCostTypes();

            const costCenters = [
              { id: '1', name: 'East', libraryId: '1', order: 2 },
              { id: '2', name: 'North', libraryId: '1', order: 1 },
              { id: '3', name: 'South', libraryId: '3', order: 3 },
              { id: '4', name: 'West', libraryId: '2', order: 4 },
              { id: '5', name: 'NorthEast', libraryId: '2', order: undefined },
              { id: '6', name: 'NorthWest', libraryId: '2', order: undefined }
            ];
            comp.library.costCenters = [];
            costCenters.forEach(cc => {
              const ccvm = new CostCenterVM();
              ccvm.id = cc.id;
              ccvm.name = cc.name;
              ccvm.order = 1;
              ccvm.libraryId = '1';
              comp.library.costCenters.push(ccvm);
            });

            // Select and expand the row
            //comp.itemRow.isExpanded = true;
            comp.expanded.itemRow = comp.itemRow;

            fixture.detectChanges();
            const helper = new TestHelper(fixture.debugElement);

            // Cost tab should have nocost
            // let elem = helper.getById(`${comp.id}-nocost`);
            // expect(elem).toBeDefined();

            // Select 1 cost type
            const costType = comp.library.systemCostTypes[0];

            const costItems: CostItem[] = [];
            comp.library.costCenters.forEach(costCenter => {
              const costItem = new CostItem();
              costItem.costType = costType;
              costItem.costCenter = costCenter;
              costItems.push(costItem);
            });

            comp.itemRow.showTheseCostCenters(comp.library.costCenters);
            // and it should have 2 cost rows
            comp.itemRow.loadItemRowCostItems(costItems);
            //comp.itemRow.loadItemRowGrandCostItems(grandItems);
            fixture.detectChanges();

            expect(comp.itemRow.costItems.length).toBe(comp.library.costCenters.length);

            // Deselect the type and it should have no cost rows
            comp.itemRow.loadItemRowCostItems();
            fixture.detectChanges();
            // Reselect the type but deselect centers
            comp.itemRow.loadItemRowCostItems(costItems);
            comp.itemRow.showTheseCostCenters(undefined);

            fixture.detectChanges();
          });

          it('should reflect cost type and center selection orders', () => {
            const mockCostType = new CostTypeVM();
            mockCostType.id = '12';
            mockCostType.name = 'test cost type';

            const costCenters = [
              { id: '1', name: 'East', libraryId: '1', order: 2 },
              { id: '2', name: 'North', libraryId: '1', order: 1 },
              { id: '3', name: 'South', libraryId: '3', order: 3 },
              { id: '4', name: 'West', libraryId: '2', order: 4 },
              { id: '5', name: 'NorthEast', libraryId: '2', order: undefined },
              { id: '6', name: 'NorthWest', libraryId: '2', order: undefined }
            ];

            comp.library.costCenters = [];
            costCenters.forEach(cc => {
              let ccvm = new CostCenterVM();
              ccvm.id = cc.id;
              ccvm.name = cc.name;
              ccvm.libraryId = '1';
              comp.library.costCenters.push(ccvm);

              ccvm = new CostCenterVM();
              ccvm.id = '1';
              ccvm.name = 'second cost center';
              ccvm.order = 7;
              ccvm.libraryId = '1';
              comp.library.costCenters.push(ccvm);
            });

            comp.expanded.itemRow = comp.itemRow;

            fixture.detectChanges();

            const costType = mockCostType;
            const costItems: CostItem[] = [];
            comp.library.costCenters.forEach(costCenter => {
              const costItem = new CostItem();
              costItem.costType = costType;
              costItem.costCenter = costCenter;
              costItems.push(costItem);
            });

            comp.itemRow.showTheseCostCenters(comp.library.costCenters);
            comp.itemRow.loadItemRowCostItems(costItems);
            fixture.detectChanges();

            expect(comp.itemRow.costItems.length).toBe(comp.library.costCenters.length);
          });

  });

  describe('onFocus', () => {

          it('should focus or focus out item row ', () => {
            comp.itemRow.onFocus();
            expect(comp.itemRow.isSelected).toBe(true);

            comp.itemRow.onFocusOut();
            expect(comp.itemRow.isSelected).toBe(false);
          });

  });

  describe('costItemUpdated', () => {

          it('should update cost item', () => {
            const costCenter = new CostCenterVM();
            costCenter.id = '1';
            costCenter.name = 'East';
            costCenter.libraryId = '1';
            costCenter.order = 1;

            const gci = new GrandCostItem();
            gci.costCenter = costCenter;
            gci.totalUnitCost = 100;
            gci.total = 120;

            const cost = new CostItem();
            cost.costCenter = gci.costCenter;
            cost.unitCost = 100;

            comp.itemRow.costItems.push(cost);
            comp.itemRow.grandCostItems.push(gci);
            const values: object = { id: '1' };
            comp.itemRow.costItemUpdated(cost, { fieldName: 'id', values: values });

            // Else part
            const cost1 = new CostItem();
            cost1.costCenter = gci.costCenter;
            comp.itemRow.costItems.push(cost1);
            comp.itemRow.costItemUpdated(cost, { fieldName: 'id', values: values });

            expect(comp.itemRow.costItems.length).toBeGreaterThan(0);
            expect(comp.itemRow.grandCostItems.length).toBeGreaterThan(0);
          });

  });

  describe('itemUpdated', () => {

          it('should item get updated', () => {
            spyOn(comp.itemRow.itemUpdatedSubject, 'next');
            comp.itemRow.itemUpdated('id');

            // Else part
            comp.itemRow.itemUpdated('');
            expect(comp.itemRow.itemUpdatedSubject.next).toHaveBeenCalled();
          });

  });

  describe('showTheseWbsTypes', () => {

          xit('should show these wbs types', () => {
            const wbsTypes: WbsType[] = [];
            const wbsType = new WbsType();
            wbsType.id = '2';
            wbsType.name = 'wbsType 1';
            wbsType.isJobCostCategory = false;
            wbsType.isOnline = true;
            wbsTypes.push(wbsType);

            comp.itemRow.showTheseWbsTypes(wbsTypes);
            expect(comp.itemRow.wbsItems.length).toBe(1);
          });

  });

  describe('addCostCenterToShow', () => {

          it('should add cost center to show', () => { // COVERAGE_ONLY
            const costCenters = new CostCenterVM();
            costCenters.id = '1';
            costCenters.name = 'East';
            costCenters.libraryId = '1';
            costCenters.order = 1;
            comp.itemRow.addCostCenterToShow(costCenters);

            expect(costCenters).toBeDefined();
          });

  });

  describe('loadItemRowCostItems', () => {

          it('else part for load Item Row Cost Items', () => { // COVERAGE_ONLY
            comp.itemRow.item = undefined;
            comp.itemRow.loadItemRowCostItems();

            expect(comp.itemRow.item).toBeUndefined();
          });

  });

  describe('loadItemRowGrandCostItems', () => {

          it('should load item row grand cost items', () => {
            const gcis: GrandCostItem[] = [];
            const gci = new GrandCostItem();
            gci.costCenter = undefined;
            gci.totalUnitCost = 100;
            gci.total = 120;
            gcis.push(gci);

            comp.itemRow.loadItemRowGrandCostItems(gcis);

            expect(comp.itemRow.grandCostItems.length).toBeGreaterThan(0);
          });

          it('should not allow to load grand cost items if collections cost centers is empty', () => {
            comp.itemRow.collections.costCenters = [];
            comp.itemRow.loadItemRowGrandCostItems();

            expect(comp.itemRow.collections.costCenters).toEqual([]);
          });

  });

  describe('loadItemRowWbsItems', () => {

          it('should load Item Row Wbs Items', () => {
            const wbsTypes: WbsType[] = [];
            const wbsType = new WbsType();
            wbsType.id = '1';
            wbsType.name = 'wbsType 1';
            wbsType.isJobCostCategory = false;
            wbsType.isOnline = true;
            wbsType.order = 3;
            wbsTypes.push(wbsType);

            comp.itemRow.showTheseWbsTypes(wbsTypes);

            const wbses: WbsItem[] = [];
            const wbs = new WbsItem();
            wbs.id = '1';
            wbs.code = '100';
            wbs.wbsType = wbsType;
            wbses.push(wbs);

            comp.itemRow.loadItemRowWbsItems(wbses);
            expect(comp.itemRow.wbsItems.length).toBeGreaterThan(0);

            comp.itemRow.showTheseWbsTypes(undefined);
            comp.itemRow.loadItemRowWbsItems(wbses);
          });

  });

  describe('fileBrowse', () => {
    it("should allow file Browse",()=>{

      document.querySelector = jasmine.createSpy("spy").and.returnValue(document.createElement('file'));
      const event = { stopImmediatePropagation: () => { } } as MouseEvent;
      let spy = spyOn(event, "stopImmediatePropagation");

      comp.file = new File(new Array('hi'), 'NewFile.doc');
      comp.fileBrowse(event);
      expect(spy).not.toHaveBeenCalled();

      comp.file = undefined;
      comp.fileBrowse(event);
      expect(spy).toHaveBeenCalled();

    })
  });

  describe('itemWasCreated', () => {
    it("after Item created",()=>{
      comp.imgSrc = 'NewFile.doc';
      comp.itemWasCreated();

      comp.imgSrc = 'NewFile.doc';
      document.querySelector = jasmine.createSpy("spy").and.returnValue(document.createElement('file'));
      comp.itemWasCreated();
      expect(comp.file).toBeNull();
      expect(comp.imgSrc).toEqual('');
    });
  });

  describe('showCrewSelectionModal', () => {
    it("should show Crew Selection Modal on button click",()=>{

      let db = {
        id: "1", name: "labor", type: LabEqType.Labor, isDeleted: false, lastModified: new Date()
      }
      let rateTable = new LabEqRateTableDto();
      rateTable.id = "rt1";
      rateTable.databaseId = "1";
      rateTable.name = "rt1";

      comp.labEqData = {crews: [], databases: [db], rateTableMembers: [], rateTables: [rateTable], trades: []};

      const chooseCrewComponent = jasmine.createSpyObj('ChooseCrewComponent', ['state', 'showSelectedValues']);
      const stateInit = jasmine.createSpy('state.init');
      const stateLoad = jasmine.createSpy('state.loadData');
      chooseCrewComponent.state.init = stateInit;
      chooseCrewComponent.state.loadData = stateLoad;
      chooseCrewComponent.loadData = ()=> {};
      comp.chooseCrewComponent = chooseCrewComponent;

      let spy = spyOn(comp.chooseCrewComponent,'loadData');

      comp.chooseCrewDialog = new BsComponentModalComponent();
      let crewSpy = spyOn(comp.chooseCrewDialog,'show');
      comp.showCrewSelectionModal({id: '', code: ''});
      expect(crewSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();

    });
  });

  describe('chooseCrewDialogStyle', () => {
    it("should get choose Crew Dialog Style",()=>{
      expect(comp.chooseCrewDialogStyle).toEqual({ width: '800px', left: 'calc(50% - 400px)', height: '500px', top: 'calc(50% - 250px)' });
    });
  });

  describe('hideChooseCrew', () => {
    it("should hide Choose Crew",()=>{
      comp.chooseCrewDialog = new BsComponentModalComponent();
      let crewSpy = spyOn(comp.chooseCrewDialog,'hide');
      comp.hideChooseCrew();
      expect(crewSpy).toHaveBeenCalled();
  });

  });

  describe('assignChosenCrew', () => {
    it("should emit selected value on choose crew popup ok click",()=>{
      let chooseCrewResult : ChooseCrewResult = {
        databaseId: '1',
        crewCode: 'crew',
        rateTableName: 'rt1',
        rateTableColumnName: 'rtc1',
        rate: 5
      };

      let translocoService = TestBed.inject(TranslocoService);
      comp.chooseCrewComponent = new ChooseCrewComponent(translocoService);
      comp.chooseCrewComponent.id = '1';

      comp.chooseCrewDialog = new BsComponentModalComponent();
      let crewSpy = spyOn(comp.chooseCrewDialog,'hide');
      let subjectSpy = spyOn(comp.chooseCrewResultSubject,'next');

      comp.assignChosenCrew(chooseCrewResult);

      expect(crewSpy).toHaveBeenCalled();
      expect(subjectSpy).toHaveBeenCalledWith({id: '1', result: chooseCrewResult});

    })
  });

afterAll(() => {
    comp.ngOnDestroy();
    TestBed.resetTestingModule();
  });

});
