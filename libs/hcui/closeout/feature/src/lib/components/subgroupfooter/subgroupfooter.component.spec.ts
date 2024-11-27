import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SubgroupfooterComponent } from './subgroupfooter.component';
import { SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { of } from 'rxjs';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('SubgroupfooterComponent', () => {
  let component: SubgroupfooterComponent;
  let fixture: ComponentFixture<SubgroupfooterComponent>;
  let stateServiceStub: CloseoutStateService;
  const subContractorGroup: SubContractorGroup = {
    id: '',
    name: '',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 9,
    calculated: true,
    subContractors: null,
    total: 0,
    deleted: false,
  };

  beforeEach(waitForAsync(() => {
    stateServiceStub = MockService(CloseoutStateService);
    stateServiceStub.featureFlagData$ = of({
      TruEst_UKLicense: false,
    } as FeatureToggleData);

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
      declarations: [SubgroupfooterComponent],
      providers: [{ provide: CloseoutStateService, useValue: stateServiceStub }, provideTranslocoLocale()],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgroupfooterComponent);
    component = fixture.componentInstance;
    component.subContractorGroup = subContractorGroup;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit', () => {
    jest.spyOn(component.dataChanged, 'emit');
    component.onDataChange(null);
    fixture.detectChanges();
    expect(component.dataChanged.emit).toHaveBeenCalled();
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

  it('should display "Tax" when using an US license (TruEst_UKLicense flag is false)', () => {
    expect(component.featureFlagData$).toBeDefined;

    const emits = [];
    component.featureFlagData$.subscribe((data) => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual({ TruEst_UKLicense: false });

    const tax = fixture.debugElement.query(By.css('#tax'));

    expect(tax).toBeDefined();
  });

  it('should display "Overhead" when using an US license (TruEst_UKLicense flag is false)', () => {
    expect(component.featureFlagData$).toBeDefined;

    const emits = [];
    component.featureFlagData$.subscribe((data) => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual({ TruEst_UKLicense: false });

    const overhead = fixture.debugElement.query(By.css('#overhead'));

    expect(overhead).toBeDefined();
  });
});
