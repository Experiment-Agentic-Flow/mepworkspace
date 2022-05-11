import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemExplorerComponent } from './item-explorer.component';
import {
  GrandCostItem, ItemRow
} from '@hcworkspace/ecui/shared/cost-library/feature';
import { of, throwError } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Formula, TwinePersistConfigService, JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { SystemwbsesFacade, CostLibraryConfig } from '@hcworkspace/ecui/cost-library/data-access';
import { UnitsFacade, UnitOfMeasureAndMetadata, UnitRepository } from '@hcworkspace/ecui/units/data-access';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  EstimateService,
  SharedEstimateService,
  EstimateItemService,
  EstimateTotalsService
} from '@hcworkspace/ecui/estimates/data-access';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { ItemFormCostRowComponent, ItemFormItemRowComponent, ItemFormGrandRowComponent } from '@hcworkspace/ecui/shared/components';
import { UiCommonModule, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { WbsRowComponent } from 'libs/ecui/ui-common/src/lib/components/wbs-row/wbs-row';
import { WbsItem } from '../../data/WbsItem';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import { WbsType } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/models/viewmodel/wbstype';
import { WbsTypeClients, WbsTypeDto } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/models/dto/wbstype';
import { Estimate } from '../../data/Estimate';
import { EstimateDataSource } from '../../data/EstimateDataSource';
import { EstimateItem } from '../../data/EstimateItem';
import { Item, CostCenter, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/feature';
import { CostType } from '@hcworkspace/ecui/estimates/feature';
import { CostType as MockCostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostItem } from '../../data/CostItem'; //estimate view model
import { Cost } from '@hcworkspace/ecui/shared/cost-library/data-access'; //cost library viewmodel
import { WbsItemLike } from '../../data/WbsLike';

describe('ItemExplorerComponent', () => {
  let estimate: Estimate;
  let component: ItemExplorerComponent;
  let fixture: ComponentFixture<ItemExplorerComponent>;
  const descriptionText = 'Concrete Slab';
  const costItem = new Cost();
  const mockCostTypes = CostTypeTemplates.getMockCostTypes();
  const systemCostTypes = mockCostTypes; //: CostType[] = [];

  beforeEach(waitForAsync(() => {
    const costLibraryItemServiceStub = <any>{
      uploadImage(formData: FormData) {},
      downloadImage(id: string) {},
      update(id: string, patch: JsonPatch) { return of(undefined) }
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
    const sharedEstimateServiceStub = <any>{
      setEstimate(estimate) {},
      setMepEstimate(mepEstimate) {},
      get sharedEstimate$() {
        return of([]);
      },
      get mepEstimate$() {
        return of([]);
      }
    };
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      }
    };
    const estimateTotalsServiceStub = <any>{

    };

    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      }
    };

    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        MatIconModule,
        RouterTestingModule,
        HttpClientTestingModule,
        UiCommonModule,
        TranslocoTestingModule
      ],
      declarations: [
        ItemExplorerComponent,
        ItemFormCostRowComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        WbsRowComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: SharedEstimateService, useFactory: () => sharedEstimateServiceStub },
        // { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibraryConfig, useValue: {} },
        {
          provide: EstimateTotalsService,
          useFactory: () => estimateTotalsServiceStub
        },
        {
          provide: TwinePersistConfigService,
          useValue: {
            estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate'
          }
        },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemExplorerComponent);
    component = fixture.componentInstance;
    estimate = new Estimate('@test', 'test estimate'); //TranslocoHelper.setup();
    EstimateDataSource.buildMockEstimate(estimate);
    const item = new Item();
    const wbsTypes = [];
    const costCenters = [];
    const formulas = [];
    const units = [];

    const collections: {
      wbsTypes: WbsType[];
      costCenters: CostCenter[];
      systemCostTypes: MockCostType[];
      formulas: Formula[];
      units: UnitWithCode[];
    } = {
      wbsTypes: wbsTypes,
      costCenters: costCenters,
      systemCostTypes: systemCostTypes,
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

  it('should create', () => {
    expect(component).toBeTruthy();
    component.translateRowContainer('noCost1');
  });

  it('should not allow undefined values', () => {
    component.setEstimateItem = undefined;
    expect(component.setEstimateItem).toBeUndefined();
  });

  it('should filterWbsTypes', () => {
    // tslint:disable-next-line: deprecation
    const systemWbsesFacade = TestBed.get(SystemwbsesFacade);

    const wbses = [];
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.system;
    wbses.push(wbs);

    wbs = new WbsTypeDto();
    wbs.id = '2';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.estimate;
    wbs.clientId = '3';
    wbses.push(wbs);
    component.wbsTypeDtos = wbses;

    component.estimateItem = new EstimateItem('3', '3');
    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));
    component.filterWbsTypes();
    expect(component.wbsTypes).toBeDefined();
  });

  it('should filterWbsTypes', () => {
    // tslint:disable-next-line: deprecation
    const systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const wbses = [];
    const wbs = new WbsTypeDto();
    wbs.id = '2';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.estimate;
    wbs.clientId = '3';
    wbses.push(wbs);
    component.wbsTypeDtos = wbses;

    component.estimateItem = new EstimateItem('2', '3');
    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));
    component.filterWbsTypes();
    expect(wbs.clientId).not.toEqual('2');
  });

  it('should validate error', () => {
    component.disableApplyButton = false;
    component.validateError(['1', '2']);
    expect(component.disableApplyButton).toBe(true);
    component.validateError([]);
    expect(component.disableApplyButton).toBe(false);
  });

  // it('selectedHierWbsTypes', () => {
  //   component.setupSelectedHierWbsTypes();
  //   expect(component.estimateItem).toBeDefined();
  // });

  it('itemFieldChanged', () => {
    const recs = estimate.estimateItems.getAll();
    const item = recs.firstOrDefault(i => i.getWbsItemsAsArray().length > 0);
    component.estimateItem = item;
    component.itemFieldChanged({});
    expect(component.estimateItem).toBeTruthy();
  });

  it('onFocusOut', () => {
    component.onFocusOut(undefined);

    const recs = estimate.estimateItems.getAll();
    const item = recs.firstOrDefault(i => i.getWbsItemsAsArray().length > 0);
    component.estimateItem = item;
    component.onFocusOut({ relatedTarget: document.createElement('itemRow') as EventTarget } as FocusEvent);
    expect(component.estimateItem).toBeDefined();
  });

  it('grandCostItemFieldChanged', () => {
    const costItem = new CostItem('1', '2');
    costItem.costType = new CostType('1', '3', 'name', 'code');
    costItem.costType.code = 'code';

    spyOnProperty(component.itemRow, 'costItems').and.returnValue([costItem]);

    component.grandCostItemFieldChanged(component.itemRow, { costItemsByCode: { code: 'code', name: 'name' } });
    expect(component.itemHasChanged).toBeTruthy();
  });

  /*TODO: Uncomment when needed
  xit('check grandCostItemFieldChanged with costItemsByCode value', () => {
    // tslint:disable-next-line: prefer-const
    let grandCostItem: GrandCostItem;
    const Labor = mockCostTypes;
    component.grandCostItemFieldChanged(component.itemRow, grandCostItem, { costItemsByCode: { Labor } });
    expect(Labor.length).toBeGreaterThan(0);
  });*/

  it('else part with grandCostItemFieldChanged', () => {
    component.grandCostItemFieldChanged(component.itemRow, { wbses: { costItem } });
    expect(component.itemHasChanged).toBeTruthy();
  });

  // DVR: Not sure what this does, had to change 3rd arg for costItemFieldChanged, was not sure what to do
  //   it('else part with costItemFieldChanged', () => {
  //     let costItem = new CostItems('1', '2');
  //     costItem.costType = new CostTypeVM('1', '3', 'name', 'code');
  //     costItem.costType.code = 'code';
  //     component.costItemFieldChanged(component.itemRow, costItem, { wbses: { costItem } });
  //     expect(component.itemRow).toBeTruthy();
  //   });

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

    component.costItemFieldChanged(component.itemRow, costItem, {
      fieldName: 'costItemsByCode',
      values: { costItemsByCode: { code: 'Code'} }
    });
    component.costItemFieldChanged(component.itemRow, costItem, {
      fieldName: 'flags',
      values: {}
    });
  });

  it('else part with ngOnInit', () => {
    // tslint:disable-next-line: deprecation
    const systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(undefined));

    // tslint:disable-next-line: deprecation
    const sharedEstimateService = TestBed.get(SharedEstimateService);
    spyOnProperty(sharedEstimateService, 'sharedEstimate$', 'get').and.returnValue(of(undefined));
    spyOnProperty(sharedEstimateService, 'mepEstimate$', 'get').and.returnValue(of(undefined));
    component.ngOnInit();

    // tslint:disable-next-line: deprecation
    // const unitsFacade = TestBed.get(UnitsFacade);
    // const unit = new UnitOfMeasureAndMetadata();
    // unit.uom = [new UnitDto()];
    // const spy3 = spyOnProperty(unitsFacade, 'allUnitOfMeasureAndMetadata$', 'get').and.returnValue(of(unit));
    // component.ngOnInit();
    // expect(spy3).toHaveBeenCalled();
  });

  it('should set estimate item', () => {
    spyOn(TestBed.inject(CostLibraryItemService), 'downloadImage').and.returnValue(of(<any>{byteLength: 0}));
    const estItem = new EstimateItem(estimate, '1');
    estItem.imageId = '2';
    const check1 = estItem.getWbsItemsAsArray();//.getAll();
    const check2 = estimate.wbsItems.getAll();

    component.setEstimateItem = estItem;
    expect(component.estimateItem).toBe(estItem);
    expect(component.imageUploaded).toBeFalsy();
  });  
  it('should handle downloadImage error', () => {
    spyOn(TestBed.inject(CostLibraryItemService), 'downloadImage').and.returnValue(throwError('error'));
    const estItem = new EstimateItem(estimate, '1');
    estItem.imageId = '2';
    component.setEstimateItem = estItem;
    expect(component.imageUploaded).toBeFalsy();
  });

  it('should update estimate', () => {
    const recs = estimate.estimateItems.getAll();
    const item = recs.firstOrDefault(i => i.getWbsItemsAsArray().length > 0);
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

  // the wbs checkbox list has been removed
  // it('onWbsListChange1', () => {
  //   const wbsTypes = estimate.wbsTypes.getAll();

  //   const recs = estimate.estimateItems.getAll();
  //   const item = recs.firstOrDefault(i => i.getWbsItemsAsArray().length > 0);
  //   const wbsItems: WbsItemLike[] = [];
  //   const repwbsitems = item.getWbsItemsAsArray();//.getAll();

  //   const ids = [];

  //   repwbsitems.forEach(w => {
  //     ids.push(w.id);
  //   });

  //   wbsItems.forEach(w => {
  //     item.updateWbsItemByCode(w);
  //   });

  //   component.estimateItem = item;
  //   component.estimate = estimate;
  //   component.estimateItem.estimate = estimate;

  //   const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, 'code');
  //   wbsTypes[0].wbsHierarchy = wbsHierarchy;

  //   const wbsHierarchy1 = new WbsHierarchy(estimate.id, wbsTypes[1].id, wbsTypes[1].name, 'code');
  //   wbsTypes[1].wbsHierarchy = wbsHierarchy1;
  //   component.estimateItem.wbsItemsByCode = {};//AsArray = new RepositoryById<WbsItemLike>(undefined, undefined);
  //   const wbsItem = new WbsItem(estimate.id, wbsTypes[1].id, wbsTypes[1].name, 'code');
  //   component.estimateItem.updateWbsItemByCode(wbsItem);//wbsItemsAsArray.addByKey(wbsItem, wbsItem.id);
  //   wbsItem.wbsType = estimate.wbsTypes.getAll()[0];
  //   wbsItem.wbsType.wbsHierarchy = new WbsHierarchy(
  //     estimate.id,
  //     wbsTypes[0].id,
  //     wbsTypes[0].name,
  //     'code'
  //   );
  //   //console.log(component.estimateItem);
  //   //console.log(component.estimateItem.wbsItems[0].wbsType);
  //   let selectedIds = { wbsAdded: { code: wbsTypes[1].wbsHierarchy.id }, wbsRemoved: [wbsTypes[0].wbsHierarchy.id] };
  //   component.onWbsListChange(selectedIds);
  //   selectedIds = { wbsAdded: undefined, wbsRemoved: undefined };
  //   component.onWbsListChange(selectedIds);
  //   expect(component.selectedHierWbsTypes.length).toBe(0);
  // });

  // it('onWbsListChange2', () => {
  //   const wbsTypes = estimate.wbsTypes.getAll();

  //   const recs = estimate.estimateItems.getAll();
  //   const item = recs.firstOrDefault(i => i.getWbsItemsAsArray().length > 0);
  //   const wbsItems: WbsItemLike[] = [];
  //   const repwbsitems = item.getWbsItemsAsArray();//.getAll();

  //   const ids = [];

  //   repwbsitems.forEach(w => {
  //     ids.push(w.id);
  //   });

  //   wbsItems.forEach(w => {
  //     item.updateWbsItemByCode(w);//wbsItemsAsArray.add(w);
  //   });

  //   component.estimateItem = item;
  //   component.estimate = estimate;
  //   component.estimateItem.estimate = estimate;

  //   //component.estimateItem.wbsItemsAsArray;//.getAll();
  //   component.estimateItem.wbsItemsByCode = {};//wbsItemsAsArray = new RepositoryById<WbsItemLike>(undefined, undefined);
  //   const wbsItem = new WbsItem(estimate.id, wbsTypes[1].id, wbsTypes[1].name, 'code');
  //   component.estimateItem.updateWbsItemByCode(wbsItem);//wbsItemsAsArray.addByKey(wbsItem, wbsItem.id);
  //   wbsItem.wbsType = estimate.wbsTypes.getAll()[0];
  //   wbsItem.wbsType.wbsHierarchy = new WbsHierarchy(
  //     estimate.id,
  //     wbsTypes[0].id,
  //     wbsTypes[0].name,
  //     'code'
  //   );
  //   component.setupSelectedHierWbsTypes();
  // });

  it('onClose', () => {
    const spy = spyOn(component.close, 'emit');
    component.onClose();
    expect(spy).toHaveBeenCalled();
  });

  it('collapseWbsLists', () => {
    const spy = spyOn(component.collapseChildWbsLists, 'next');
    component.collapseWbsLists('');
    expect(spy).toHaveBeenCalled();
  });

  it('should browse file', () => {
    const event = { stopImmediatePropagation: () => {} } as MouseEvent;
    const spy = spyOn(event, 'stopImmediatePropagation');
    component.fileBrowse(event);
    expect(spy).toHaveBeenCalled();

    component.file = {};
    component.fileBrowse(event);  // else path
    component.onAddImageDivClick(event);

    component.fileRemove(event);
    expect(component.file).toBeNull();

    component.fileRemove(event);  // else path
    component.retryUpload();
  });

  it('on set File', () => {
    component.setFile({ target: {} });

    spyOn(TestBed.inject(CostLibraryItemService), 'uploadImage').and.returnValue(of("1234"));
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
  });
  it('on set File - error', () => {
    spyOn(TestBed.inject(CostLibraryItemService), 'uploadImage').and.returnValue(throwError('error'));
    component.file = 'file';
    const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };

    component.setFile({ target: { files: file } });
    expect(component.file).toBeNull();
    expect(component.errorCode).toBeDefined();
  });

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

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
