import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { FinallaborcalculatorComponent } from './finallaborcalculator.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FinallabordetailComponent } from '../finallabordetail/finallabordetail.component';
import { MockComponent } from 'ng-mocks';
import { LaborPricingModel, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { FeatureToggleModule } from 'ngx-feature-toggle';

describe('FinallaborcalculatorComponent', () => {
  let component: FinallaborcalculatorComponent;
  let fixture: ComponentFixture<FinallaborcalculatorComponent>;

  const featureToggleData: any = {
    TruEst_UKLicense: false
  };

  const licenseFacadeStub = {
    get featureFlagData$() {
      return of(featureToggleData);
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, FeatureToggleModule],
      declarations: [FinallaborcalculatorComponent, MockComponent(FinallabordetailComponent)],
      providers: [{ provide: LicenseFacade, useFactory: () => licenseFacadeStub }]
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
      indirectLaborTotalCost: 0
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
    spyOn(component.laborChanged, 'emit');
    component.onDataChange({});
    expect(component.laborChanged.emit).toHaveBeenCalled();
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
    component.featureFlagData$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect({ TruEst_UKLicense: false }).toEqual(emits[0]);

    const taxBox = fixture.debugElement.query(By.css('#labor-tax-box'));
    expect(taxBox).toBeDefined();
    expect(taxBox).not.toBe(null);

    const overheadBox = fixture.debugElement.query(By.css('#labor-overhead-box'));
    expect(overheadBox).toBeDefined();
    expect(overheadBox).not.toBe(null);
  });
});