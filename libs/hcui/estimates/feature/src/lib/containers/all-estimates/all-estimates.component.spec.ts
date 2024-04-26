import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllEstimatesComponent } from './all-estimates.component';
import { StateService } from '../../application-services/state.service';
import { Component, Input } from '@angular/core';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({ selector: 'mep-hcui-all-estimate-grid', template: 'content' })
class HcuiAllEstimateGridStubComponent {
  @Input() allEstimates: HcuiEstimate[];
}

describe('AllEstimatesComponent', () => {
  let component: AllEstimatesComponent;
  let fixture: ComponentFixture<AllEstimatesComponent>;
  let estimateFacadeStub: Partial<HcuiEstimatesFacade>;
  let stateServiceStub: Partial<StateService>;

  beforeEach(() => {
    estimateFacadeStub = <HcuiEstimatesFacade>{
      get isOnManageEstimate$() {
        return of({});
      },
      disconnectDuplicateEstimateHub(userId: string) { },
      duplicateEstimateHubConnection(userId: string) { },
    };

    stateServiceStub = <StateService>{
      get isAuthenticated$() {
        return of({});
      },
      get userId$() {
        return of({});
      },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [AllEstimatesComponent, HcuiAllEstimateGridStubComponent],
      providers: [
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();

    spyOnAllFunctions(stateServiceStub);
    spyOnAllFunctions(estimateFacadeStub);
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
    it('should call duplicateEstimateHubConnection from estimatesFacade', () => {
      const userId = 'user-id';
      spyOnProperty(stateServiceStub, 'userId$').and.returnValue(of(userId));

      fixture = TestBed.createComponent(AllEstimatesComponent);
      fixture.detectChanges();

      expect(estimateFacadeStub.duplicateEstimateHubConnection).toHaveBeenCalledWith(userId);
    });

    [
      true, false
    ].forEach((isOnManageEstimate) => {
      it('should set isOnManageEstimate based on value from estimatesFacade', () => {
        spyOnProperty(estimateFacadeStub, 'isOnManageEstimate$').and.returnValue(of(isOnManageEstimate));

        fixture = TestBed.createComponent(AllEstimatesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isOnManageEstimate).toEqual(isOnManageEstimate);
      });
    });
  });

  [true, false]
  .forEach((isOnManageEstimate) => {
    it('should check if component can be deactivated based on isOnManageEstimate', () => {
      spyOnProperty(estimateFacadeStub, 'isOnManageEstimate$').and.returnValue(of(isOnManageEstimate));

      fixture = TestBed.createComponent(AllEstimatesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.canDeactivate()).toEqual(!isOnManageEstimate);
    });
  });
});
