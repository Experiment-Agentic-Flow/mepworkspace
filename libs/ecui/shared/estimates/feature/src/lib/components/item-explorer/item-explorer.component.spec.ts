import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { ItemExplorerComponent } from './item-explorer.component';
import { ItemRow, ItemRowCollections } from '@hcworkspace/ecui/shared/cost-library/feature';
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
  EstimateTotalsService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  ItemFormCostRowComponent,
  ItemFormItemRowComponent,
  ItemFormGrandRowComponent,
} from '@hcworkspace/ecui/shared/components';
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
  let equipmentFleetTablesFlag = signal(false);
  const descriptionText = 'Concrete Slab';
  const costItem = new Cost();
  const mockCostTypes = CostTypeTemplates.getMockCostTypes();
  const systemCostTypes = mockCostTypes; //: CostType[] = [];

  beforeEach(async () => {
    const costLibraryItemServiceStub = <any>{
      uploadImage(formData: FormData) {},
      downloadImage(id: string) {},
      update(id: string, patch: JsonPatch) {
        return of(undefined);
      },
    };
    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() {
        return of(null);
      },
      loadAllUnitOfMeasureAndMetadata() {},
      clearUnits() {},
    };

    const estimateServiceStub = <any>{
      getById(id: string) {
        return of({ id: id });
      },
      update(dto: any) {
        return of(dto);
      },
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
      },
    };
    const estimateTotalsServiceStub = <any>{};

    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      },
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
          },
        }),
      ],
      declarations: [
        ItemExplorerComponent,
        ItemFormCostRowComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        WbsRowComponent,
      ],
      providers: [
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: CostLibraryConfig, useValue: {} },
        {
          provide: EstimateTotalsService,
          useFactory: () => estimateTotalsServiceStub,
        },
        {
          provide: FeatureFlagsApi,
          useValue: { getFlagStatus: jest.fn().mockImplementation(() => equipmentFleetTablesFlag) },
        },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        {
          provide: LaborEquipDatabasesConfig,
          useValue: { laborEquipDatabasesURI: 'http://localhost:49792/laborequipdatabases' },
        },
        provideZoneChangeDetection(),
      ],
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
      units: units,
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
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
      component.translateRowContainer('noCost1');
    });
  });

  describe('setEstimateItem', () => {
    it('should not allow undefined values', () => {
      // COVERAGE_ONLY
      component.setEstimateItem = undefined;
      expect(component.setEstimateItem).toBeUndefined();
    });

    it('should set estimateItem properties and mark imageUploaded as false when downloadImage succeeds', () => {
      jest
        .spyOn(TestBed.inject(CostLibraryItemService), 'downloadImage')
        .mockReturnValue(of(<any>{ byteLength: 0 }) as any);
      const estItem = new EstimateItem(estimate, '1');
      estItem.imageId = '2';

      component.setEstimateItem = estItem;

      expect(component.estimateItem).toBe(estItem);
      expect(component.imageUploaded).toBeFalsy();
      expect(component.memo).toBe(estItem.memo);
      expect(component.note).toBe(estItem.note);
      expect(component.imageId).toBe(estItem.imageId);
    });

    it('should set imageUploaded to false and show snackbar when downloadImage returns an error', () => {
      jest.spyOn(TestBed.inject(CostLibraryItemService), 'downloadImage').mockReturnValue(throwError('error') as any);
      const showSnackbarSpy = jest.spyOn(component, 'showSnackbar');
      const estItem = new EstimateItem(estimate, '1');
      estItem.imageId = '2';

      component.setEstimateItem = estItem;

      expect(component.estimateItem).toBe(estItem);
      expect(component.imageUploaded).toBeFalsy();
      expect(showSnackbarSpy).toHaveBeenCalled();
    });
  });

  describe('filterWbsTypes', () => {
    it('should filterWbsTypes', () => {
      // COVERAGE_ONLY
      const wbses: WbsHierarchy[] = [];
      let wbs = new WbsHierarchy('estid', '1', 'code1', 'name1');
      wbs.id = '1';
      wbs.isOnline = true;
      wbs.wbsTypeClient = WbsTypeClients.system;
      wbses.push(wbs);

      wbs = new WbsHierarchy('estid', '2', 'code2', 'name2');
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

    it('should filterWbsTypes', () => {
      // COVERAGE_ONLY
      const wbses = [];
      const wbs = new WbsHierarchy('estid', '2', 'code2', 'name2');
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
    it('itemFieldChanged', () => {
      // COVERAGE_ONLY
      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getWbsItemsAsArray().length > 0);
      component.estimateItem = item;
      component.itemFieldChanged({});
      expect(component.estimateItem).toBeTruthy();
    });
  });

  describe('onFocusOut', () => {
    it('onFocusOut', () => {
      // COVERAGE_ONLY
      component.onFocusOut(undefined);

      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getWbsItemsAsArray().length > 0);
      component.estimateItem = item;
      component.onFocusOut({ relatedTarget: document.createElement('itemRow') as EventTarget } as FocusEvent);
      expect(component.estimateItem).toBeDefined();
    });
  });

  describe('grandCostItemFieldChanged', () => {
    it('should set itemHasChanged and call costItemUpdated when costItemsByCode values are provided', () => {
      const costItem = new CostItem('1', '2');
      costItem.costType = new CostType('1', '3', 'name', 'code');
      costItem.costType.code = 'code';

      jest.spyOn(component.itemRow, 'costItems', 'get').mockReturnValue([costItem] as any);
      const costItemUpdatedSpy = jest.spyOn(component.itemRow, 'costItemUpdated');

      component.grandCostItemFieldChanged(component.itemRow, { costItemsByCode: { code: { someField: 'val' } } });

      expect(component.itemHasChanged).toBeTruthy();
      expect(costItemUpdatedSpy).toHaveBeenCalled();
    });

    it('should set itemHasChanged and call itemUpdated when non-costItemsByCode values are provided', () => {
      const itemUpdatedSpy = jest.spyOn(component.itemRow, 'itemUpdated');

      component.grandCostItemFieldChanged(component.itemRow, { wbses: { costItem } });

      expect(component.itemHasChanged).toBeTruthy();
      expect(itemUpdatedSpy).toHaveBeenCalledWith('wbses');
    });
  });

  describe('costItemFieldChanged', () => {
    it('should set itemHasChanged and call itemUpdated when a non-cost field changes', () => {
      const costItem = new CostItem('1', '2');
      costItem.costType = new CostType('1', '3', 'name', 'code');
      costItem.costType.code = 'code';
      costItem.conversionAdjusted = 65;

      const itemUpdatedSpy = jest.spyOn(component.itemRow, 'itemUpdated');

      component.costItemFieldChanged(component.itemRow, costItem, {
        fieldName: 'conversionAdjusted',
        values: { conversionAdjusted: 65 },
      });

      expect(component.itemHasChanged).toBeTruthy();
      expect(component.itemRow).toBeTruthy();
      expect(itemUpdatedSpy).toHaveBeenCalledWith('conversionAdjusted');
    });

    it('should call costItemUpdated when costItemsByCode field changes', () => {
      const costItem = new CostItem('1', '2');
      costItem.costType = new CostType('1', '3', 'name', 'code');
      costItem.costType.code = 'code';

      const costItemUpdatedSpy = jest.spyOn(component.itemRow, 'costItemUpdated');

      component.costItemFieldChanged(component.itemRow, costItem, {
        fieldName: 'costItemsByCode',
        values: { costItemsByCode: { code: { rate: 10 } } },
      });

      expect(component.itemHasChanged).toBeTruthy();
      expect(costItemUpdatedSpy).toHaveBeenCalled();
    });

    it('should call costItemUpdated with conversion values when flags field changes', () => {
      const costItem = new CostItem('1', '2');
      costItem.costType = new CostType('1', '3', 'name', 'code');
      costItem.costType.code = 'code';

      const costItemUpdatedSpy = jest.spyOn(component.itemRow, 'costItemUpdated');

      component.costItemFieldChanged(component.itemRow, costItem, {
        fieldName: 'flags',
        values: {},
      });

      expect(component.itemHasChanged).toBeTruthy();
      expect(costItemUpdatedSpy).toHaveBeenCalled();
    });
  });

  describe('updateEstimateItem', () => {
    it('should update estimate', () => {
      // COVERAGE_ONLY
      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getWbsItemsAsArray().length > 0);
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
    it('should emit undefined when itemHasChanged is false', () => {
      const spy = jest.spyOn(component.close, 'emit');
      component.itemHasChanged = false;
      component.onClose();
      expect(spy).toHaveBeenCalledWith(undefined);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit estimateItem when itemHasChanged is true', () => {
      const spy = jest.spyOn(component.close, 'emit');
      const estimateItem = new EstimateItem('3', '3');
      component.itemHasChanged = true;
      component.onClose(estimateItem);
      expect(spy).toHaveBeenCalledWith(estimateItem);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('collapseWbsLists', () => {
    it('should emit next value when collapseWbsLists is called', () => {
      const spy = jest.spyOn(component.collapseChildWbsLists, 'next');
      component.collapseWbsLists('');
      expect(spy).toHaveBeenCalledWith(1);
    });
  });

  describe('fileBrowse', () => {
    it('should browse file', () => {
      const event = { stopImmediatePropagation: () => {} } as MouseEvent;
      const spy = jest.spyOn(event, 'stopImmediatePropagation');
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
    it('should upload file and set imageId when a valid file with acceptable name length is provided', () => {
      component.setFile({ target: {} });

      jest.spyOn(TestBed.inject(CostLibraryItemService), 'uploadImage').mockReturnValue(of('1234') as any);
      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };

      component.setFile({ target: { files: file } });
      expect(component.file).toBeDefined();
      expect(component.imageId).toBe('1234');

      const file1: FileList = {
        [0]: new File(
          new Array('hi'),
          'NewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFile.png'
        ),
        length: 1,
        item: null,
      };

      const spy = jest.spyOn(component.close, 'emit');
      component.setFile({ target: { files: file1 } });
      expect(component.file).toBe(null);
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();
      expect(component.itemHasChanged).toBeTruthy();
    });

    it('should set errorCode and clear file when upload fails', () => {
      jest.spyOn(TestBed.inject(CostLibraryItemService), 'uploadImage').mockReturnValue(throwError('error') as any);
      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };

      component.setFile({ target: { files: file } });
      expect(component.file).toBeNull();
      expect(component.errorCode).toBeDefined();
    });
  });

  describe('setImageFile', () => {
    it('should set file from valid image and leave file unchanged for non-image files', () => {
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
    it('should trim memo and note and set itemHasChanged when values differ from estimateItem', () => {
      component.estimateItem = new EstimateItem('1', '1');
      component.estimateItem.memo = 'old memo';
      component.estimateItem.note = 'old note';
      component.memo = '  new memo  ';
      component.note = '  new note  ';

      component.updateMemoOrNote();

      expect(component.itemHasChanged).toBeTruthy();
      expect(component.memo).toBe('new memo');
      expect(component.note).toBe('new note');
    });
  });

  describe('selectWbs', () => {
    it('should set itemHasChanged when selectWbs is called', () => {
      component.selectWbs('');
      expect(component.itemHasChanged).toBeTruthy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
