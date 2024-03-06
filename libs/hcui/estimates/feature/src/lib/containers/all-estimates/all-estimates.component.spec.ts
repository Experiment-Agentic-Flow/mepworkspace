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

  beforeEach(async () => {
    const estimateFacadeStub = { 
      disconnectDuplicateEstimateHub() {},
      duplicateEstimateHubConnection: () => {},
    };

    const stateServiceStub = <any>{
      get isAuthenticated$() {
        return of(true);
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
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AllEstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the mep-hcui-all-estimate-grid when user is authenticated', () => {
    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(of(true));

    const testfixture = TestBed.createComponent(AllEstimatesComponent);
    testfixture.detectChanges();

    const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = testfixture.debugElement
      .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
      .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];

    expect(viewEstimateGridStub).toBeDefined();
  });

  it('should not display the mep-hcui-all-estimate-grid when user is not authenticated', () => {
    const stateServiceStub = TestBed.inject(StateService);
    spyOnProperty(stateServiceStub, 'isAuthenticated$').and.returnValue(of(false));

    const testfixture = TestBed.createComponent(AllEstimatesComponent);
    testfixture.detectChanges();
    
    const viewEstimateGridStub: HcuiAllEstimateGridStubComponent = testfixture.debugElement
      .queryAll(By.directive(HcuiAllEstimateGridStubComponent))
      .map((e) => e.injector.get(HcuiAllEstimateGridStubComponent))[0];
    
    expect(viewEstimateGridStub).not.toBeDefined();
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

    const fixture = TestBed.createComponent(AllEstimatesComponent);
    fixture.detectChanges();

    expect(duplicateHubConnectionSpy).toHaveBeenCalledOnceWith(userId);
  });

  it('should not call duplicateEstimateHubConnection when TruEst_DEV_DuplicateEstimate is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureFlagData$ = of({
      TruEst_DEV_DuplicateEstimate: false,
    } as FeatureToggleData);

    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const duplicateHubConnectionSpy = spyOn(estimatesFacade, 'duplicateEstimateHubConnection');

    const fixture = TestBed.createComponent(AllEstimatesComponent);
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

    const fixture = TestBed.createComponent(AllEstimatesComponent);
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

    const fixture = TestBed.createComponent(AllEstimatesComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.ngOnDestroy();

    expect(disconnectDuplicateHubSpy).not.toHaveBeenCalled();
  });
});
