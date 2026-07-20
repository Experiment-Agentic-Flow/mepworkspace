import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import {
  CostDto,
  CostLibrary,
  CostLibraryDto,
  CostLibraryItemService,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostItem,
  CostType,
  Estimate,
  EstimateItem,
  WbsHierarchy,
  WbsItem,
  WbsItemFlags,
  WbsType,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { of, ReplaySubject, Observable } from 'rxjs';
import { RepriceEstimateItem } from './reprice-estimate-item';
import { RepriceDetails } from './reprice-details';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { TablePopupComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { BsSimpleModalComponent } from '@hcworkspace/ecui/ui-common';
import { RepositoryById } from '@hcworkspace/ecui/utils-common';

describe('RepriceEstimateItem', () => {
  let translation;
  let subject: RepriceEstimateItem;
  let fixture: ComponentFixture<RepriceEstimateItem>;
  const results: ItemDto[] = [];
  let item = new ItemDto();
  item.id = 'CLItemId';
  item.costs = { 'Labor@East': new CostDto() };
  item.costs['Labor@East'].costCenterId = 'CostcenterID';
  item.costs['Labor@East'].conversion = 8;
  results.push(item);
  let item2 = new ItemDto();
  item2.libraryId = 'LibraryID';
  item2.id = 'CLItemId2';
  item2.costs = { Labor: new CostDto() };
  item2.costs['Labor'].conversion = 8;
  item2.costs['Labor'].rate = 11;
  results.push(item2);

  let getRepricedEstItemsSubject: ReplaySubject<any>;
  let getRepricedEstItemsObservable$: Observable<any>;

  const costLibraries = [
    {
      id: 'LibraryID1@3',
      isOnline: true,
      name: 'CL 2',
      isDefault: true,
      workBreakdownTypeIds: ['1', '2'],
    } as CostLibrary,
    { id: '2@4', isOnline: true, name: 'CL 1', workBreakdownTypeIds: [] } as CostLibrary,
    { id: 'LibraryId', isOnline: true, name: 'CL 3', workBreakdownTypeIds: [] } as CostLibrary,
  ];

  beforeEach(async () => {
    const costLibraryItemServiceStub = <any>{
      getItemsByIds() {
        return of(results);
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],

      providers: [
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    translation = TestBed.inject(TranslocoService);
    const translationSpy = jest.spyOn(translation, 'translate');
    translationSpy.mockReturnValue('');
    getRepricedEstItemsSubject = new ReplaySubject<any>(1);
    getRepricedEstItemsObservable$ = getRepricedEstItemsSubject.asObservable();
  });
  it('should create when constructed with valid dependencies', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    expect(subject).toBeTruthy();
    expect(subject.repriceComplete).toBe(false);
    expect(subject.items).toEqual([]);
    expect(subject.estimateItems).toEqual([]);
    expect(subject.modalAdapters).toEqual([adapter]);
  });

  it('should apply repricing when field names contain cost type fields', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());

    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let fieldNames: string[] = [];
    fieldNames.push('costItemsByCode.Labor.conversionByUnit');
    fieldNames.push('costItemsByCode.Labor.rate');
    let input = new RepriceDetails();
    input.estimateItems = estimateItems;
    input.libraryId = subject.originalCLId;
    input.fieldNames = fieldNames;
    subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

    expect(subject.repriceComplete).toBe(true);
    expect(subject.items.length).toBeGreaterThan(0);
    expect(subject.estimateItems.length).toBeGreaterThan(0);
    expect(subject.costLibraries).toBe(costLibraries);
  });

  it('should delete estimate cost item when field name contains cost type not present in the cost library item', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());

    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId2';
    estimateItem.costLibraryId = 'LibraryID';

    // Some seriously circular object references here are necessary to set up the test case.
    // The cost item must be connected to the cost type, and the cost type must be connected to the estimate item and also directy to its cost items.
    const equipmentCostType = new CostType(new Estimate('', ''), 'Equipment', 'Equipment', 'Equipment');
    const equipmentCostItem = new CostItem(estimateItem.estimateId, 'equipmentId');
    equipmentCostType.costItems.add(equipmentCostItem);
    equipmentCostItem.costType = equipmentCostType;
    equipmentCostItem.conversion = 1;
    equipmentCostItem.rate = 33;
    equipmentCostItem.estimateItem = estimateItem;
    estimateItem.costItemsByCode['Equipment'] = equipmentCostItem;

    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);

    let fieldNames: string[] = [];
    fieldNames.push('costItemsByCode.Labor.conversion');
    fieldNames.push('costItemsByCode.Labor.rate');
    fieldNames.push('costItemsByCode.Equipment.conversion');
    fieldNames.push('costItemsByCode.Equipment.rate');

    let input = new RepriceDetails();
    input.estimateItems = estimateItems;
    input.libraryId = subject.originalCLId;
    input.fieldNames = fieldNames;

    expect(estimateItem.costItemsByCode['Equipment']).not.toBe(undefined);
    subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

    expect(subject.estimateItems[0].costItemsByCode['Equipment']).toBe(undefined);
    expect(subject.repriceComplete).toBe(true);
    expect(subject.items.length).toBeGreaterThan(0);
    expect(subject.estimateItems.length).toBeGreaterThan(0);
    expect(subject.costLibraries).toBe(costLibraries);
  });

  it('should apply repricing with no cost centers on the cost library item or estimate item', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());

    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    const estimate = new Estimate('', '');

    let estimateItem = new EstimateItem(estimate, '1');
    estimateItem.costLibraryItemId = 'CLItemId2';
    estimateItem.costLibraryId = 'LibraryID';

    // Some seriously circular object references here are necessary to set up the test case.
    // The cost item must be connected to the cost type, and the cost type must be connected to the estimate item and also directy to its cost items.
    // Also, the cost type must be connected to the estimate as well as the cost items
    const laborCostType = new CostType(estimate, 'Labor', 'Labor', 'Labor');
    estimate.costTypes = new RepositoryById<CostType>();
    estimate.costTypes.add(laborCostType);
    const laborCostItem = new CostItem(estimateItem.estimateId, 'laborId');
    laborCostType.costItems.add(laborCostItem);
    laborCostItem.costType = laborCostType;
    laborCostItem.conversion = 1; //reprices to 8
    laborCostItem.rate = 33; //reprices to 11
    laborCostItem.estimateItem = estimateItem;
    estimateItem.costItemsByCode['Labor'] = laborCostItem;

    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);

    let fieldNames: string[] = [];
    fieldNames.push('costItemsByCode.Labor.conversion');
    fieldNames.push('costItemsByCode.Labor.rate');
    fieldNames.push('costItemsByCode.Equipment.conversion');
    fieldNames.push('costItemsByCode.Equipment.rate');

    let input = new RepriceDetails();
    input.estimateItems = estimateItems;
    input.libraryId = subject.originalCLId;
    input.fieldNames = fieldNames;

    expect(estimateItem.costItemsByCode['Labor'].conversion).toBe(1); //should reprice to 8
    expect(estimateItem.costItemsByCode['Labor'].rate).toBe(33); //should reprice to 11
    subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

    expect(subject.estimateItems[0].costItemsByCode['Labor'].conversion).toBe(8);
    expect(subject.estimateItems[0].costItemsByCode['Labor'].rate).toBe(11);
    expect(subject.repriceComplete).toBe(true);
    expect(subject.items.length).toBeGreaterThan(0);
    expect(subject.estimateItems.length).toBeGreaterThan(0);
    expect(subject.costLibraries).toBe(costLibraries);
  });

  it('should apply repricing when field names contain cost type fields with matching cost centers', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());

    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let fieldNames: string[] = [];
    fieldNames.push('costItemsByCode.Labor.rate');
    let input = new RepriceDetails();
    input.costCenterId = 'CostcenterID';
    input.libraryId = 'LibraryID';
    input.estimateItems = estimateItems;
    input.fieldNames = fieldNames;
    subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

    expect(subject.repriceComplete).toBe(false);
    expect(subject.items.length).toBeGreaterThan(0);
    expect(subject.costCenterId).toBe('CostcenterID');
    expect(subject.libraryId).toBe('LibraryID');
  });

  it('should show simpleModal popup when cost center is not found in repriced items', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('simpleModal', new BsSimpleModalComponent());

    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    estimateItem.costLibraryId = 'LibraryID';
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let fieldNames: string[] = [];
    fieldNames.push('costItemsByCode.Labor.rate');
    let input = new RepriceDetails();
    input.costCenterId = 'CostcenterID';
    input.libraryId = 'LibraryID';
    input.estimateItems = estimateItems;
    input.fieldNames = fieldNames;
    const spy = jest.spyOn(adapter, 'show');
    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(subject.repriceComplete).toBe(false);
  });

  describe('WBS updates', () => {
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    let clItemSvc: CostLibraryItemService;

    let estimate = new Estimate('', '');
    let estimateItem = new EstimateItem(estimate, '1');
    let estimateItems: EstimateItem[] = [estimateItem];
    let fieldNames: string[] = [];

    estimateItem.costLibraryItemId = 'CLItemId';

    const wbsType = new WbsType(estimate, 'wbsTypeId', 'BNi Level 1', 'BNi#1');
    const wbsHierarchy = new WbsHierarchy(estimate, 'wbsHierarchyId', 'BNi', 'BNi', [wbsType]);
    const wbsItem = new WbsItem(estimateItem.estimate, 'wbsItemId', 'WbsItemName', 'WbsItemCode', wbsType);
    const wbsItem2 = new WbsItem(estimateItem.estimate, 'wbsItemId2', 'WbsItem2Name', 'WbsItem2Code', wbsType);
    const unassignedWbsItem = new WbsItem(estimateItem.estimate, 'estItemId', '', '', wbsType);
    unassignedWbsItem.wbsItemFlags |= WbsItemFlags.IsUnassignedWbs;

    wbsType.wbsHierarchy = wbsHierarchy;
    wbsType.wbsItems.add(wbsItem);
    wbsType.wbsItems.add(wbsItem2);
    wbsType.wbsItems.add(unassignedWbsItem);

    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsType);
    estimate.wbsItems.add(wbsItem);
    estimate.wbsItems.add(wbsItem2);
    estimate.wbsItems.add(unassignedWbsItem);

    beforeEach(() => {
      fieldNames = [];
      estimateItem.wbsItemsByCode = {};
      clItemSvc = TestBed.inject(CostLibraryItemService);
      subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    });

    it('should change WBS assignment from one WbsItem to another when repricing', () => {
      estimateItem.wbsItemsByCode[wbsType.code] = wbsItem;

      fieldNames.push('wbsItemsByCode.BNi#1');
      let input = new RepriceDetails();
      input.estimateItems = estimateItems;
      input.fieldNames = fieldNames;

      const results: ItemDto[] = [];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.costs = {};
      item.workBreakDownIds = {};
      item.workBreakDownIds[wbsType.code] = wbsItem2.id;
      results.push(item);

      jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);

      subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

      expect(estimateItem.wbsItemsByCode[wbsType.code]).toBe(wbsItem2);
      expect(subject.repriceComplete).toBe(true);
      expect(subject.repricedItemIds).toContain(estimateItem.id);
    });

    it('should change WBS assignment from unassigned to another WbsItem when repricing', () => {
      estimateItem.wbsItemsByCode[wbsType.code] = unassignedWbsItem;

      fieldNames.push('wbsItemsByCode.BNi#1');
      let input = new RepriceDetails();
      input.estimateItems = estimateItems;
      input.fieldNames = fieldNames;

      const results: ItemDto[] = [];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.costs = {};
      item.workBreakDownIds = {};
      item.workBreakDownIds[wbsType.code] = wbsItem.id;
      results.push(item);

      jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);

      subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

      expect(estimateItem.wbsItemsByCode[wbsType.code]).toBe(wbsItem);
      expect(subject.repriceComplete).toBe(true);
      expect(subject.repricedItemIds).toContain(estimateItem.id);
    });

    it('should change WBS assignment from a WbsItem to unassigned when repricing', () => {
      estimateItem.wbsItemsByCode[wbsType.code] = wbsItem;

      fieldNames.push('wbsItemsByCode.BNi#1');
      let input = new RepriceDetails();
      input.estimateItems = estimateItems;
      input.fieldNames = fieldNames;

      const results: ItemDto[] = [];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.costs = {};
      item.workBreakDownIds = {};
      results.push(item);

      jest.spyOn(clItemSvc, 'getItemsByIds').mockReturnValue(of(results) as any);

      subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

      const wbsItemResult = estimateItem.wbsItemsByCode[wbsType.code];
      expect(wbsItemResult).toBe(unassignedWbsItem);
      expect(subject.repriceComplete).toBe(true);
      expect(subject.repricedItemIds).toContain(estimateItem.id);
    });
  });

  it('should apply repricing when field names contain non-cost non-wbs fields', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let fieldNames: string[] = [];
    fieldNames.push('takeoffunit');
    let input = new RepriceDetails();
    input.estimateItems = estimateItems;
    input.fieldNames = fieldNames;
    subject.applyRepricing(input, getRepricedEstItemsSubject, costLibraries);

    expect(subject.repriceComplete).toBe(true);
    expect(subject.items.length).toBeGreaterThan(0);
  });

  it('should set itemRepriced to true and update field value when cost value changes', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());

    subject = new RepriceEstimateItem(clItemSvc, [adapter], translation);
    let estimate = new Estimate('', '');
    let estimateItem = new EstimateItem(estimate, '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    const fieldName = 'costItemsByCode.Labor.rate';
    const propertyName = 'rate';

    let sourceValue = new CostDto();
    sourceValue.rate = 10;
    subject.costsRepricing(estimateItem, fieldName, sourceValue, propertyName);
    expect(subject.itemRepriced).toBe(true);

    // zero rate becomes undefined — same as current field state, so itemRepriced stays true
    sourceValue = new CostDto();
    subject.costsRepricing(estimateItem, fieldName, sourceValue, propertyName);
    expect(subject.itemRepriced).toBe(true);
  });
});
