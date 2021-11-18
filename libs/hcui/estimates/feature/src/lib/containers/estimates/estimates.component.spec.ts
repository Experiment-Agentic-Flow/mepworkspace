import { Component, Input } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { Store, StoreModule } from 'node_modules/@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimatesComponent } from './estimates.component';

class MockRouter {
  public navigate() {}
}

@Component({ selector: 'mep-estimate-grid', template: 'content' })
class ViewEstimatesStubComponent {
  @Input() allEstimatesCopy: HcuiEstimate[];
}

describe('EstimatesComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const estimateFacadeStub = <any>{
        get allEstimates$() {
          return of();
        },
        get loaded$() {
          return of();
        },
        loadThumbNails(a) {},
        clearSelectedEstimate() {}
      };

      const activatedRouteMock = <any>{
        paramMap: of({
          get() {},
        }),
      };

      const stateServiceStub = <any>{
        get isAuthenticated$() {
          return of();
        },
        selectedProjectId$: of(),
        featureFlagData$: EMPTY,
        setProjectId() {},
        get featureProjects$() {
          return of();
        },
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
    })
  );

  it('should create', () => {
    const testfixture = TestBed.createComponent(EstimatesComponent);
    const component = testfixture.componentInstance;
    testfixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the estimates list view when user is authenticated', () => {
    const estimateFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimateFacadeStub, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id' }]));
    spyOnProperty(estimateFacadeStub, 'loaded$').and.returnValue(of(true));

    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(hot('-a--', { a: true }));
    spyOnProperty(stateServiceStub, 'featureProjects$').and.returnValue(of(false));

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
    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'featureProjects$').and.returnValue(of(false));

    const testfixture = TestBed.createComponent(EstimatesComponent);
    testfixture.detectChanges();

    const viewEstimateStub: ViewEstimatesStubComponent = testfixture.debugElement
      .queryAll(By.directive(ViewEstimatesStubComponent))
      .map((e) => e.injector.get(ViewEstimatesStubComponent))[0];

    expect(viewEstimateStub).toBeUndefined();
  });

  it('should call setProjectId with the projectId if the projectId is not null and not empty', () => {
    const stateServiceStub = TestBed.inject(StateService);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return 'test';
      },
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
    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return null;
      },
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
});
