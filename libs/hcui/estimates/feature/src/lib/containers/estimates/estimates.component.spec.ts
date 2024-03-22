import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimatesComponent } from './estimates.component';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

class MockRouter {
  public navigate() { }
}

@Component({ selector: 'mep-hcui-estimate-grid', template: 'content' })
class ViewEstimatesStubComponent {
  @Input() allEstimatesCopy: HcuiEstimate[];
}

describe('EstimatesComponent', () => {
  beforeEach(async () => {
    const estimateFacadeStub = <any>{
      get allEstimates$() {
        return of();
      },
      get loaded$() {
        return of();
      },
      loadThumbNails(a) { },
      clearSelectedEstimate() { },
      selectEstimate(id: string) { },
      disconnectDuplicateEstimateHub() { },
      duplicateEstimateHubConnection: () => { },
    };

    const activatedRouteMock = <any>{
      paramMap: of({
        get() { },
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
        TruEst_DEV_DuplicateEstimate: false,
      }),
      userId$: EMPTY,
      setProjectId() { },
    };

    const licenseFacadeStub = <LicenseFacade>{
      featureDevEstimatesLandingPage$: of(false)
    };

    const projectsApiStub = <ProjectsApi>{
      setProjectWithoutAccess(projectId) {},
    }

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        DevextremeTestDoublesModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [EstimatesComponent, ViewEstimatesStubComponent],
      providers: [
        Store,
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: Router, useClass: MockRouter },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ProjectsApi, useFactory: () => projectsApiStub },
      ],
    }).compileComponents();
  });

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
    const licenseFacade = TestBed.inject(LicenseFacade);
    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return 'test';
      },
    });
    activatedRouteSub.queryParams = of({});
    activatedRouteSub.url = of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]);

    stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');
    stateServiceStub.allUserProjects$ = of([]);

    licenseFacade.featureDevEstimatesLandingPage$ = of(false);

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

  it('should not call duplicateEstimateHubConnection when TruEst_DEV_DuplicateEstimate is false', () => {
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

  it('should not call disconnectDuplicateEstimateHub when TruEst_DEV_DuplicateEstimate is false', () => {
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

  describe("featureDevEstimatesLandingPage$", () => {
    it('should call setProjectId with the projectId if the projectId is found in the loaded projects', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      const licenseFacade = TestBed.inject(LicenseFacade);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'id1';
        },
      });
      activatedRouteSub.queryParams = of({});
      activatedRouteSub.url = of([{ path: 'something' }, { path: 'estimates' }] as UrlSegment[]);

      stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');
      stateServiceStub.allUserProjects$ = of([{ id: 'id1', name: 'name1' }, { id: 'id2', name: 'name2' }] as ProjectResponse[]);

      licenseFacade.featureDevEstimatesLandingPage$ = of(true);

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(stateServiceStub.setProjectId).toHaveBeenCalledWith('id1');
    });

    it('should call setProjectWithoutAccess with the projectId if the projectId is not found in the loaded projects because is a project without access', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const projectsApi = TestBed.inject(ProjectsApi);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'test';
        },
      });
      activatedRouteSub.queryParams = of({});
      activatedRouteSub.url = of([{ path: 'something' }, { path: 'estimates' }] as UrlSegment[]);

      projectsApi.setProjectWithoutAccess = jasmine.createSpy('setProjectWithoutAccess');
      stateServiceStub.allUserProjects$ = of([{ id: 'id1', name: 'name1' }, { id: 'id2', name: 'name2' }] as ProjectResponse[]);

      licenseFacade.featureDevEstimatesLandingPage$ = of(true);

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(projectsApi.setProjectWithoutAccess).toHaveBeenCalledWith('test');
    });
  });
});
