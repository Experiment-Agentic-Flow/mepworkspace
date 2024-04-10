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
    estimateFacadeStub = {
      disconnectDuplicateEstimateHub() {},
      duplicateEstimateHubConnection: () => {},
    };

    stateServiceStub = {
      get isAuthenticated$() {
        return of(true);
      },
      get userId$() {
        return of('userId');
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
    fixture = TestBed.createComponent(AllEstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the mep-hcui-all-estimate-grid when user is authenticated', () => {
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(of(true));

    const testFixture = TestBed.createComponent(AllEstimatesComponent);
    testFixture.detectChanges();

    const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = testFixture.debugElement
      .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
      .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];

    expect(viewEstimateGridStub).toBeDefined();
  });

  it('should not display the mep-hcui-all-estimate-grid when user is not authenticated', () => {
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(of(false));

    const testFixture = TestBed.createComponent(AllEstimatesComponent);
    testFixture.detectChanges();

    const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = testFixture.debugElement
      .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
      .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];

    expect(viewEstimateGridStub).not.toBeDefined();
  });
});
