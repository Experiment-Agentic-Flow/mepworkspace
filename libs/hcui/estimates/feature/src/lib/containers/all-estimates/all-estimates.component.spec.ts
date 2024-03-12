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
    const estimateFacadeStub: Partial<HcuiEstimatesFacade> = { 
      disconnectDuplicateEstimateHub() {},
      duplicateEstimateHubConnection: () => {},
    };

    const stateServiceStub: Partial<StateService> = {
      get isAuthenticated$() {
        return of(true);
      },
      get userId$() {
        return of('userId');
      },
      get featureFlagData$() {
        return of({
          TruEst_DEV_DuplicateEstimate: false,
        } as FeatureToggleData);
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
  
  describe('When TruEst_DEV_DuplicateEstimate is true', () => {
    const userId = 'UserId';
    
    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'userId$').and.returnValue(of(userId));
      spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of({
        TruEst_DEV_DuplicateEstimate: true,
      } as FeatureToggleData));
    });
    
    it('it should call duplicateEstimateHubConnection and set userId with stateService.userId$', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const duplicateHubConnectionSpy = spyOn(estimatesFacade, 'duplicateEstimateHubConnection');
      
      component.ngOnInit();
      
      expect(duplicateHubConnectionSpy).toHaveBeenCalledOnceWith(userId);
    });
    
    it('should call disconnectDuplicateEstimateHub with the userId when TruEst_DEV_DuplicateEstimate is true', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const disconnectDuplicateHubSpy = spyOn(estimatesFacade, 'disconnectDuplicateEstimateHub');
  
      component.ngOnInit();
      component.ngOnDestroy();
  
      expect(disconnectDuplicateHubSpy).toHaveBeenCalledOnceWith(userId);
    });
  });

  describe('When TruEst_DEV_DuplicateEstimate is false', () => {
    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'featureFlagData$').and.returnValue(of({
        TruEst_DEV_DuplicateEstimate: false,
      } as FeatureToggleData));
    });

    it('should not call duplicateEstimateHubConnection', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const duplicateHubConnectionSpy = spyOn(estimatesFacade, 'duplicateEstimateHubConnection');
  
      component.ngOnInit();
  
      expect(duplicateHubConnectionSpy).not.toHaveBeenCalled();
    });
  
    it('should not call disconnectDuplicateEstimateHub', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      const disconnectDuplicateHubSpy = spyOn(estimatesFacade, 'disconnectDuplicateEstimateHub');
  
      component.ngOnInit();
      component.ngOnDestroy();
  
      expect(disconnectDuplicateHubSpy).not.toHaveBeenCalled();
    });
  });
});
