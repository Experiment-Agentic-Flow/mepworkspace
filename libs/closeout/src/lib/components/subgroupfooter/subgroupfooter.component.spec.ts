 import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgroupfooterComponent } from './subgroupfooter.component';
import { LicenseFacade } from '@hcworkspace/persist';
import { SubContractorGroup } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('SubgroupfooterComponent', () => {
  let component: SubgroupfooterComponent;
  let fixture: ComponentFixture<SubgroupfooterComponent>;

  let foo: SubContractorGroup;

  foo = { id: '',
    name: '',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 9,
    calculated: true,
    subContractors: null,
    total: 0,
    deleted: false
  };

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
      imports:[ DevextremeTestDoublesModule, FeatureToggleModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      declarations: [ SubgroupfooterComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(SubgroupfooterComponent);
    component = fixture.componentInstance;
    component.subContractorGroup = foo;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit', () => {
    spyOn(component.dataChanged, 'emit');
    component.onDataChange(null);
    fixture.detectChanges();
    expect(component.dataChanged.emit).toHaveBeenCalled();
  });

  it('should select all input with focusInAction', () => {

    // Building out mock elements since the DevExtreme stuff is populated async
    const mockParentEl = document.createElement("div");
    const mockEl = document.createElement("input");
    mockEl.className = "dx-texteditor-input";
    mockEl.value = "testword";
    mockParentEl.appendChild(mockEl);

    component.onFocusInAction({element: mockParentEl});

    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  it('should display "Tax" when using an US license (TruEst_UKLicense flag is false)', () => {
    expect(component.featureFlagData$).toBeDefined;

    const emits = [];
    component.featureFlagData$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual({ TruEst_UKLicense: false });

    const tax = fixture.debugElement.query(By.css('#tax'));

    expect(tax).toBeDefined();
    expect(tax).not.toBe(null);
  });

  it('should display "Overhead" when using an US license (TruEst_UKLicense flag is false)', () => {
    expect(component.featureFlagData$).toBeDefined;

    const emits = [];
    component.featureFlagData$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual({ TruEst_UKLicense: false });

    const overhead = fixture.debugElement.query(By.css('#overhead'));

    expect(overhead).toBeDefined();
    expect(overhead).not.toBe(null);
  });

});
