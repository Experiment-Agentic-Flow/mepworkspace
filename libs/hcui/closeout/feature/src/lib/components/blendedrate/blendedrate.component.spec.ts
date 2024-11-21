import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { BlendedrateComponent } from './blendedrate.component';
import {
  DevextremeTestDoublesModule,
  DxiColumnTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { SwitchRateComponent } from '../switch-rate/switch-rate.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { LaborPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('BlendedrateComponent', () => {
  let component: BlendedrateComponent;
  let fixture: ComponentFixture<BlendedrateComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateService: CloseoutStateService;

  const dummyPayload: LaborPayloadModel = {
    id: 'a',
    estimateId: '',
    rateType: 0,
    crewItemList: [],
    indirectLaborCrewItemList: [],
    blended: { cost: 0, fringe: 0, burden: 0, total: 0 },
    crewCostPerHour: 0,
    directLaborTotalHours: 0,
    directLaborCostTotal: 0,
    indirectLaborCostTotal: 0,
    indirectLaborHoursTotal: 0,

    totalHours: 0,
    laborCostTotal: 0,
    directStarted: false,
    indirectStarted: false,
    breakdownStarted: false,
  };

  const featureToggleData: any = {
    TruEst_UKLicense: true,
  };
  beforeEach(waitForAsync(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.labor$ = of(dummyPayload);

    closeoutStateService = MockService(CloseoutStateService);
    closeoutStateService.featureFlagData$ = of(featureToggleData);

    TestBed.configureTestingModule({
      declarations: [BlendedrateComponent, MockComponent(SwitchRateComponent)],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: CloseoutStateService, useValue: closeoutStateService },
      ],
      imports: [
        DevextremeTestDoublesModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(BlendedrateComponent);
    component = fixture.componentInstance;
    component.getValidValue = () => 42;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should emit on data change', () => {
    initComponent();
    const spy = jest.spyOn(component.saveLabor, 'emit');

    component.onDataChange(null);

    expect(spy).toHaveBeenCalled();
  });

  it('should update and emit with dataSourceUpdating', () => {
    initComponent();
    jest.spyOn(component.saveLabor, 'emit');

    component.dataSourceUpdating('', { burden: 12 });

    expect(component.saveLabor.emit).toHaveBeenCalled();
    expect(component.laborModel.blended.burden).toEqual(12);
  });

  describe('Columns', () => {
    describe('Defaults', () => {
      it('should show "Burden" column', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: false });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'burden');

        expect(column.visible).toBeTruthy();
      });

      it('should show "Fringe" column', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: false });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'fringe');

        expect(column.visible).toBeTruthy();
      });

      it('should show "Total" column', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: false });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'total');

        expect(column.visible).toBeTruthy();
      });

      it('should align the cost column based on data type', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: false });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'cost');

        expect(column.alignment).toBeUndefined();
      });
    });

    describe('UK License', () => {
      it('should hide "Burden" column', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: true });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'burden');

        expect(column.visible).toBeFalsy();
      });

      it('should hide "Fringe" column', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: true });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'fringe');

        expect(column.visible).toBeFalsy();
      });

      it('should hide "Total" column', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: true });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'total');

        expect(column.visible).toBeFalsy();
      });

      it('should align the cost column to the left', () => {
        closeoutStateService.featureFlagData$ = of(<FeatureToggleData>{ TruEst_UKLicense: true });

        initComponent();

        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'cost');

        expect(column.alignment).toEqual('left');
      });
    });
  });

  it('ensureValidCost() should call getValidValue() and set cost', () => {
    // Arrange
    const newValue = 42;
    const mockData = { cost: -1 };
    initComponent();
    const validSpy = jest.spyOn(component, 'getValidValue').mockImplementation(() => 42);

    // Act
    component.ensureValidCost(mockData, newValue);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalledWith(newValue);
    expect(mockData.cost).toEqual(newValue);
  });

  it('ensureValidBurden() should call getValidValue() and set burden', () => {
    // Arrange
    const newValue = 42;
    const mockData = { burden: -1 };
    initComponent();
    const validSpy = jest.spyOn(component, 'getValidValue').mockImplementation(() => 42);

    // Act
    component.ensureValidBurden(mockData, newValue);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalledWith(newValue);
    expect(mockData.burden).toEqual(newValue);
  });

  it('ensureValidFringe() should call getValidValue() and set fringe', () => {
    // Arrange
    const newValue = 42;
    const mockData = { fringe: -1 };
    initComponent();
    const validSpy = jest.spyOn(component, 'getValidValue').mockImplementation(() => 42);

    // Act
    component.ensureValidFringe(mockData, newValue);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalledWith(newValue);
    expect(mockData.fringe).toEqual(newValue);
  });

  it('onEditorPreparing() should set the onFocusIn function on the element', () => {
    initComponent();
    const fakeEl = { editorOptions: { onFocusIn: null } };

    component.onEditorPreparing(fakeEl);

    expect(fakeEl.editorOptions.onFocusIn).toBeTruthy();
  });

  it('multiplyOneHundred(n) should n*100 and return stringified result', () => {
    initComponent();
    const input = 42.42;

    const result = component.multiplyOneHundred(input);

    expect(result).toEqual('4242.000');
  });

  it('onFocusInAction() should select all input text', () => {
    // Arrange
    initComponent();
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    // Act
    component.onFocusInAction({ element: mockParentEl });

    // Assert
    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  it('fetchOpacity() should return opacity value', () => {
    initComponent();
    const newValue = { opacity: '42.0' };
    component.currentOpacity = newValue;

    const result = component.fetchOpacity();

    expect(result).toEqual(newValue);
  });
});
