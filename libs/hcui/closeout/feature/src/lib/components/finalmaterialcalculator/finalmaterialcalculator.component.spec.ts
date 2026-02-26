import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FinalmaterialcalculatorComponent } from './finalmaterialcalculator.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MaterialPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { FinalmaterialdetailComponent } from '../finalmaterialdetail/finalmaterialdetail.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('FinalmaterialcalculatorComponent', () => {
  let component: FinalmaterialcalculatorComponent;
  let fixture: ComponentFixture<FinalmaterialcalculatorComponent>;
  let featureFlagsApi: FeatureFlagsApi;

  const dummyMaterialPricingModel: MaterialPricingModel = {
      subtotal: 0,
      tax: 0,
      overhead: 0,
      markup: 0,
      total: 0,
      pricedItemsTotalCost: 0,
      quotedItemsTotalCost: 0,
    };

  const featureToggleData = {
    TruEst_UKLicense: false,
  } as FeatureToggleData;

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: of(featureToggleData),
    });

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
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
      declarations: [FinalmaterialcalculatorComponent, MockComponent(FinalmaterialdetailComponent)],
      providers: [{ provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalmaterialcalculatorComponent);
    component = fixture.componentInstance;
    component.materialPricingModel = dummyMaterialPricingModel;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit with onDataChange call', () => {
    jest.spyOn(component.materialChanged, 'emit');
    component.onDataChange({});
    expect(component.materialChanged.emit).toHaveBeenCalled();
  });

  it('should emit the current materialPricingModel onDataChanged', () => {
    const expectedMaterialPricingModel: MaterialPricingModel = {
      subtotal: 1,
      tax: 0.01,
      overhead: 0.2,
      markup: 0.03,
      total: 1,
      pricedItemsTotalCost: 1,
      quotedItemsTotalCost: 1,
    };

    jest.spyOn(component.materialChanged, 'emit');

    component._materialPricingModel = expectedMaterialPricingModel;
    component.onDataChange({});

    expect(component.materialChanged.emit).toHaveBeenCalledWith(expectedMaterialPricingModel);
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

    expect(emits.length).toEqual(1);
    expect({ TruEst_UKLicense: false }).toEqual(emits[0]);

    const taxBox = fixture.debugElement.query(By.css('#material-tax-box'));
    expect(taxBox).toBeDefined();

    const overheadBox = fixture.debugElement.query(By.css('#material-ovearhead-box'));
    expect(overheadBox).toBeDefined();
  });

  it('should not update tax/overhead/markup from input change if already defined', () => {
    var temp: MaterialPricingModel = {
      subtotal: 0,
      tax: 1,
      overhead: 0,
      markup: 0,
      total: 0,
      pricedItemsTotalCost: 0,
      quotedItemsTotalCost: 0,
    };
    component.materialPricingModel = temp;
    expect(component.materialPricingModel.tax).toBe(0);

    temp.overhead = 0.5;
    component.materialPricingModel = temp;
    expect(component.materialPricingModel.overhead).toBe(0);

    temp.markup = 0.25;
    component.materialPricingModel = temp;
    expect(component.materialPricingModel.markup).toBe(0);
  });
});
