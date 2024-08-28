import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllEstimatesComponent } from './all-estimates.component';
import { StateService } from '../../application-services/state.service';
import { Component, Input } from '@angular/core';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { By } from '@angular/platform-browser';
import { EMPTY, Observable, of } from 'rxjs';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MockService } from 'ng-mocks';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { ProjectsApiService } from 'libs/shared/platform/projects/data-access/src/lib/api-services/projects-api.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({ selector: 'mep-hcui-all-estimate-grid', template: 'content' })
class HcuiAllEstimateGridStubComponent {
  @Input() allEstimates: HcuiEstimate[];
}

describe('AllEstimatesComponent', () => {
  let component: AllEstimatesComponent;
  let fixture: ComponentFixture<AllEstimatesComponent>;
  let estimateFacadeStub: Partial<HcuiEstimatesFacade>;
  let stateServiceStub: Partial<StateService>;
  let projectsApi: ProjectsApi;
  let mepDialogService: MepDialogService;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    estimateFacadeStub = MockService(HcuiEstimatesFacade);
    estimateFacadeStub.isOnManageEstimate$ = of();
    spyOnAllFunctions(estimateFacadeStub);

    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.getFeatureFlagStatus = () => of(false);

    stateServiceStub = <StateService>{
      get isAuthenticated$() {
        return of({});
      },
      get userId$() {
        return of({});
      },
    };
    spyOnAllFunctions(stateServiceStub);

    projectsApi = MockService(ProjectsApiService);
    projectsApi.deletedProjectsIds$ = of([]);
    spyOnAllFunctions(projectsApi);

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AllEstimatesComponent, HcuiAllEstimateGridStubComponent],
      providers: [
        { provide: HcuiEstimatesFacade, useValue: estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: MepDialogService, useValue: mepDialogService },
      ],
    }).compileComponents();

    estimateFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    projectsApi = TestBed.inject(ProjectsApi);
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AllEstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should display the mep-hcui-all-estimate-grid when user is authenticated', () => {
      spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(of(true));

      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = fixture.debugElement
        .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
        .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];

      expect(viewEstimateGridStub).toBeDefined();
    });

    it('should not display the mep-hcui-all-estimate-grid when user is not authenticated', () => {
      spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(of(false));

      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = fixture.debugElement
        .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
        .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];

      expect(viewEstimateGridStub).not.toBeDefined();
    });
  });

  describe('ngOnInit', () => {
    it('should call clearSelectedEstimate from estimatesFacade', () => {
      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      expect(estimateFacadeStub.clearSelectedEstimate).toHaveBeenCalledTimes(1);
    });

    it('should call resetSelectedProject from projectsApi', () => {
      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      expect(projectsApi.resetSelectedProject).toHaveBeenCalledTimes(1);
    });

    it('should call createEstimateHubConnection from estimatesFacade when TruEst_DEV_CreateEstimateIssue is false', () => {
      const userId = 'user-id';
      spyOnProperty(stateServiceStub, 'userId$').and.returnValue(of(userId));

      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      expect(estimateFacadeStub.createEstimateHubConnection).toHaveBeenCalledWith(userId);
    });

    it('should not call createEstimateHubConnection from estimatesFacade when TruEst_DEV_CreateEstimateIssue is true', () => {
      featureFlagsApi.getFeatureFlagStatus = () => of(true);

      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      expect(estimateFacadeStub.createEstimateHubConnection).toHaveBeenCalledTimes(0);
    });
  });

  describe('canDeactivate', () => {
    [true, false].forEach((isOnManageEstimate) => {
      it('should check if component can be deactivated based on isOnManageEstimate', () => {
        estimateFacadeStub.isOnManageEstimate$ = of(isOnManageEstimate);

        fixture = TestBed.createComponent(AllEstimatesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.canDeactivate()).toEqual(!isOnManageEstimate);
      });
    });

    [
      {
        deletedProjectsIds: ['id1', 'id2'],
        selectedEstimateProjectId: 'id3',
        isOnManageEstimate: false,
      },
      {
        deletedProjectsIds: ['id1', 'id2'],
        selectedEstimateProjectId: 'id3',
        isOnManageEstimate: true,
      },
    ].forEach(({ deletedProjectsIds, selectedEstimateProjectId, isOnManageEstimate }) => {
      it('should let component be deactivated when the selected estimate project is not deleted in Connect and the user is not editing the estimate ', () => {
        projectsApi.deletedProjectsIds$ = of(deletedProjectsIds);
        estimateFacadeStub.selectedEstimateProjectId$ = of(selectedEstimateProjectId);
        estimateFacadeStub.isOnManageEstimate$ = of(isOnManageEstimate);
        const expectedValue = !deletedProjectsIds.includes(selectedEstimateProjectId) && !isOnManageEstimate;

        fixture = TestBed.createComponent(AllEstimatesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.canDeactivate()).toEqual(expectedValue);
      });
    });

    it('should let component be deactivated when the selected estimate project is deleted in Connect and the user is not editing the estimate and the user confirms in dialog ', fakeAsync((
      done
    ) => {
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimateFacadeStub.selectedEstimateProjectId$ = of('id1');
      estimateFacadeStub.isOnManageEstimate$ = of(false);

      fixture = TestBed.createComponent(AllEstimatesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      result$.subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: false,
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        title: 'mepEstimates.projectUnavailable.title',
        message: 'mepEstimates.projectUnavailable.message',
        primaryButtonText: 'mepEstimates.projectUnavailable.okButtonMessage',
        dialogWidth: '475px',
        useInnerHTML: true,
      } as MEPDialogOptions);
    }));

    it('should not let component be deactivated when the selected estimate project is deleted in Connect and the user is not editing the estimate until the user confirms in dialog ', fakeAsync((
      done
    ) => {
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimateFacadeStub.selectedEstimateProjectId$ = of('id1');
      estimateFacadeStub.isOnManageEstimate$ = of(false);

      fixture = TestBed.createComponent(AllEstimatesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      result$.subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: false,
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        title: 'mepEstimates.projectUnavailable.title',
        message: 'mepEstimates.projectUnavailable.message',
        primaryButtonText: 'mepEstimates.projectUnavailable.okButtonMessage',
        dialogWidth: '475px',
        useInnerHTML: true,
      } as MEPDialogOptions);
    }));
  });
});
