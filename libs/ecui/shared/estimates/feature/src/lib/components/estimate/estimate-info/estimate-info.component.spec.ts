import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { SimpleChanges, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateInfoComponent } from './estimate-info.component';
import { EstimateError, EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository, UnitsFacade } from '@hcworkspace/ecui/shared/units/data-access';
import { KeyboardEventKey, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';

describe(EstimateInfoComponent.name, () => {
  let component: EstimateInfoComponent;
  let fixture: ComponentFixture<EstimateInfoComponent>;

  beforeEach(async () => {
    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() {
        return of(null);
      },
      loadAllUnitOfMeasureAndMetadata() {},
      clearUnits() {},
    };
    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      },
    };
    const estimatesFacadeStub = <any>{
      get allEstimates$() {
        return of([]);
      },
      get error$() {
        return of(null);
      },
      get createdEstimate$() {
        return of(null);
      },
      loadAll() {},
      clearEstimatesState() {},
      createEstimate() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        HttpClientTestingModule,
        UiCommonModule,
        FormatDatePipe,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [EstimateInfoComponent],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateInfoComponent);
    component = fixture.componentInstance;
    component.estimate = new Estimate('1', 'test');
    component.estimate.estimateInfo.sections.jobEstimate.jobSize = 1000;
    component.estimate.estimateInfo.sections.jobEstimate.jobUnit = 'm2';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('changeName', () => {
    it('should emit the updated estimate with the old value when the name changes', () => {
      const spy = jest.spyOn(component.estimateUpdated, 'emit');
      component.nameLogic.setValueDirect('ABC');
      component.changeName();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ fieldName: 'name', oldValue: 'test' });
      expect(component.estimate.name).toBe('ABC');
    });

    it('should not emit when there are no changes to the name', () => {
      const spy = jest.spyOn(component.estimateUpdated, 'emit');
      component.changeName();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('sidePanelVisible', () => {
    it('should clear validation errors when the side panel becomes visible without an estimate', () => {
      component.sidePanelVisible = false;
      component.estimate = undefined;

      component.sidePanelVisible = true;
      expect(component.nameLogic.errorCode).toBe('');
    });

    it('should set the name value from the estimate when the side panel becomes visible', () => {
      component.estimate = new Estimate('2', 'My Project');
      component.sidePanelVisible = true;
      expect(component.nameLogic.value).toBe('My Project');
    });
  });

  describe('initialize', () => {
    it('should set estimates from facade and call loadAll when initialized', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      let estimate = new MEPEstimateDto();
      estimate.id = '2';
      estimate.name = 'project';
      estimate.createdDate = new Date();
      const estimateList: MEPEstimateDto[] = [];
      estimateList.push(estimate);
      estimate = new MEPEstimateDto();
      estimate.id = '1';
      estimate.name = 'new project';
      estimate.createdDate = new Date();
      estimateList.push(estimate);

      jest.spyOn(estimatesFacade, 'allEstimates$', 'get').mockReturnValue(of([estimateList]) as any);
      const loadAllSpy = jest.spyOn(estimatesFacade, 'loadAll');
      component.initialize();

      expect(component.estimates.length).toBe(1);
      expect(component.estimates[0] as any).toEqual(estimateList);
      expect(loadAllSpy).toHaveBeenCalled();
    });

    it('should subscribe to error$ and not throw when a load error occurs during initialization', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const loadError = new EstimateError('load', 'error');
      const loadErrorSpy = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(loadError) as any);

      expect(() => component.initialize()).not.toThrow();
      expect(loadErrorSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should initialize from the estimate input when it changes', () => {
      let estimate = new Estimate('2');
      estimate.name = 'project';

      let changes: SimpleChanges = { estimate: new SimpleChange(undefined, estimate, true) };

      component.ngOnChanges(changes);

      expect(component.estimate).toBe(estimate);
      expect(component.nameLogic.value).toBe('project');
      expect(component.estimateInfoData).toBeDefined();
      expect(component.estimateInfoData.estimateDataEntryLogicRows.length).toBeGreaterThan(0);
      expect(component.estimateInfoData.clientDataEntryLogicRows.length).toBeGreaterThan(0);
    });
  });

  describe('initializeFromEstimate', () => {
    it('should build estimate info data when initializing from an estimate', () => {
      let estimate = new Estimate('2');
      estimate.name = 'project';
      component.initializeFromEstimate(estimate);

      expect(component.estimate).toBe(estimate);
      expect(component.nameLogic.value).toBe('project');
      expect(component.estimateInfoData).toBeDefined();
      expect(component.estimateInfoData.estimateDataEntryLogicRows.length).toBeGreaterThan(0);
      expect(component.estimateInfoData.clientDataEntryLogicRows.length).toBeGreaterThan(0);
    });
  });

  describe('toolTipEstimateName', () => {
    it('should return an empty string when no value is set', () => {
      component.nameLogic.value = '';
      expect(component.toolTipEstimateName).toEqual('');
    });

    it('should return the name value when a value is set', () => {
      component.nameLogic.value = 'My Estimate';
      expect(component.toolTipEstimateName).toEqual('My Estimate');
    });
  });

  describe('languageChanged', () => {
    it('should update labels, rebuild tabs, and refresh units when the language changes', () => {
      let estimate = new Estimate('2');
      estimate.name = 'project';
      component.initializeFromEstimate(estimate);
      const languageChangedSpy = jest.spyOn(component.estimateInfoData, 'languageChanged');
      const buildTabsSpy = jest.spyOn(component.estimateInfoData, 'buildTabs');
      const setupUnitsSpy = jest.spyOn(component.estimateInfoData, 'setupUnits');
      component.languageChanged();
      expect(languageChangedSpy).toHaveBeenCalled();
      expect(buildTabsSpy).toHaveBeenCalled();
      expect(setupUnitsSpy).toHaveBeenCalledWith(component.units);
    });
  });

  describe('validateNameBlur', () => {
    it('should mark the name as required when the value is empty', () => {
      component.estimates = [new MEPEstimateDto()];
      component.estimates[0].id = '2';
      component.nameLogic.value = '';
      component.nameLogic.validateBlur();
      expect(component.nameLogic.errorCode).toBe('fieldIsRequired');
    });
  });

  describe('fieldNameToElementId', () => {
    it('should return the expected element id for a field name', () => {
      expect(component.fieldNameToElementId('test1')).toBe('estinfo-id:test1');
    });
  });

  describe('setFocusToFieldByFieldName', () => {
    it('should request focus for the matching field id', () => {
      const spy = jest.spyOn(component['focusHelper'], 'requestFocusAndSelectOnId');

      component.setFocusToFieldByFieldName('test1');
      expect(spy).toHaveBeenCalledWith('estinfo-id:test1');
    });
  });

  describe('onKeyUpName', () => {
    it('should revert the value when Escape is pressed', () => {
      const event1 = { key: KeyboardEventKey.F2 } as KeyboardEvent;
      const event2 = { key: KeyboardEventKey.Escape } as KeyboardEvent;

      const spy = jest.spyOn(component.nameLogic, 'revertToOriginal');
      component.onKeyUpName(event1);
      expect(spy).toHaveBeenCalledTimes(0);
      component.onKeyUpName(event2);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
