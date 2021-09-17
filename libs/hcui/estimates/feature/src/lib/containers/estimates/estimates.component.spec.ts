import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesComponent } from './estimates.component';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from "@angular/router";
import { EMPTY, of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { By } from '@angular/platform-browser';
import { hot, getTestScheduler } from 'jasmine-marbles';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';

class MockRouter { public navigate() { }; }

@Component({ selector: 'mep-create', template: 'content' })
class CreateEstimateStubComponent { }

@Component({ selector: 'mep-estimate-list', template: 'content' })
class ViewEstimatesStubComponent { @Input() allEstimatesCopy: Estimate[]; }

describe('EstimatesComponent', () => {
  beforeEach(waitForAsync(() => {
    const estimateFacadeStub = <any>{
      get allEstimates$() { return of(); },
      get loaded$() { return of(); },
      fetchThumbNails(a) { }
    };

    const activatedRouteMock = <any>{
      paramMap: of({
        get() { }
      })
    };

    const stateServiceStub = <any>{
      get isAuthenticated$() { return of(); },
      selectedProjectId$: of(),
      featureFlagData$: EMPTY,
      setProjectId(){},
      get featureProjects$() { return of(); },
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule, StoreModule.forRoot({}), TranslocoTestingModule],
      declarations: [EstimatesComponent, CreateEstimateStubComponent, ViewEstimatesStubComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        Store,
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: Router, useClass: MockRouter }
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const testfixture = TestBed.createComponent(EstimatesComponent);
    const component = testfixture.componentInstance;
    testfixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the create estimate view when there are no existing estimates', () => {
    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([]));

    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));
    stateServiceStub.featureFlagData$ = of(<any>{TruEst_NewEstimates: false});

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements

    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];

    expect(createEstimateStub).toBeDefined();
  });

  it('should NOT display the create estimate view when there are existing estimates', () => {
    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id' }]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.featureFlagData$ = of(<any>{TruEst_NewEstimates: false});

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];

    expect(createEstimateStub).toBeUndefined();
  });

  it('SHOULD display the create estimate view when estimates are subsequently marked as not loaded or empty', () => {
    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(hot('-a--b', { a: true, b: false }));
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(hot('-a--b', { a: [{}], b: [] }));

    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));
    stateServiceStub.featureFlagData$ = of(<any>{TruEst_NewEstimates: false});
    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges() // Initial subscription
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements

    const createEstimateStub: CreateEstimateStubComponent = testfixture.debugElement
      .queryAll(By.directive(CreateEstimateStubComponent))
      .map(e => e.injector.get(CreateEstimateStubComponent))[0];

    expect(createEstimateStub).toBeTruthy();
  });

  it('should display the estimates list view when there are existing estimates', () => {
    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id' }]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));
    spyOnProperty(stateServiceStub, 'featureProjects$').and.returnValue(of(false));

    stateServiceStub.featureFlagData$ = of(<any>{TruEst_NewEstimates: false});
    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges() // Update elements

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map(e => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeDefined();
  });

  it('should NOT display the estimates list view when there are no existing estimates', () => {
    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([]));
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.featureFlagData$ = of(<any>{TruEst_NewEstimates: false});
    spyOnProperty(stateServiceStub, 'featureProjects$').and.returnValue(of(false));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map(e => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeUndefined();
  });

  it('should call setProjectId with the projectId if the projectId is not null and not empty', () => {
    const stateServiceStub = TestBed.inject(StateService);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    activatedRouteSub.paramMap = <any>of(
      {
        get(param) {
          return 'test';
        }
      });

    stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');

    const fixture = TestBed.createComponent(EstimatesComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    expect(component.projectId).toBe('test');
    expect(stateServiceStub.setProjectId).toHaveBeenCalledWith('test');
  });

  it('should get the projectId from state and NOT call setProjectId if the projectId is not in the route', () => {
    const stateServiceStub = TestBed.inject(StateService);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    activatedRouteSub.paramMap = <any>of(
      {
        get(param) {
          return null;
        }
      });

    stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');
    stateServiceStub.selectedProjectId$ = of('test');
    spyOnProperty(stateServiceStub, 'featureProjects$').and.returnValue(of(false));

    const fixture = TestBed.createComponent(EstimatesComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    expect(component.projectId).toBe('test');
    expect(stateServiceStub.setProjectId).not.toHaveBeenCalled();
  });

  it('should filter the estimates list with projectId when featureProjects is set', () => {

    const stateServiceStub = TestBed.inject(StateService);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    activatedRouteSub.paramMap = <any>of(
      {
        get(param) {
          return null;
        }
      });

    stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');
    stateServiceStub.selectedProjectId$ = of('test');
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));
    spyOnProperty(stateServiceStub, 'featureProjects$').and.returnValue(of(true));

    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id', projectId:'test' }]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const fixture = TestBed.createComponent(EstimatesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.projectId).toBe('test');
    expect(component.estimatesExist).toBeTruthy();
  });
});
