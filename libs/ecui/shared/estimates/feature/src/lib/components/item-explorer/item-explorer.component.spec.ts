import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ItemExplorerComponent } from './item-explorer.component';
import {
  ItemRow, ItemRowCollections
} from '@hcworkspace/ecui/shared/cost-library/feature';
import { of, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { UnitsFacade, UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  EstimateService,
  EstimateItemService,
  EstimateTotalsService
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { ItemFormCostRowComponent, ItemFormItemRowComponent, ItemFormGrandRowComponent } from '@hcworkspace/ecui/shared/components';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { WbsRowComponent } from '@hcworkspace/ecui/shared/components';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Estimate } from '../../data/estimate';
import { EstimateDataSource } from '../../data/estimate-data-source';
import { EstimateItem } from '../../data/estimate-item';
import { Item, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostType, WbsHierarchy } from '@hcworkspace/ecui/shared/estimates/feature';
import { CostItem } from '../../data/cost-item'; //estimate view model
import { Cost } from '@hcworkspace/ecui/shared/cost-library/data-access'; //cost library viewmodel
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ItemExplorerComponent', () => {
  let estimate: Estimate;
  let component: ItemExplorerComponent;
  let fixture: ComponentFixture<ItemExplorerComponent>;
  const descriptionText = 'Concrete Slab';
  const costItem = new Cost();
  const mockCostTypes = CostTypeTemplates.getMockCostTypes();
  const systemCostTypes = mockCostTypes; //: CostType[] = [];

  beforeEach(async() => {
    const costLibraryItemServiceStub = <any>{
      uploadImage(formData: FormData) {},
      downloadImage(id: string) {},
      update(id: string, patch: JsonPatch) {
        return of(undefined)
      }
    };
    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() {
        return of(null);
      },
      loadAllUnitOfMeasureAndMetadata() {},
      clearUnits() {}
    };

    const estimateServiceStub = <any>{
      getById(id: string) {
        return of({ id: id });
      },
      update(dto: any) {
        return of(dto);
      }
    };
    const estimateItemServiceStub = <any>{
      // IF return undefined, UI MUST handle it properly
      getById(id: string) {
        return of({ auditList: [] });
      },
      delete(request: any) {
        return of();
      },
      add(item: any) {
        return of(item);
      }
    };
    const estimateTotalsServiceStub = <any>{};

    const featureFlagsApiStub = {
      get featureFlagData$() {
        return of({ Twine_LaborRateTables: true });
      },
      get flagsLoaded$() {
        return of(true);
      },
    };

    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        HttpClientTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),

      ],
      declarations: [
        ItemExplorerComponent,
        ItemFormCostRowComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        WbsRowComponent
      ],
      providers: [
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: CostLibraryConfig, useValue: {} },
        {
          provide: EstimateTotalsService,
          useFactory: () => estimateTotalsServiceStub
        },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemExplorerComponent);
    component = fixture.componentInstance;
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);
    const item = new Item();
    const wbsTypes = [];
    const wbsHierarchies = [];
    const keyQuantityTypes = [];
    const costCenters = [];
    const formulas = [];
    const units = [];

    const collections: ItemRowCollections = {
      wbsHierarchies: wbsHierarchies,
      wbsTypes: wbsTypes,
      costCenters: costCenters,
      systemCostTypes: systemCostTypes,
      keyQuantityTypes: keyQuantityTypes,
      labEqDbs: [],
      labEqCrews: [],
      labEqFleets: [],
      labEqLaborRateTables: [],
      labEqEquipmentRateTables: [],
      formulas: formulas,
      units: units
    };

    const itemRow = new ItemRow(item, collections, wbsTypes);

    item.description = descriptionText;
    item.takeoffUnit = 'each';
    item.code = 'abc123';
    item.costs = {};
    item.id = '1';
    item.formulaId = 'formula';
    costItem.rate = 100;
    costItem.code = 'code';
    const costItems: Cost[] = [];
    costItem.costType = systemCostTypes[0];
    costItems.push(costItem);
    item.costs[systemCostTypes[0].code] = costItem;
    itemRow.collections.systemCostTypes[1].isDeleted = true;
    component.itemRow = itemRow;
    component.collections = collections;
    component.itemRow.loadItemRowCostItems(costItems);

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
      component.translateRowContainer('noCost1');
    });
  });

  describe('setEstimateItem', () => {
    it('should not allow undefined values', () => { // COVERAGE_ONLY
      component.setEstimateItem = undefined;
      expect(component.setEstimateItem).toBeUndefined();
    });

    it('should set estimate item', () => {
      spyOn(TestBed.inject(CostLibraryItemService), 'downloadImage').and.returnValue(of(<any>{byteLength: 0}) as any);
      const estItem = new EstimateItem(estimate, '1');
      estItem.imageId = '2';
      const check1 = estItem.getWbsItemsAsArray();//.getAll();
      const check2 = estimate.wbsItems.getAll();

      component.setEstimateItem = estItem;
      expect(component.estimateItem).toBe(estItem);
      expect(component.imageUploaded).toBeFalsy();
    });

    it('should handle downloadImage error', () => {
      spyOn(TestBed.inject(CostLibraryItemService), 'downloadImage').and.returnValue(throwError('error') as any);
      const estItem = new EstimateItem(estimate, '1');
      estItem.imageId = '2';
      component.setEstimateItem = estItem;
      expect(component.imageUploaded).toBeFalsy();
    });
  });

  describe('filterWbsTypes', () => {
    it('should filterWbsTypes', () => { // COVERAGE_ONLY
      const wbses: WbsHierarchy[] = [];
      let wbs = new WbsHierarchy("estid", '1', "code1", "name1");
      wbs.id = '1';
      wbs.isOnline = true;
      wbs.wbsTypeClient = WbsTypeClients.system;
      wbses.push(wbs);

      wbs = new WbsHierarchy("estid", '2', "code2", "name2");
      wbs.id = '2';
      wbs.isOnline = true;
      wbs.wbsTypeClient = WbsTypeClients.estimate;
      wbs.clientId = '3';
      wbses.push(wbs);
      component.wbsHierarchies = wbses;

      component.estimateItem = new EstimateItem('3', '3');
      component.filterWbsTypes();
      expect(component.wbsTypes).toBeDefined();
    });

    it('should filterWbsTypes', () => { // COVERAGE_ONLY
      const wbses = [];
      const wbs = new WbsHierarchy("estid", "2", "code2", "name2");
      wbs.id = '2';
      wbs.isOnline = true;
      wbs.wbsTypeClient = WbsTypeClients.estimate;
      wbs.clientId = '3';
      wbses.push(wbs);
      component.wbsHierarchies = wbses;

      component.estimateItem = new EstimateItem('2', '3');
      component.filterWbsTypes();
      expect(wbs.clientId).not.toEqual('2');
    });
  });

  describe('itemFieldChanged', () => {
    it('itemFieldChanged', () => { // COVERAGE_ONLY
      const recs = estimate.estimateItems.getAll();
      const item = recs.find(i => i.getWbsItemsAsArray().length > 0);
      component.estimateItem = item;
      component.itemFieldChanged({});
      expect(component.estimateItem).toBeTruthy();
    });
  });

  describe('onFocusOut', () => {
    it('onFocusOut', () => { // COVERAGE_ONLY
      component.onFocusOut(undefined);

      const recs = estimate.estimateItems.getAll();
      const item = recs.find(i => i.getWbsItemsAsArray().length > 0);
      component.estimateItem = item;
      component.onFocusOut({ relatedTarget: document.createElement('itemRow') as EventTarget } as FocusEvent);
      expect(component.estimateItem).toBeDefined();
    });
  });

  describe('grandCostItemFieldChanged', () => {
    it('grandCostItemFieldChanged', () => {
      const costItem = new CostItem('1', '2');
      costItem.costType = new CostType('1', '3', 'name', 'code');
      costItem.costType.code = 'code';

      spyOnProperty(component.itemRow, 'costItems').and.returnValue([costItem] as any);

      component.grandCostItemFieldChanged(component.itemRow, { costItemsByCode: { code: 'code', name: 'name' } });
      expect(component.itemHasChanged).toBeTruthy();
    });

    it('else part with grandCostItemFieldChanged', () => {
      component.grandCostItemFieldChanged(component.itemRow, { wbses: { costItem } });
      expect(component.itemHasChanged).toBeTruthy();
    });
  });

  describe('costItemFieldChanged', () => {
    it('should costItemFieldChanged', () => {
      const costItem = new CostItem('1', '2');
      costItem.costType = new CostType('1', '3', 'name', 'code');
      costItem.costType.code = 'code';
      costItem.conversionAdjusted = 65;
      component.costItemFieldChanged(component.itemRow, costItem, {
        fieldName: 'conversionAdjusted',
        values: { conversionAdjusted: 65 }
      });
      expect(component.itemRow).toBeTruthy();
      expect(component.itemHasChanged).toBeTruthy();
      component.costItemFieldChanged(component.itemRow, costItem, {
        fieldName: 'costItemsByCode',
        values: { costItemsByCode: { code: 'Code'} }
      });
      component.costItemFieldChanged(component.itemRow, costItem, {
        fieldName: 'flags',
        values: {}
      });
    });
  });

  describe('updateEstimateItem', () => {
    it('should update estimate', () => { // COVERAGE_ONLY
      const recs = estimate.estimateItems.getAll();
      const item = recs.find(i => i.getWbsItemsAsArray().length > 0);
      item.note = '';
      item.memo = '';
      component.estimateItem = item;
      component.fileRemoved = false;
      component.imageId = '2';

      component.updateEstimateItem(); // else path
      expect(component.estimateItem).toBeDefined();

      component.note = 'note';
      component.memo = 'memo';
      component.fileRemoved = true;
      component.imageId = undefined;

      component.updateEstimateItem();
    });
  });

  describe('onClose', () => {
    it('onClose', () => {
      const spy = spyOn(component.close, 'emit');
      component.itemHasChanged = false;
      component.onClose();
      expect(spy).toHaveBeenCalledWith(undefined);
      const estimateItem = new EstimateItem('3', '3');
      component.itemHasChanged = true;
      component.onClose(estimateItem);
      expect(spy).toHaveBeenCalledWith(estimateItem);
    });
  });

  describe('collapseWbsLists', () => {
    it('collapseWbsLists', () => {
      const spy = spyOn(component.collapseChildWbsLists, 'next');
      component.collapseWbsLists('');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('fileBrowse', () => {
    it('should browse file', () => {
      const event = { stopImmediatePropagation: () => {} } as MouseEvent;
      const spy = spyOn(event, 'stopImmediatePropagation');
      component.fileBrowse(event);
      expect(spy).toHaveBeenCalled();

      component.file = {};
      component.fileBrowse(event); // else path
      component.onAddImageDivClick(event);

      component.fileRemove(event);
      expect(component.file).toBeNull();
      expect(component.itemHasChanged).toBeTruthy();

      component.fileRemove(event); // else path
      component.retryUpload();
    });
  });

  describe('setFile', () => {
    it('on set File', () => {
      component.setFile({ target: {} });

      spyOn(TestBed.inject(CostLibraryItemService), 'uploadImage').and.returnValue(of("1234") as any);
      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };

      component.setFile({ target: { files: file } });
      expect(component.file).toBeDefined();
      expect(component.imageId).toBe('1234');

      const file1: FileList = { [0]: new File(new Array('hi'), 'NewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFile.png'), length: 1, item: null };

      const spy = spyOn(component.close, 'emit');
      component.setFile({ target: { files: file1 } });
      expect(component.file).toBe(null);
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();
      expect(component.itemHasChanged).toBeTruthy();
    });

    it('on set File - error', () => {
      spyOn(TestBed.inject(CostLibraryItemService), 'uploadImage').and.returnValue(throwError('error') as any);
      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };

      component.setFile({ target: { files: file } });
      expect(component.file).toBeNull();
      expect(component.errorCode).toBeDefined();
    });
  });

  describe('setImageFile', () => {
    it('set Image file', () => {
      component.setImageFile({ target: {} });
      expect(component.file).toBeNull();

      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      component.setImageFile({ target: { files: file } });
      expect(component.file).toBe(file[0]);

      const file1: FileList = { [0]: new File(new Array('hi'), 'NewFile.doc'), length: 1, item: null };
      component.setImageFile({ target: { files: file1 } });
      expect(component.file).toEqual(file1[0]);
    });
  });

  describe('updateMemoOrNote', () => {
    it('updateMemoOrNote', () => {
      component.memo = 'a';
      component.note = 'a';

      component.updateMemoOrNote();
      expect(component.itemHasChanged).toBeTruthy();
    });
  });

  describe('selectWbs', () => {
    it('selectWbs', () => {
      component.selectWbs("");
      expect(component.itemHasChanged).toBeTruthy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
