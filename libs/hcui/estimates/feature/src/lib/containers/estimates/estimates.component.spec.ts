import { Component, Input, provideZoneChangeDetection, signal, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, ParamMap, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimatesComponent } from './estimates.component';

class MockRouter {
  public navigate() {}
}

@Component({
  selector: 'mep-hcui-estimate-grid',
  template: 'content',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class ViewEstimatesStubComponent {
  @Input() allEstimatesCopy: HcuiEstimate[];
}

describe('EstimatesComponent', () => {
  let estimateFacadeStub: Partial<HcuiEstimatesFacade>;
  let activatedRouteStub: Partial<ActivatedRoute>;
  let projectsApiStub: Partial<ProjectsApi>;
  let authenticateApiStub: Partial<AuthenticateApi>;

  beforeEach(async () => {
    estimateFacadeStub = MockService(HcuiEstimatesFacade, {
      allEstimatesInfo$: of(),
      loaded$: of(),
      isOnManageEstimate$: of(),
      isOnCopyEstimateWithTakeoff: signal(false),
    });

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

    authenticateApiStub = <AuthenticateApi>{
      get isAuthenticated$() {
        return of({});
      },
      get userId$() {
        return of({});
      },
    };

    projectsApiStub = <ProjectsApi>{
      get selectedProjectId$() {
        return of({});
      },
      get allProjects$() {
        return of({});
      },
      setProjectWithoutAccess(projectId: string) {},
      selectProject(projectId: string) {},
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
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        { provide: Router, useClass: MockRouter },
        { provide: ProjectsApi, useFactory: () => projectsApiStub },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
        provideZoneChangeDetection(),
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
      estimateFacadeStub.allEstimatesInfo$ = of([{ id: 'estimate-id' } as Estimate]);
      estimateFacadeStub.loaded$ = of(true);

      jest.spyOn(authenticateApiStub, 'isAuthenticated$', 'get').mockReturnValue(hot('-a--', { a: true }));

      const testfixture = TestBed.createComponent(EstimatesComponent);
      testfixture.detectChanges();

      estimateFacadeStub.allEstimatesInfo$.subscribe(() => {
        const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
          .queryAll(By.directive(ViewEstimatesStubComponent))
          .map((e) => e.injector.get(ViewEstimatesStubComponent))[0];

        expect(viewEstimateStub).toBeDefined();
      });
    });

    it('should NOT display the estimates list view when user is not authenticated', () => {
      estimateFacadeStub.allEstimatesInfo$ = of([]);
      jest.spyOn(authenticateApiStub, 'isAuthenticated$', 'get').mockReturnValue(hot('-a--', { a: false }));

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

      jest.spyOn(activatedRouteStub, 'paramMap', 'get').mockReturnValue(
        of({
          get(param) {
            return null;
          },
        } as ParamMap)
      );
      jest.spyOn(activatedRouteStub, 'queryParams', 'get').mockReturnValue(of({ id: testId }));
      jest
        .spyOn(activatedRouteStub, 'url', 'get')
        .mockReturnValue(of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]));

      estimateFacadeStub.allEstimatesInfo$ = of(estimates);
      estimateFacadeStub.loaded$ = of(true);

      jest.spyOn(estimateFacadeStub, 'loadAndSelectEstimate');

      const fixture = TestBed.createComponent(EstimatesComponent);
      const component = fixture.componentInstance as EstimatesComponent;

      fixture.detectChanges();
      expect(component.queryParamsEstimateId).toBe(testId);
      expect(estimateFacadeStub.loadAndSelectEstimate).not.toHaveBeenCalled();
    });

    it('should load from queryParams with existing estimate', () => {
      const testId = '1234';
      let estimates = [{ id: testId } as Estimate];

      jest.spyOn(activatedRouteStub, 'paramMap', 'get').mockReturnValue(
        of({
          get(param) {
            return null;
          },
        } as ParamMap)
      );
      jest.spyOn(activatedRouteStub, 'queryParams', 'get').mockReturnValue(of({ id: testId }));
      jest
        .spyOn(activatedRouteStub, 'url', 'get')
        .mockReturnValue(of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]));

      estimateFacadeStub.allEstimatesInfo$ = of(estimates);
      estimateFacadeStub.loaded$ = of(true);

      jest.spyOn(estimateFacadeStub, 'loadAndSelectEstimate');

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(estimateFacadeStub.loadAndSelectEstimate).toHaveBeenCalled();
    });

    it('should get the projectId from state and NOT call setProjectId if the projectId is not in the route', () => {
      jest.spyOn(activatedRouteStub, 'paramMap', 'get').mockReturnValue(
        of({
          get(param) {
            return null;
          },
        } as ParamMap)
      );
      jest
        .spyOn(activatedRouteStub, 'url', 'get')
        .mockReturnValue(of([{ path: 'something' }, { path: 'create-estimate' }] as UrlSegment[]));

      projectsApiStub.setProjectWithoutAccess = jest.fn().mockImplementation();
      jest.spyOn(projectsApiStub, 'selectedProjectId$', 'get').mockReturnValue(of('test'));

      const fixture = TestBed.createComponent(EstimatesComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      expect(component.projectId).toBe('test');
      expect(projectsApiStub.setProjectWithoutAccess).not.toHaveBeenCalled();
    });

    it('should call setProjectId with the projectId if the projectId is found in the loaded projects', () => {
      jest.spyOn(activatedRouteStub, 'paramMap', 'get').mockReturnValue(
        of({
          get(param) {
            return 'id1';
          },
        } as ParamMap)
      );
      jest.spyOn(activatedRouteStub, 'queryParams', 'get').mockReturnValue(of({}));
      jest
        .spyOn(activatedRouteStub, 'url', 'get')
        .mockReturnValue(of([{ path: 'something' }, { path: 'estimate' }] as UrlSegment[]));

      jest.spyOn(projectsApiStub, 'selectProject');
      jest.spyOn(projectsApiStub, 'allProjects$', 'get').mockReturnValue(
        of([
          { id: 'id1', name: 'name1' },
          { id: 'id2', name: 'name2' },
        ] as Project[])
      );

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(projectsApiStub.selectProject).toHaveBeenCalledWith('id1');
    });

    it('should call setProjectWithoutAccess with the projectId if the projectId is not found in the loaded projects because is a project without access', () => {
      jest.spyOn(activatedRouteStub, 'paramMap', 'get').mockReturnValue(
        of({
          get(param) {
            return 'test';
          },
        } as ParamMap)
      );
      jest.spyOn(activatedRouteStub, 'queryParams', 'get').mockReturnValue(of({}));
      jest
        .spyOn(activatedRouteStub, 'url', 'get')
        .mockReturnValue(of([{ path: 'something' }, { path: 'estimates' }] as UrlSegment[]));

      jest.spyOn(projectsApiStub, 'setProjectWithoutAccess');
      jest.spyOn(projectsApiStub, 'allProjects$', 'get').mockReturnValue(
        of([
          { id: 'id1', name: 'name1' },
          { id: 'id2', name: 'name2' },
        ] as Project[])
      );

      const fixture = TestBed.createComponent(EstimatesComponent);

      fixture.detectChanges();
      expect(projectsApiStub.setProjectWithoutAccess).toHaveBeenCalledWith('test');
    });

    [true, false].forEach((isOnManageEstimate) => {
      it('should set isOnManageEstimate based on value from estimatesFacade', () => {
        estimateFacadeStub.isOnManageEstimate$ = of(isOnManageEstimate);

        const fixture = TestBed.createComponent(EstimatesComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isOnManageEstimate).toEqual(isOnManageEstimate);
      });
    });
  });

  [
    { isOnManageEstimate: true, isOnCopyEstimateWithTakeoff: true, result: false },
    { isOnManageEstimate: false, isOnCopyEstimateWithTakeoff: false, result: true },
  ].forEach((testData) => {
    it('should check if component can be deactivated based on isOnManageEstimate and isOnCopyEstimateWithTakeoff', () => {
      estimateFacadeStub.isOnManageEstimate$ = of(testData.isOnManageEstimate);
      estimateFacadeStub.isOnCopyEstimateWithTakeoff = signal(testData.isOnCopyEstimateWithTakeoff);

      const fixture = TestBed.createComponent(EstimatesComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.canDeactivate()).toEqual(testData.result);
    });
  });
});
