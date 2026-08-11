import { Component, Input, signal, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { AllEstimatesComponent } from './all-estimates.component';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-hcui-all-estimate-grid',
  template: 'content',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class HcuiAllEstimateGridStubComponent {
  @Input() allEstimates: HcuiEstimate[];
}

describe('AllEstimatesComponent', () => {
  let component: AllEstimatesComponent;
  let fixture: ComponentFixture<AllEstimatesComponent>;
  let estimateFacadeStub: Partial<HcuiEstimatesFacade>;
  let projectsApi: ProjectsApi;
  let mepDialogService: MepDialogService;
  let authenticateApi: AuthenticateApi;

  beforeEach(() => {
    estimateFacadeStub = MockService(HcuiEstimatesFacade, {
      isOnManageEstimate$: of(),
      isOnCopyEstimateWithTakeoff: signal(false),
    });
    spyOnAllFunctions(estimateFacadeStub);

    authenticateApi = <AuthenticateApi>{
      get isAuthenticated$() {
        return of({});
      },
      get userId$() {
        return of({});
      },
    };
    spyOnAllFunctions(authenticateApi);

    projectsApi = MockService(ProjectsApi, {
      resetSelectedProject: jest.fn(),
      deletedProjectsIds$: of([]),
    });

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
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: AuthenticateApi, useValue: authenticateApi },
        provideZoneChangeDetection(),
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
      jest.spyOn(authenticateApi, 'isAuthenticated$', 'get').mockReturnValue(of(true));

      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = fixture.debugElement
        .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
        .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];

      expect(viewEstimateGridStub).toBeDefined();
    });

    it('should not display the mep-hcui-all-estimate-grid when user is not authenticated', () => {
      jest.spyOn(authenticateApi, 'isAuthenticated$', 'get').mockReturnValue(of(false));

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

    [true, false].forEach((isOnCopyEstimateWithTakeoff) => {
      it('should check if component can be deactivated based on isOnCopyEstimateWithTakeoff if isOnManageEstimate is false', () => {
        estimateFacadeStub.isOnManageEstimate$ = of(false);
        estimateFacadeStub.isOnCopyEstimateWithTakeoff = signal(isOnCopyEstimateWithTakeoff);

        fixture = TestBed.createComponent(AllEstimatesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.canDeactivate()).toEqual(!isOnCopyEstimateWithTakeoff);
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
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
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
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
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
