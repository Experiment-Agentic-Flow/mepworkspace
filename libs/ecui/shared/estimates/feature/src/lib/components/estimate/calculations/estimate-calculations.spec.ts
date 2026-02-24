import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { setupEstimateComponentMocksBeforeEachAsync, loadEstimateFixture } from './estimate-component-dependencies-mocker.test-utils';
import { exportEstimateOutputToTestReportsFile, validateEstimateCalculations } from './estimate-calculations-validator.test-utils';
import { EstimateComponent } from '../estimate.component';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';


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

  it('change takeoffquantity from 10 to 20 for first item', fakeAsync(() => {
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'scenarios/estimate1', component);

    tick(1000); // wait for the totals to complete
    exportEstimateOutputToTestReportsFile('estimate1-scenario1-before', component);

    const items = component.estimate.estimateItems.getAll();
    const changed = component.viewState.applyUserChange(items[0], 'takeoffQuantity', 20.0, ChangeMethod.CellEdit);
    expect(changed).toBeTrue();

    tick(1000); // wait for the totals to complete
    
    exportEstimateOutputToTestReportsFile('estimate1-scenario1-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate1-scenario1-expected');
  }));

  it('change labor total from 0 to 33 for the second item', fakeAsync(() => {
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'scenarios/estimate1', component);

    tick(1000); // wait for the totals to complete
    exportEstimateOutputToTestReportsFile('estimate1-scenario2-before', component);

    const items = component.estimate.estimateItems.getAll();
    const changed = component.viewState.applyUserChange(items[1], 'costItemsByCode.Labor.total', 33.0, ChangeMethod.CellEdit);
    expect(changed).toBeTrue();

    tick(1000); // wait for the totals to complete
    
    exportEstimateOutputToTestReportsFile('estimate1-scenario2-after', component);

    validateEstimateCalculations(component, 'scenarios/estimate1-scenario2-expected');
  }));
});