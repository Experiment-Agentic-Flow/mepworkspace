import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { setupEstimateComponentMocksBeforeEachAsync, loadEstimateFixture } from './estimate-component-dependencies-mocker.test-utils';
import { exportEstimateOutputToTestReportsFile, validateEstimateCalculations } from './estimate-calculations-validator.test-utils';
import { EstimateComponent } from '../estimate.component';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { CostLibraryItemService, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of } from 'rxjs';

/**
 * High level integration test for the estimate calculations, comparing the actual output of the calculations with expected values defined in JSON fixtures.
 */
fdescribe('EstimateComponent.loadEstimateData', () => {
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

  it('estimate1-scenario1: change takeoffquantity from 10 to 20 for first item', fakeAsync(() => {
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'scenarios/estimate1', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    exportEstimateOutputToTestReportsFile('estimate1-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    const changed = component.viewState.applyUserChange(items[0], 'takeoffQuantity', 20.0, ChangeMethod.CellEdit);
    expect(changed).toBeTrue();

    tick(1000); // wait for the totals to complete
    
    exportEstimateOutputToTestReportsFile('estimate1-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate1-scenario1-expected');
  }));

  it('estimate1-scenario2: change labor total from 0 to 33 for the second item', fakeAsync(() => {
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'scenarios/estimate1', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    exportEstimateOutputToTestReportsFile('estimate1-scenario2-before', component);

    const items = component.estimate.estimateItems.getAll();
    const changed = component.viewState.applyUserChange(items[1], 'costItemsByCode.Labor.total', 33.0, ChangeMethod.CellEdit);
    expect(changed).toBeTrue();
    
    tick(1000); // wait for the totals to complete
    
    exportEstimateOutputToTestReportsFile('estimate1-scenario2-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate1-scenario2-expected');
  }));

  it('estimate1-scenario3: add new costlibrary item', fakeAsync(() => {
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'scenarios/estimate1', component);

    tick(1000); // wait for the totals to complete to have a better "before" snapshot of the calculations

    exportEstimateOutputToTestReportsFile('estimate1-scenario3-before', component);

    const costLibraryItemId = 'cost-library-item-id';
    const libraryId = 'cost-library-id';
    const costLibraryItem = {
      'id': costLibraryItemId,
      'libraryId': libraryId,
      'code': '2100',
      'description': 'Suspended acoustic ceiling tiles, eggcrate, polystyrene, 3/8\' x 3/8\' x 1/2\' cubes',
      'takeoffUnit': 'SF',
      'costs': {
          'Labor': {
              'code': 'CARP',
              'conversion': 0.015684,
              'unit': '',
              'rate': 92.45,
              'quantityAdjustment': 0.0,
              'unitCost': 1.4499858,
              'flags': 0,
              'jobCostCategoryId': null,
              'costTypeId': '1d757a5f-c9d6-4625-a90d-a864b907f94a',
              'costCenterId': ''
          },
          'Material': {
              'code': '',
              'conversion': 0.0,
              'unit': '',
              'rate': 0.0,
              'quantityAdjustment': 0.0,
              'unitCost': 2.01,
              'flags': 0,
              'jobCostCategoryId': null,
              'costTypeId': '1be4fcc6-6e0d-4273-9380-e752d8389fdb',
              'costCenterId': ''
          }
      },
      'workBreakDownIds': {
          'RSMeans#4': '4d4854cd-f146-44d5-b7be-21ec7e358034'
      }
    } as unknown as ItemDto;

    const itemService = TestBed.inject(CostLibraryItemService);
    spyOn(itemService, 'getItemsByIds').and.returnValue(of([costLibraryItem]));
    
    component.addSingleItemToEstimate('calculation-test', 'cost-library-id', costLibraryItemId, '');

    tick(1000); // wait for the totals to complete
    
    exportEstimateOutputToTestReportsFile('estimate1-scenario3-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate1-scenario3-expected', true);
  }));
});