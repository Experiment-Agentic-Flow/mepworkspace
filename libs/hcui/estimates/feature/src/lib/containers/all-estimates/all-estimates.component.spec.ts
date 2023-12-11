import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { AllEstimatesComponent } from './all-estimates.component';
import { StateService } from '../../application-services/state.service';
import { Component, Input } from '@angular/core';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

@Component({ selector: 'mep-hcui-all-estimate-grid', template: 'content' })
class HcuiAllEstimateGridStubComponent {
  @Input() allEstimates: HcuiEstimate[];
}

describe('AllEstimatesComponent', () => {
  let component: AllEstimatesComponent;
  let fixture: ComponentFixture<AllEstimatesComponent>;

  beforeEach(async () => {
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
  

});
