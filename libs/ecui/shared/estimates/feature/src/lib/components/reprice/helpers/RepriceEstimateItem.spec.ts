import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CostDto, CostLibraryItemService, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Estimate, EstimateItem, WbsHierarchy, WbsItem, WbsItemFlags, WbsType } from '@hcworkspace/ecui/shared/estimates/feature';
import { of } from 'rxjs';
import { RepriceDetails, RepriceEstimateItem } from './RepriceEstimateItem';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common'
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { TablePopupComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { BsSimpleModalComponent } from '@hcworkspace/ecui/ui-common';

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

  beforeEach(async() => {
    const costLibraryItemServiceStub = <any>{
      getItemsByIds() {
        return of(results);
      },
    };
    const costLibrariesFacadeStub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      get loadError$() {
        return of("")
      },
      updateCostLibrary: () => {},
      deleteCostLibrary: () => {},
      loadAll() {},
      costLibrariesWithCostCenters: () => {}
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],

      providers: [
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    translation = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translation, 'translate');
    translationSpy.and.returnValue("");
  });
  it('should create', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
    expect(subject).toBeTruthy();
  });

  it('should apply repricing for CostTypes Fields', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);

    subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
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
    subject.applyRepricing(input);
    const results: any[] = [];
    let item = new ItemDto();
    item.id = 'CLItemId';
    item.costs = { Labor: new CostDto() };
    results.push(item);

    spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);
    expect(subject.applyRepricing).toHaveBeenCalled;
  });

  it('should apply repricing for CostTypes Fields with cost centers', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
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
    subject.applyRepricing(input);
    const results: any[] = [];
    let item = new ItemDto();
    item.id = 'CLItemId';
    item.costs = { Labor: new CostDto() };
    results.push(item);
    spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);
    expect(subject.applyRepricing).toHaveBeenCalled;
  });

  it('should show popup for deleted cost centers', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('simpleModal', new BsSimpleModalComponent());
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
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
    const spy = spyOn(adapter, 'show');
    subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
    adapter.confirmClicked(estimateItem);
    subject.applyRepricing(input);
    expect(spy).toHaveBeenCalled();
  });

  describe('WBS updates', () => {  
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    let clItemSvc: CostLibraryItemService;
    let costLibraryFacade: CostLibrariesFacade;
    let estimate = new Estimate('', '');
    let estimateItem = new EstimateItem(estimate, '1');
    let estimateItems: EstimateItem[] = [estimateItem];
    let fieldNames: string[] = [];

    estimateItem.costLibraryItemId = 'CLItemId';

    const wbsType = new WbsType(estimate, 'wbsTypeId', 'BNi Level 1', 'BNi#1');
    const wbsHierarchy = new WbsHierarchy(estimate, "wbsHierarchyId", 'BNi', 'BNi', [wbsType])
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
      clItemSvc = TestBed.inject(CostLibraryItemService);
      costLibraryFacade = TestBed.inject(CostLibrariesFacade);
      subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
    });

    it('should change WBS assignment from one WbsItem to another WbsItem', () => {
      estimateItem.wbsItemsByCode[wbsType.code] = wbsItem;

      fieldNames.push('wbsItemsByCode.BNi#1');
      let input = new RepriceDetails();
      input.estimateItems = estimateItems;
      input.fieldNames = fieldNames;

      const results: ItemDto[] = [];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.costs = { };
      item.workBreakDownIds = {};
      item.workBreakDownIds[wbsType.code] = wbsItem2.id
      results.push(item);

      spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);

      subject.getRepricedEstItemsObservable$.subscribe((results) => {
        expect(estimateItem.wbsItemsByCode[wbsType.code]).toBe(wbsItem2);
      });

      subject.applyRepricing(input);
    });

    it('should change WBS assignment from unassigned to another WbsItem', () => {
      estimateItem.wbsItemsByCode[wbsType.code] = unassignedWbsItem;

      fieldNames.push('wbsItemsByCode.BNi#1');
      let input = new RepriceDetails();
      input.estimateItems = estimateItems;
      input.fieldNames = fieldNames;

      const results: ItemDto[] = [];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.costs = { };
      item.workBreakDownIds = {};
      item.workBreakDownIds[wbsType.code] = wbsItem.id
      results.push(item);

      spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);
      subject.getRepricedEstItemsObservable$.subscribe((results) => {
        expect(estimateItem.wbsItemsByCode[wbsType.code]).toBe(wbsItem);
      });

      subject.applyRepricing(input);
    });

    it('should change WBS assignment from a WbsItem to unassigned', () => {
      estimateItem.wbsItemsByCode[wbsType.code] = wbsItem;

      fieldNames.push('wbsItemsByCode.BNi#1');
      let input = new RepriceDetails();
      input.estimateItems = estimateItems;
      input.fieldNames = fieldNames;

      const results: ItemDto[] = [];
      let item = new ItemDto();
      item.id = 'CLItemId';
      item.costs = { };
      item.workBreakDownIds = {};
      results.push(item);

      spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of(results) as any);
      
      subject.getRepricedEstItemsObservable$.subscribe((results) => {
        expect(estimateItem.wbsItemsByCode[wbsType.code]).toBe(unassignedWbsItem);
      });

      subject.applyRepricing(input);
    });      
  });

  it('should apply repricing for other fields', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
    let estimateItem = new EstimateItem(new Estimate('', ''), '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    let estimateItems: EstimateItem[] = [];
    estimateItems.push(estimateItem);
    let fieldNames: string[] = [];
    fieldNames.push('takeoffunit');
    let input = new RepriceDetails();
    input.estimateItems = estimateItems;
    input.fieldNames = fieldNames;
    subject.applyRepricing(input);
    const results: ItemDto[] = [];
    let item = new ItemDto();
    item.id = 'CLItemId';
    item.costs = { Labor: new CostDto() };
    results.push(item);
    spyOn(clItemSvc, 'getItemsByIds').and.returnValue(of([]) as any);
    expect(subject.applyRepricing).toHaveBeenCalled;
  });

  it('should call costsRepricing function', () => {
    const clItemSvc = TestBed.inject(CostLibraryItemService);
    const adapter = new ModalAdapter('tablePopupModal', new BsComponentModalComponent(), new TablePopupComponent());
    const costLibraryFacade = TestBed.inject(CostLibrariesFacade);
    subject = new RepriceEstimateItem(clItemSvc, costLibraryFacade, [adapter], translation);
    let estimate = new Estimate('', '');
    let estimateItem = new EstimateItem(estimate, '1');
    estimateItem.costLibraryItemId = 'CLItemId';
    const fieldName = 'costItemsByCode.Labor.rate';
    let sourceValue = new CostDto();
    sourceValue.rate = 10;
    const propertyName = 'rate';
    subject.costsRepricing(estimateItem, fieldName, sourceValue, propertyName);
    expect(subject.costsRepricing).toHaveBeenCalled;
    sourceValue = new CostDto();
    subject.costsRepricing(estimateItem, fieldName, sourceValue, propertyName);
    expect(subject.costsRepricing).toHaveBeenCalled;
    expect(subject.itemRepriced).toBeTruthy();
  });
});
