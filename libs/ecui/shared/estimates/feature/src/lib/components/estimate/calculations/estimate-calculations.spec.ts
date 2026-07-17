import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import {
  setupEstimateComponentMocksBeforeEachAsync,
  loadEstimateFixture,
} from './estimate-component-dependencies-mocker.test-utils';
import {
  exportEstimateOutputToTestReportsFile,
  validateEstimateCalculations,
} from './estimate-calculations-validator.test-utils';
import { EstimateComponent } from '../estimate.component';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { CostLibraryItemService, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of } from 'rxjs';
import { EstimateItem } from '../../../data/estimate-item';
import { CostItem } from '../../../data/cost-item';
import { AdjustmentMethod } from '@hcworkspace/ecui/shared/cost-types/model';
import { TotalsPageItem } from '../../../data/totalspageitem';

/**
 * High level integration test for the estimate calculations, comparing the actual output of the calculations with expected values defined in JSON fixtures.
 */
describe('EstimateComponent.loadEstimateData', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;

  // TestBed setup
  beforeEach(async () => {
    await setupEstimateComponentMocksBeforeEachAsync();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function fieldNameLabor(fieldName: keyof CostItem): string {
    return EstimateItem.nameof('costItemsByCode') + '.Labor.' + fieldName;
  }

  function fieldNameMat(fieldName: keyof CostItem): string {
    return EstimateItem.nameof('costItemsByCode') + '.Material.' + fieldName;
  }

  function fieldNameEquip(fieldName: keyof CostItem): string {
    return EstimateItem.nameof('costItemsByCode') + '.Equipment.' + fieldName;
  }

  function fieldNameSubs(fieldName: keyof CostItem): string {
    return EstimateItem.nameof('costItemsByCode') + '.Subcontractor.' + fieldName;
  }

  function fieldNameOther(fieldName: keyof CostItem): string {
    return EstimateItem.nameof('costItemsByCode') + '.Other.' + fieldName;
  }

  it('estimate1-scenario3-addcostlibraryitem: add new costlibrary item', fakeAsync(() => {
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'scenarios/estimate1', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate1-scenario3-before', component);

    const costLibraryItemId = 'cost-library-item-id';
    const libraryId = 'cost-library-id';
    const costLibraryItem = {
      id: costLibraryItemId,
      libraryId: libraryId,
      code: '2100',
      description: "Suspended acoustic ceiling tiles, eggcrate, polystyrene, 3/8' x 3/8' x 1/2' cubes",
      takeoffUnit: 'SF',
      costs: {
        Labor: {
          code: 'CARP',
          conversion: 0.015695,
          unit: '',
          rate: 94.3,
          quantityAdjustment: 0.0,
          unitCost: 1.4800385,
          flags: 0,
          jobCostCategoryId: null,
          costTypeId: '1d757a5f-c9d6-4625-a90d-a864b907f94a',
          costCenterId: '',
        },
        Material: {
          code: '',
          conversion: 0.0,
          unit: '',
          rate: 0.0,
          quantityAdjustment: 0.0,
          unitCost: 2.99,
          flags: 0,
          jobCostCategoryId: null,
          costTypeId: '1be4fcc6-6e0d-4273-9380-e752d8389fdb',
          costCenterId: '',
        },
      },
      workBreakDownIds: {
        'RSMeans#4': '4d4854cd-f146-44d5-b7be-21ec7e358034',
      },
    } as unknown as ItemDto;

    const itemService = TestBed.inject(CostLibraryItemService);
    jest.spyOn(itemService, 'getItemsByIds').mockReturnValue(of([costLibraryItem]));

    component.addSingleItemToEstimate('calculation-test', 'cost-library-id', costLibraryItemId, '');

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate1-scenario3-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate1-scenario3-addcostlibraryitem-expected', true);
  }));

  it('estimate2-scenario1-costitem-quantity: change cost item quantity to 20 (labor hours, mat qty, equip hours, subs hours)', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('quantity'), 20.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('quantity'), 20.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('quantity'), 20.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('quantity'), 20.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario1-costitem-quantity-expected');
  }));

  it('estimate2-scenario2-costitem-conversion: change cost item conversion to 10 (labor productivity, mat conversion, equip productivity, subs productivity)', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('conversion'), 10.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('conversion'), 10.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('conversion'), 10.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('conversion'), 10.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario2-costitem-conversion-expected');
  }));

  it('estimate2-scenario3-costitem-quantityadjustment: change cost item quantity adjustment to 1.5 (labor factor, equip factor, subs factor) and 50% for mat waste', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('quantityAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('quantityAdjustment'),
      50,
      ChangeMethod.CellEdit
    ); // adjustMethod is markupPercent for material
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('quantityAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('quantityAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario3-costitem-quantityadjustment-expected');
  }));

  it('estimate2-scenario4-costitem-convadjustment: change cost item conversion adjusted to 2 (labor prod adjusted, mat conv adjusted, equip prod adjusted, subs prod adjusted)', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('conversionAdjusted'),
      2,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('conversionAdjusted'),
      2,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('conversionAdjusted'),
      2,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('conversionAdjusted'),
      2,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario4-costitem-convadjustment-expected');
  }));

  it('estimate2-scenario5-costitem-rate: change cost item rate to 80 (labor rate, mat price, equip rate)', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('rate'), 80, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('rate'), 80, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('rate'), 80, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario5-costitem-rate-expected');
  }));

  it('estimate2-scenario6-costitem-costadjustment: change cost item cost adjustment to 1.5', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 1.5, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('costAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustment'),
      1.5,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario6-costitem-costadjustment-expected');
  }));

  it('estimate2-scenario7-costitem-rateadjusted: change cost item rate adjusted to 80 (labor rate adjusted, mat price adjusted, equip rate adjusted)', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('rateAdjusted'), 80, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('rateAdjusted'), 80, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('rateAdjusted'), 80, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario7-costitem-rateadjusted-expected');
  }));

  it('estimate2-scenario8-costitem-unitcost: change cost item unit cost to 88 for all cost items', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('unitCost'), 88, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('unitCost'), 88, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('unitCost'), 88, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('unitCost'), 88, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[4], fieldNameOther('unitCost'), 88, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario8-costitem-unitcost-expected');
  }));

  it('estimate2-scenario9-costitem-unitcostadjusted: change cost item unit cost to 55 for all cost items', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('unitCostAdjusted'),
      55,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('unitCostAdjusted'),
      55,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('unitCostAdjusted'),
      55,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('unitCostAdjusted'),
      55,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[4], fieldNameOther('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('unitCostAdjusted'),
      55,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario9-costitem-unitcostadjusted-expected');
  }));

  it('estimate2-scenario10-costitem-total: change cost item total for all cost items', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('total'), 440, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('total'), 660, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('total'), 880, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('total'), 1100, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[4], fieldNameOther('total'), 1320, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario10-costitem-total-expected');
  }));

  it('estimate2-scenario11-costitem-totaladjusted: change cost item unit cost to 55 for all cost items', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[0], fieldNameLabor('totalAdjusted'), 55, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('totalAdjusted'), 55, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[2], fieldNameEquip('totalAdjusted'), 55, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('totalAdjusted'), 55, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(items[4], fieldNameOther('costAdjustment'), 2, ChangeMethod.CellEdit);
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[4], fieldNameOther('totalAdjusted'), 55, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario11-costitem-totaladjusted-expected');
  }));

  it('estimate2-scenario12-costitem-costadjmethod-markuppercent: change all cost item cost adjustment methods to MarkupPercent', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustmentMethod'),
      AdjustmentMethod.MarkupPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('costAdjustmentMethod'),
      AdjustmentMethod.MarkupPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 50, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustmentMethod'),
      AdjustmentMethod.MarkupPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('costAdjustmentMethod'),
      AdjustmentMethod.MarkupPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 50, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustmentMethod'),
      AdjustmentMethod.MarkupPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(
      component,
      'scenarios/estimate2-scenario12-costitem-costadjmethod-markuppercent-expected'
    );
  }));

  it('estimate2-scenario13-costitem-costadjmethod-markupamount: change all cost item cost adjustment methods to MarkupAmount', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustmentMethod'),
      AdjustmentMethod.MarkupAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('costAdjustmentMethod'),
      AdjustmentMethod.MarkupAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 50, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustmentMethod'),
      AdjustmentMethod.MarkupAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('costAdjustmentMethod'),
      AdjustmentMethod.MarkupAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 50, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustmentMethod'),
      AdjustmentMethod.MarkupAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(
      component,
      'scenarios/estimate2-scenario13-costitem-costadjmethod-markupamount-expected'
    );
  }));

  it('estimate2-scenario14-costitem-costadjmethod-discountpercent: change all cost item cost adjustment methods to DiscountPercent', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustmentMethod'),
      AdjustmentMethod.DiscountPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('costAdjustmentMethod'),
      AdjustmentMethod.DiscountPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 50, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustmentMethod'),
      AdjustmentMethod.DiscountPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('costAdjustmentMethod'),
      AdjustmentMethod.DiscountPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 50, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustmentMethod'),
      AdjustmentMethod.DiscountPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustment'),
      50,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(
      component,
      'scenarios/estimate2-scenario14-costitem-costadjmethod-discountpercent-expected'
    );
  }));

  it('estimate2-scenario15-costitem-costadjmethod-discountamount: change all cost item cost adjustment methods to DiscountAmount', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustmentMethod'),
      AdjustmentMethod.DiscountAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustment'),
      10,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('costAdjustmentMethod'),
      AdjustmentMethod.DiscountAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 10, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustmentMethod'),
      AdjustmentMethod.DiscountAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustment'),
      10,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('costAdjustmentMethod'),
      AdjustmentMethod.DiscountAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 10, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustmentMethod'),
      AdjustmentMethod.DiscountAmount,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustment'),
      10,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(
      component,
      'scenarios/estimate2-scenario15-costitem-costadjmethod-discountamount-expected'
    );
  }));

  it('estimate2-scenario16-costitem-costadjmethod-marginpercent: change all cost item cost adjustment methods to MarginPercent', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;
    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustmentMethod'),
      AdjustmentMethod.MarginPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[0],
      fieldNameLabor('costAdjustment'),
      25,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[1],
      fieldNameMat('costAdjustmentMethod'),
      AdjustmentMethod.MarginPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[1], fieldNameMat('costAdjustment'), 25, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustmentMethod'),
      AdjustmentMethod.MarginPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[2],
      fieldNameEquip('costAdjustment'),
      25,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[3],
      fieldNameSubs('costAdjustmentMethod'),
      AdjustmentMethod.MarginPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(items[3], fieldNameSubs('costAdjustment'), 25, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustmentMethod'),
      AdjustmentMethod.MarginPercent,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);
    changed = component.viewState.applyUserChange(
      items[4],
      fieldNameOther('costAdjustment'),
      25,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(
      component,
      'scenarios/estimate2-scenario16-costitem-costadjmethod-marginpercent-expected'
    );
  }));

  it('estimate2-scenario17-estitem-total: change item total with no existing cost items, a User one will get created', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(items[5], EstimateItem.nameof('total'), 5.0, ChangeMethod.CellEdit);
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario17-estitem-total-expected');
  }));

  it('estimate2-scenario18-estitem-unitcost: change item unitcost with no existing cost items, a User one will get created', fakeAsync(() => {
    const estimateId = '70e6bc06-a0e3-4265-bfcb-d561edd7d34d';
    let changed = false;

    loadEstimateFixture(estimateId, 'scenarios/estimate2', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    changed = component.viewState.applyUserChange(
      items[5],
      EstimateItem.nameof('totalUnitCost'),
      5.0,
      ChangeMethod.CellEdit
    );
    expect(changed).toBe(true);

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate2-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate2-scenario18-estitem-unitcost-expected');
  }));

  it('estimate3-scenario20-totalspageitem-filter: activate markup with filter', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[1].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario20-totalspageitem-filter-expected');
  }));

  it('estimate3-scenario21-totalspageitem-costtype: activate markup with cost type restriction', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[2].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario21-totalspageitem-costtype-expected');
  }));

  it('estimate3-scenario22-totalspageitem-ref: activate markup that references another (activated) markup', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[2].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });
    component.totalsPageItemFieldChanged({
      id: items[3].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario22-totalspageitem-ref-expected');
  }));

  it('estimate3-scenario23-totalspageitem-taxable: activate markup that applies to only taxable items', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[4].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario23-totalspageitem-taxable-expected');
  }));

  it('estimate3-scenario24-totalspageitem-perhour: activate per-hour markup', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[5].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario24-totalspageitem-perhour-expected');
  }));

  it('estimate3-scenario25-totalspageitem-lumpsum: activate lump sum markup', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[6].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario25-totalspageitem-lumpsum-expected');
  }));

  it('estimate3-scenario26-totalspageitem-margin-percent: activate lump sum markup', fakeAsync(() => {
    const estimateId = '82ddf3e1-4f82-4891-9f01-5b5bf5aebd9d';

    loadEstimateFixture(estimateId, 'scenarios/estimate3', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-before', component);

    const items = component.estimate.totalsPageItems.getAll().sort((a, b) => TotalsPageItem.sort(a, b));
    component.totalsPageItemFieldChanged({
      id: items[7].id,
      fieldName: TotalsPageItem.nameof('active'),
      oldValue: false,
      newValue: true,
    });

    tick(1000); // wait for the totals to complete

    //exportEstimateOutputToTestReportsFile('estimate3-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate3-scenario26-totalspageitem-margin-percent-expected');
  }));
});
