import { Component, Input } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimatesComponent } from './estimates.component';

class MockRouter {
  public navigate() {}
}

@Component({ selector: 'mep-hcui-estimate-grid', template: 'content' })
class ViewEstimatesStubComponent {
  @Input() allEstimatesCopy: HcuiEstimate[];
}

describe('EstimatesComponent', () => {
  beforeEach(waitForAsync(() => {
    const estimateFacadeStub = <any>{
      get allEstimates$() {
        return of();
      },
      get loaded$() {
        return of();
      },
      loadThumbNails(a) {},
      clearSelectedEstimate() {},
      selectEstimate(id: string) {},
      disconnectDuplicateEstimateHub(){},
      duplicateEstimateHubConnection: () => {},
    };

    const activatedRouteMock = <any>{
      paramMap: of({
        get() {},
      }),
      queryParams: of({}),
      url: of([]),
    };

    const stateServiceStub = <any>{
      get isAuthenticated$() {
        return of();
      },

      selectedProjectId$: of(),
      featureFlagData$: of({
        TruEst_OpenFromProjectSight: true,
        TruEst_DEV_DuplicateEstimate: false
      }),
      featureDevBreadcrumbs$: EMPTY,
      userId$: EMPTY,
      setProjectId() {},
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule, StoreModule.forRoot({}), TranslocoTestingModule],
      declarations: [EstimatesComponent, ViewEstimatesStubComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        Store,
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: Router, useClass: MockRouter },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const testfixture = TestBed.createComponent(EstimatesComponent);
    const component = testfixture.componentInstance;
    testfixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the estimates list view when user is authenticated', () => {
    const estimateFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id' } as Estimate]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();
    getTestScheduler().flush(); // Emit values
    testfixture.detectChanges(); // Update elements

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map((e) => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeDefined();
  });

  it('should NOT display the estimates list view when user is not authenticated', () => {
    const estimateFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([]));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map((e) => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeUndefined();
  });

  it('should load from queryParams, with non-existant estimate', () => {
    const testId = '1234';
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    let estimates = [{ id: 'some other id' } as Estimate];

    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.featureFlagData$ = <any>of({
      TruEst_OpenFromProjectSight: true,
    });

    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return null;
      },
    });
    activatedRouteSub.queryParams = <any>of({ id: testId });
    activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

    const estimateFacadeStub = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of(estimates));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    spyOn(estimateFacadeStub, 'selectEstimate');

    const fixture = TestBed.createComponent(EstimatesComponent);
    const component = fixture.componentInstance as EstimatesComponent;

    fixture.detectChanges();
    expect(component.queryParamsEstimateId).toBe(testId);
    expect(estimateFacadeStub.selectEstimate).not.toHaveBeenCalled();
  });

  it('should load from queryParams with existing estimate', () => {
    const testId = '1234';
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    let estimates = [{ id: testId } as Estimate];

    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.featureFlagData$ = of({
      TruEst_OpenFromProjectSight: true,
    } as FeatureToggleData);

    activatedRouteSub.paramMap = of({
      get(param) {
        return null;
      },
    });

    activatedRouteSub.queryParams = of({ id: testId });
    activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

    const estimateFacadeStub = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of(estimates));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    spyOn(estimateFacadeStub, 'selectEstimate');

    const fixture = TestBed.createComponent(EstimatesComponent);

    fixture.detectChanges();
    expect(estimateFacadeStub.selectEstimate).toHaveBeenCalled();
  });

  it('should call setProjectId with the projectId if the projectId is not null and not empty', () => {
    const stateServiceStub = TestBed.inject(StateService);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return 'test';
      },
    });
    activatedRouteSub.queryParams = of({});
    activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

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
    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return null;
      },
    });
    activatedRouteSub.queryParams = of({});
    activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

    stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');
    stateServiceStub.selectedProjectId$ = of('test');

    const fixture = TestBed.createComponent(EstimatesComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    expect(component.projectId).toBe('test');
    expect(stateServiceStub.setProjectId).not.toHaveBeenCalled();
  });

  [true, false].forEach((testCase) => {
    it('should set featureDevBreadcrumbs with stateService.featureDevBreadcrumbs$', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureDevBreadcrumbs$ = of(testCase);

      const fixture = TestBed.createComponent(EstimatesComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.featureDevBreadcrumbs).toEqual(testCase);
    });
  });

  it('should call duplicateEstimateHubConnection and set userId with stateService.userId$ when TruEst_DEV_DuplicateEstimate is true', () => {
    const stateService = TestBed.inject(StateService);
    const userId = 'UserId';
    stateService.userId$ = of(userId);
    stateService.featureFlagData$ = of({
      TruEst_DEV_DuplicateEstimate: true,
    } as FeatureToggleData);

    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const duplicateHubConnectionSpy = spyOn(estimatesFacade, 'duplicateEstimateHubConnection');

    const fixture = TestBed.createComponent(EstimatesComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.userId).toEqual(userId);
    expect(duplicateHubConnectionSpy).toHaveBeenCalledOnceWith(userId);
  });

  it('should call duplicateEstimateHubConnection when TruEst_DEV_DuplicateEstimate is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureFlagData$ = of({
      TruEst_DEV_DuplicateEstimate: false,
    } as FeatureToggleData);

    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const duplicateHubConnectionSpy = spyOn(estimatesFacade, 'duplicateEstimateHubConnection');

    const fixture = TestBed.createComponent(EstimatesComponent);
    fixture.componentInstance;
    fixture.detectChanges();

    expect(duplicateHubConnectionSpy).not.toHaveBeenCalled();
  });


  it('should call disconnectDuplicateEstimateHub with the userId when TruEst_DEV_DuplicateEstimate is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const userId = 'userId1';
    stateService.userId$ = of(userId);
    stateService.featureFlagData$ = of({
      TruEst_DEV_DuplicateEstimate: true,
    } as FeatureToggleData);

    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const disconnectDuplicateHubSpy = spyOn(estimatesFacade, 'disconnectDuplicateEstimateHub');

    const fixture = TestBed.createComponent(EstimatesComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.ngOnDestroy();

    expect(disconnectDuplicateHubSpy).toHaveBeenCalledOnceWith(userId);
  });

  it('should not call disconnectDuplicateEstimateHub when TruEst_DEV_DuplicateEstimate is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureFlagData$ = of({
      TruEst_DEV_DuplicateEstimate: true,
    } as FeatureToggleData);

    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const disconnectDuplicateHubSpy = spyOn(estimatesFacade, 'disconnectDuplicateEstimateHub');

    const fixture = TestBed.createComponent(EstimatesComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.ngOnDestroy();

    expect(disconnectDuplicateHubSpy).not.toHaveBeenCalled();
  });
});
