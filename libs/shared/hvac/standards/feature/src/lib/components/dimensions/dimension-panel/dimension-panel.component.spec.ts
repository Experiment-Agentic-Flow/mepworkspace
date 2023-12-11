import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DimensionPanelComponent } from './dimension-panel.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CreateDimensionRequest, Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';
import { FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { UnitConversionService } from '../../../services/unit-conversion.service';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

describe('DimensionPanelComponent', () => {
  let component: DimensionPanelComponent;
  let fixture: ComponentFixture<DimensionPanelComponent>;
  let hvacFacade: HvacStandardsFacade;
  const unitConversionServiceStub = <any>{
    get isMetric() {
      return true;
    },
    convertToDisplay() { return 1.0 },
    convertToSave() { return 1.0 },
    getDisplayMinLongSideDimension() { return 25 },
    getDisplayMaxLongSideDimension() { return 9982 },
  };
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    
    jest.spyOn(hvacFacade, 'loadStandards').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editGauge').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editMaterial').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadDimensions').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadMaterials').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation(() => { });
   jest.spyOn(hvacFacade,"dimensions$", "get").mockReturnValue(new Observable<Dimension[]>());
   jest.spyOn(hvacFacade,"selectedPressureClassId$", "get").mockReturnValue( new Observable<string>());
  
   

    TestBed.configureTestingModule({
      imports: [FormsModule, TranslocoTestingModule, DimensionPanelComponent],
      providers: [
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: UnitConversionService, useFactory: () => unitConversionServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .compileComponents();

    TestBed.overrideComponent(DimensionPanelComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DimensionPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should have imperial dimension min and max', () => {
      const minSpy = jest.spyOn(unitConversionServiceStub, 'getDisplayMinLongSideDimension').mockReturnValue(1);
      const maxSpy = jest.spyOn(unitConversionServiceStub, 'getDisplayMaxLongSideDimension').mockReturnValue(100);

      fixture = TestBed.createComponent(DimensionPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(minSpy).toHaveBeenCalled();
      expect(maxSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should initialize dimensionForm', () => {
      component.ngOnInit();

      expect(component.dimensionForm).toBeTruthy();
    });

    it('should call createFormObject', () => {
      jest.spyOn(component, 'createFormObject');

      component.ngOnInit();

      expect(component.createFormObject).toHaveBeenCalled();
    });
  });

  describe('openPanel', () => {
    it('should reset dimensionForm', () => {
      jest.spyOn(component.dimensionForm, 'reset');

      component.openPanel();

      expect(component.dimensionForm.reset).toHaveBeenCalled();
    });

    it('should set isAddDimensionDisabled to true', () => {
      component.openPanel();

      expect(component.isAddDimensionDisabled).toBeTruthy();
    });

    it('should set isDimensionsPanelVisible to true', () => {
      component.openPanel();

      expect(component.isDimensionsPanelVisible).toBeTruthy();
    });

    it('should emit openPanelEvent', () => {
      jest.spyOn(component.openPanelEvent, 'emit');

      component.openPanel();

      expect(component.openPanelEvent.emit).toHaveBeenCalled();
    });
  });

  describe('closePanel', () => {
    it('should set isDimensionsPanelVisible to false', () => {
      component.closePanel();

      expect(component.isDimensionsPanelVisible).toBeFalsy();
    });

    it('should emit closePanelEvent', () => {
      jest.spyOn(component.closePanelEvent, 'emit');

      component.closePanel();

      expect(component.closePanelEvent.emit).toHaveBeenCalled();
    });
  });

  describe('cancelForm', () => {
    it('should reset dimensionForm', () => {
      jest.spyOn(component.dimensionForm, 'reset');

      component.cancelForm();

      expect(component.dimensionForm.reset).toHaveBeenCalled();
    });

    it('should call closePanel', () => {
      jest.spyOn(component, 'closePanel');

      component.cancelForm();

      expect(component.closePanel).toHaveBeenCalled();
    });
  });

  describe('onFormSubmit', () => {
    it('should call createDimension if selectedPressureClassId is truthy', () => {
      hvacFacade.selectedPressureClassId$ = of('pressureClassId');
      jest.spyOn(component, 'createDimension');

      component.onFormSubmit();

      expect(component.createDimension).toHaveBeenCalled();
    });

    it('should call closePanel', () => {
      jest.spyOn(component, 'closePanel');

      component.onFormSubmit();

      expect(component.closePanel).toHaveBeenCalled();
    });
  });

  describe('createDimension', () => {
    it('should call hvacFacade.createDimension with a valid createDimensionRequest', () => {
      const pressureClassId = 'pressureClassId';
      const shape = 'Rectangular';

      const createDimensionRequest: CreateDimensionRequest = {
        longSideDimension: 1.000,
        gaugeLabel: 1,
        shape: Shape.Rectangular,
        pressureClassId,
      };
      component.dimensionForm = component.createFormObject();
      component.shape = shape;
      component.dimensionForm.patchValue({
        dimension: 1000,
        gauge: 1,
      });

      component.createDimension(pressureClassId);

      expect(hvacFacade.createDimension).toHaveBeenCalledWith(createDimensionRequest);
    });
  });

  describe('checkEnableAddDimension', () => {
    [
      { shape: Shape.Round, dimension: 24, gauge: 1, isInvalidDimension: true, isDisabled: true, validationText: 'en.hvacStandards.dimensions.validationRangeErrorMessageRound' },
      { shape: Shape.Round, dimension: 10000, gauge: 1, isInvalidDimension: true, isDisabled: true, validationText: 'en.hvacStandards.dimensions.validationRangeErrorMessageRound' },
      { shape: Shape.Rectangular, dimension: 24, gauge: 1, isInvalidDimension: true, isDisabled: true, validationText: 'en.hvacStandards.dimensions.validationRangeErrorMessageRectangular' },
      { shape: Shape.Rectangular, dimension: 10000, gauge: 1, isInvalidDimension: true, isDisabled: true, validationText: 'en.hvacStandards.dimensions.validationRangeErrorMessageRectangular' },
      { shape: Shape.Round, dimension: 27, gauge: 0, isInvalidDimension: false, isDisabled: true, validationText: '' },
      { shape: Shape.Round, dimension: 50, gauge: 6, isInvalidDimension: true, isDisabled: true, validationText: 'en.hvacStandards.dimensions.validationUnicityErrorMessageRound' },
      { shape: Shape.Rectangular, dimension: 50, gauge: 6, isInvalidDimension: true, isDisabled: true, validationText: 'en.hvacStandards.dimensions.validationUnicityErrorMessageRectangular' },
      { shape: Shape.Round, dimension: 25, gauge: 6, isInvalidDimension: false, isDisabled: false, validationText: '' },
      { shape: Shape.Round, dimension: null, gauge: 6, isInvalidDimension: false, isDisabled: true, validationText: '' },
    ].forEach((scenario) => {
      it('should set invalidDimension and invalidDimensionText to expected values', () => {
        component.shape = scenario.shape;
        component.existingDimensions = [{ id: '1', longSideDimension: 50, gaugeLabel: 10, shape: scenario.shape }];
        component.dimensionForm.setValue({ dimension: scenario.dimension, gauge: scenario.gauge });
        component.checkEnableAddDimension();
        expect(component.invalidDimension).toBe(scenario.isInvalidDimension);
        expect(component.isAddDimensionDisabled).toBe(scenario.isDisabled);
        expect(component.invalidDimensionText).toBe(scenario.validationText);
      });
    });
  });

  describe('createFormObject', () => {
    it('should return a formBuilder group', () => {
      const result = component.createFormObject();
      expect(result).toBeInstanceOf(FormGroup);
    });
  });

  describe('onKeypressValidator', () => {
    it('should not call event.preventDefault if key is a number', () => {
      const event: KeyboardEvent = new KeyboardEvent('keypress', {
        key: '1',
      });
      jest.spyOn(event, 'preventDefault');
      component.onKeypressValidator(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not call event.preventDefault if key is a special character', () => {
      const event: KeyboardEvent = new KeyboardEvent('keypress', {
        key: 'Backspace',
      });
      jest.spyOn(event, 'preventDefault');
      component.onKeypressValidator(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('should call event.preventDefault if key is a non-special non-number', () => {
      const event: KeyboardEvent = new KeyboardEvent('keypress', {
        key: 'a',
      });
      jest.spyOn(event, 'preventDefault');
      component.onKeypressValidator(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });
});
