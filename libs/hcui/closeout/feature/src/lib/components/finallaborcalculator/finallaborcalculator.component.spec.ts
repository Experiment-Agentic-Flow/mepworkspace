import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { FinallaborcalculatorComponent } from './finallaborcalculator.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LaborPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable } from 'rxjs';
import { By } from '@angular/platform-browser';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Component, Input } from '@angular/core';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('FinallaborcalculatorComponent', () => {
  let component: FinallaborcalculatorComponent;
  let fixture: ComponentFixture<FinallaborcalculatorComponent>;
  let closeoutStateServiceStub: CloseoutStateService;

  const featureToggleData = {
    TruEst_UKLicense: false,
  } as FeatureToggleData;

  @Component({ template: '', selector: 'mep-finallabordetail' })
  class FinallabordetailMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() isV2Estimate: boolean;
  }

  beforeEach(waitForAsync(() => {
    closeoutStateServiceStub = MockService(CloseoutStateService);
    closeoutStateServiceStub.featureFlagData$ = of(featureToggleData);

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule,
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FinallaborcalculatorComponent, FinallabordetailMockComponent],
      providers: [provideTranslocoLocale(), { provide: CloseoutStateService, useValue: closeoutStateServiceStub }],
    }).compileComponents();
  }));

  beforeEach(() => {
    const dummyLaborPricingModel: LaborPricingModel = {
      subtotal: 0,
      tax: 0,
      overhead: 0,
      markup: 0,
      total: 0,
      directLaborTotalCost: 0,
      breakdownFactoringTotalCost: 0,
      indirectLaborTotalCost: 0,
    };

    fixture = TestBed.createComponent(FinallaborcalculatorComponent);
    component = fixture.componentInstance;
    component.laborPricingModel = dummyLaborPricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit with onDataChange call', () => {
    jest.spyOn(component.laborChanged, 'emit');
    component.onDataChange({});
    expect(component.laborChanged.emit).toHaveBeenCalled();
  });

  it('should emit the current laborPricingModel onDataChanged', () => {
    const expectedLaborPricingModel: LaborPricingModel = {
      subtotal: 1,
      tax: 0.01,
      overhead: 0.2,
      markup: 0.03,
      total: 1,
      directLaborTotalCost: 1.2,
      breakdownFactoringTotalCost: 2,
      indirectLaborTotalCost: 1.1,
    };

    jest.spyOn(component.laborChanged, 'emit');

    component._laborPricingModel = expectedLaborPricingModel;
    component.onDataChange({});

    expect(component.laborChanged.emit).toHaveBeenCalledWith(expectedLaborPricingModel);
  });

  it('should select all input with focusInAction', () => {
    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({ element: mockParentEl });

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  it('should display "Tax" and "Overhead" when using an US license (TruEst_UKLicense flag is false)', () => {
    expect(component.featureFlagData$).toBeDefined;

    const emits = [];
    component.featureFlagData$.subscribe((data) => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect({ TruEst_UKLicense: false }).toEqual(emits[0]);

    const taxBox = fixture.debugElement.query(By.css('#labor-tax-box'));
    expect(taxBox).toBeDefined();

    const overheadBox = fixture.debugElement.query(By.css('#labor-overhead-box'));
    expect(overheadBox).toBeDefined();
  });

  it('should not update tax/overhead/markup from input change if already defined', () => {
    var temp: LaborPricingModel = {
      subtotal: 0,
      tax: 1,
      overhead: 0,
      markup: 0,
      total: 0,
      directLaborTotalCost: 0,
      breakdownFactoringTotalCost: 0,
      indirectLaborTotalCost: 0,
    };
    component.laborPricingModel = temp;
    expect(component.laborPricingModel.tax).toBe(0);

    temp.overhead = 0.5;
    component.laborPricingModel = temp;
    expect(component.laborPricingModel.overhead).toBe(0);

    temp.markup = 0.25;
    component.laborPricingModel = temp;
    expect(component.laborPricingModel.markup).toBe(0);
  });
});
