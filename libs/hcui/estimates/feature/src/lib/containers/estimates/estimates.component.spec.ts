import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, ParamMap, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimatesComponent } from './estimates.component';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MockService } from 'ng-mocks';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

class MockRouter {
  public navigate() {}
}

@Component({ selector: 'mep-hcui-estimate-grid', template: 'content' })
class ViewEstimatesStubComponent {
  @Input() allEstimatesCopy: HcuiEstimate[];
}

describe('EstimatesComponent', () => {
  let estimateFacadeStub: Partial<HcuiEstimatesFacade>;
  let activatedRouteStub: Partial<ActivatedRoute>;
  let stateServiceStub: Partial<StateService>;
  let projectsApiStub: Partial<ProjectsApi>;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    estimateFacadeStub = <HcuiEstimatesFacade>{
      get allEstimatesInfo$() {
        return of({});
      },
      get loaded$() {
        return of({});
      },
      get isOnManageEstimate$() {
        return of({});
      },
      clearSelectedEstimate() {},
      selectEstimate(id: string) {},
      disconnectCreateEstimateHub(userId: string) {},
      createEstimateHubConnection(userId: string) {},
    };

    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.getFeatureFlagStatus = () => of(false);

    activatedRouteStub = <ActivatedRoute>{
      get paramMap() {
        return of({
          get(param) {},
        });
      },
      get queryParams() {
        return of({});
      },
      get url() {
        return of({});
      },
    };

    stateServiceStub = <StateService>{
      get isAuthenticated$() {
        return of({});
      },
      get selectedProjectId$() {
        return of({});
      },
      get allUserProjects$() {
        return of({});
      },
      get userId$() {
        return of({});
      },
      setProjectId(projectId) {},
    };

    projectsApiStub = <ProjectsApi>{
      setProjectWithoutAccess(projectId: string) {},
    };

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
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: Router, useClass: MockRouter },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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

  describe('Constructor', () => {
    it('should display the estimates list view when user is authenticated', () => {
      spyOnProperty(estimateFacadeStub, 'allEstimatesInfo$').and.returnValue(of([{ id: 'estimate-id' } as Estimate]));
      spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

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
      spyOnProperty(estimateFacadeStub, 'allEstimatesInfo$').and.returnValue(of([]));
      spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: false }));

      const testfixture = TestBed.createComponent(EstimatesComponent);
      testfixture.detectChanges();

      const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
        .queryAll(By.directive(ViewEstimatesStubComponent))
        .map((e) => e.injector.get(ViewEstimatesStubComponent))[0];

      expect(viewEstimateStub).toBeUndefined();
    });
  });

  describe('ngOnInit', () => {
    it('should load from queryParams, with non-existant estimate', () => {
      const testId = '1234';
      let estimates = [{ id: 'some other id' } as Estimate];

      spyOnProperty(activatedRouteStub, 'paramMap').and.returnValue(
        of({
          get(param) {
            return null;
          },
        } as ParamMap)
      );
      spyOnProperty(activatedRouteStub, 'queryParams').and.returnValue(of({ id: testId }));
      spyOnProperty(activatedRouteStub, 'url').and.returnValue(
        of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[])
      );

      spyOnProperty(estimateFacadeStub, 'allEstimatesInfo$').and.returnValue(of(estimates));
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
      let estimates = [{ id: testId } as Estimate];

      spyOnProperty(activatedRouteStub, 'paramMap').and.returnValue(
        of({
          get(param) {
            return null;
          },
        } as ParamMap)
      );
      spyOnProperty(activatedRouteStub, 'queryParams').and.returnValue(of({ id: testId }));
      spyOnProperty(activatedRouteStub, 'url').and.returnValue(
        of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[])
      );

      spyOnProperty(estimateFacadeStub, 'allEstimatesInfo$').and.returnValue(of(estimates));
      spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

      spyOn(estimateFacadeStub, 'selectEstimate');

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(estimateFacadeStub.selectEstimate).toHaveBeenCalled();
    });

    it('should get the projectId from state and NOT call setProjectId if the projectId is not in the route', () => {
      spyOnProperty(activatedRouteStub, 'paramMap').and.returnValue(
        of({
          get(param) {
            return null;
          },
        } as ParamMap)
      );
      spyOnProperty(activatedRouteStub, 'url').and.returnValue(
        of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[])
      );

      stateServiceStub.setProjectId = jasmine.createSpy('setProjectId');
      spyOnProperty(stateServiceStub, 'selectedProjectId$').and.returnValue(of('test'));

      const fixture = TestBed.createComponent(EstimatesComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      expect(component.projectId).toBe('test');
      expect(stateServiceStub.setProjectId).not.toHaveBeenCalled();
    });

    it('should call setProjectId with the projectId if the projectId is found in the loaded projects', () => {
      spyOnProperty(activatedRouteStub, 'paramMap').and.returnValue(
        of({
          get(param) {
            return 'id1';
          },
        } as ParamMap)
      );
      spyOnProperty(activatedRouteStub, 'queryParams').and.returnValue(of({}));
      spyOnProperty(activatedRouteStub, 'url').and.returnValue(
        of([{ path: 'something' }, { path: 'estimate' }] as UrlSegment[])
      );

      spyOn(stateServiceStub, 'setProjectId');
      spyOnProperty(stateServiceStub, 'allUserProjects$').and.returnValue(
        of([
          { id: 'id1', name: 'name1' },
          { id: 'id2', name: 'name2' },
        ] as ProjectResponse[])
      );

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(stateServiceStub.setProjectId).toHaveBeenCalledWith('id1');
    });

    it('should call setProjectWithoutAccess with the projectId if the projectId is not found in the loaded projects because is a project without access', () => {
      spyOnProperty(activatedRouteStub, 'paramMap').and.returnValue(
        of({
          get(param) {
            return 'test';
          },
        } as ParamMap)
      );
      spyOnProperty(activatedRouteStub, 'queryParams').and.returnValue(of({}));
      spyOnProperty(activatedRouteStub, 'url').and.returnValue(
        of([{ path: 'something' }, { path: 'estimates' }] as UrlSegment[])
      );

      spyOn(projectsApiStub, 'setProjectWithoutAccess');
      spyOnProperty(stateServiceStub, 'allUserProjects$').and.returnValue(
        of([
          { id: 'id1', name: 'name1' },
          { id: 'id2', name: 'name2' },
        ] as ProjectResponse[])
      );

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(projectsApiStub.setProjectWithoutAccess).toHaveBeenCalledWith('test');
    });

    it('should call createEstimateHubConnection and set userId with stateService.userId$  when TruEst_DEV_CreateEstimateIssue is false', () => {
      const userId = 'UserId';
      spyOnProperty(stateServiceStub, 'userId$').and.returnValue(of(userId));

      const createEstimateHubConnectionSpy = spyOn(estimateFacadeStub, 'createEstimateHubConnection');

      const fixture = TestBed.createComponent(EstimatesComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.userId).toEqual(userId);
      expect(createEstimateHubConnectionSpy).toHaveBeenCalledOnceWith(userId);
    });

    it('should not call createEstimateHubConnection when TruEst_DEV_CreateEstimateIssue is true ', () => {
      const createEstimateHubConnectionSpy = spyOn(estimateFacadeStub, 'createEstimateHubConnection');

      featureFlagsApi.getFeatureFlagStatus = () => of(true);

      const fixture = TestBed.createComponent(EstimatesComponent);
      fixture.detectChanges();

      expect(createEstimateHubConnectionSpy).toHaveBeenCalledTimes(0);
    });

    [true, false].forEach((isOnManageEstimate) => {
      it('should set isOnManageEstimate based on value from estimatesFacade', () => {
        spyOnProperty(estimateFacadeStub, 'isOnManageEstimate$').and.returnValue(of(isOnManageEstimate));

        const fixture = TestBed.createComponent(EstimatesComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isOnManageEstimate).toEqual(isOnManageEstimate);
      });
    });

    it('should call disconnectCreateEstimateHub with the userId when TruEst_DEV_CreateEstimateIssue is false', () => {
      const userId = 'userId1';
      spyOnProperty(stateServiceStub, 'userId$').and.returnValue(of(userId));

      const disconnectCreateEstimateHubSpy = spyOn(estimateFacadeStub, 'disconnectCreateEstimateHub');

      const fixture = TestBed.createComponent(EstimatesComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.ngOnDestroy();

      expect(disconnectCreateEstimateHubSpy).toHaveBeenCalledOnceWith(userId);
    });

    it('should not call disconnectCreateEstimateHub when TruEst_DEV_CreateEstimateIssue is true', () => {
      const disconnectCreateEstimateHubSpy = spyOn(estimateFacadeStub, 'disconnectCreateEstimateHub');

      featureFlagsApi.getFeatureFlagStatus = () => of(true);

      const fixture = TestBed.createComponent(EstimatesComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.ngOnDestroy();

      expect(disconnectCreateEstimateHubSpy).toHaveBeenCalledTimes(0);
    });
  });

  [true, false].forEach((isOnManageEstimate) => {
    it('should check if component can be deactivated based on isOnManageEstimate', () => {
      spyOnProperty(estimateFacadeStub, 'isOnManageEstimate$').and.returnValue(of(isOnManageEstimate));

      const fixture = TestBed.createComponent(EstimatesComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.canDeactivate()).toEqual(!isOnManageEstimate);
    });
  });
});
