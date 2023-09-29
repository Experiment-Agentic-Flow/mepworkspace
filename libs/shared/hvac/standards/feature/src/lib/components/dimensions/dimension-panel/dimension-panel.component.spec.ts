import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DimensionPanelComponent } from './dimension-panel.component';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CreateDimensionRequest, Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';
import { FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { UnitConversionService } from '../../../services/unit-conversion.service';

describe('DimensionPanelComponent', () => {
  let component: DimensionPanelComponent;
  let fixture: ComponentFixture<DimensionPanelComponent>;
  let hvacFacade: HvacStandardsFacade;
  const unitConversionServiceStub = <any>{
    get isMetric() {
      return true;
    },
    minLongSideDimensionMetric: 25,
    maxLongSideDimensionMetric: 9999,
    minLongSideDimensionImperial: 1,
    maxLongSideDimensionImperial: 393,
    convertToDisplay() { return 1.0 },
    convertToSave() { return 1.0 },
  };
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);    
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedPressureClassId$ = new Observable<string>();
    hvacFacade.dimensions$ = new Observable<Dimension[]>();

    TestBed.configureTestingModule({
      imports: [ FormsModule ],
      declarations: [DimensionPanelComponent],
      providers: [
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: UnitConversionService, useFactory: () => unitConversionServiceStub}
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .compileComponents();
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
    it('should have metric dimension min and max', () => {
      spyOnProperty(unitConversionServiceStub, 'isMetric', 'get').and.returnValue(true);

      fixture.detectChanges();

      expect(component.dimensionMin).toBe(25)
      expect(component.dimensionMax).toBe(9999);
    });

    it('should have imperial dimension min and max', () => {
      spyOnProperty(unitConversionServiceStub, 'isMetric', 'get').and.returnValue(false);

      fixture = TestBed.createComponent(DimensionPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.dimensionMin).toBe(1)
      expect(component.dimensionMax).toBe(393);
    });
  });

  describe('ngOnInit', () => {
    it('should initialize dimensionForm', () => {
      component.ngOnInit();

      expect(component.dimensionForm).toBeTruthy();
    });

    it('should call createFormObject', () => {
      spyOn(component, 'createFormObject');

      component.ngOnInit();

      expect(component.createFormObject).toHaveBeenCalled();
    });
  });

  describe('openPanel', () => {
    it('should reset dimensionForm', () => {
      spyOn(component.dimensionForm, 'reset');

      component.openPanel();

      expect(component.dimensionForm.reset).toHaveBeenCalled();
    });

    it('should set isAddDimensionDisabled to true', () => {
      component.openPanel();

      expect(component.isAddDimensionDisabled).toBeTrue();
    });

    it('should set isDimensionsPanelVisible to true', () => {
      component.openPanel();

      expect(component.isDimensionsPanelVisible).toBeTrue();
    });

    it('should emit openPanelEvent', () => {
      spyOn(component.openPanelEvent, 'emit');

      component.openPanel();

      expect(component.openPanelEvent.emit).toHaveBeenCalled();
    });
  });

  describe('closePanel', () => {
    it('should set isDimensionsPanelVisible to false', () => {
      component.closePanel();

      expect(component.isDimensionsPanelVisible).toBeFalse();
    });

    it('should emit closePanelEvent', () => {
      spyOn(component.closePanelEvent, 'emit');

      component.closePanel();

      expect(component.closePanelEvent.emit).toHaveBeenCalled();
    });
  });

  describe('cancelForm', () => {
    it('should reset dimensionForm', () => {
      spyOn(component.dimensionForm, 'reset');

      component.cancelForm();

      expect(component.dimensionForm.reset).toHaveBeenCalled();
    });

    it('should call closePanel', () => {
      spyOn(component, 'closePanel');

      component.cancelForm();

      expect(component.closePanel).toHaveBeenCalled();
    });
  });

  describe('onFormSubmit', () => {
    it('should call createDimension if selectedPressureClassId is truthy', () => {
      hvacFacade.selectedPressureClassId$ = of('pressureClassId');
      spyOn(component, 'createDimension');

      component.onFormSubmit();

      expect(component.createDimension).toHaveBeenCalled();
    });

    it('should call closePanel', () => {
      spyOn(component, 'closePanel');

      component.onFormSubmit();

      expect(component.closePanel).toHaveBeenCalled();
    });
  });

  describe('createDimension', () => {
    it('should call hvacFacade.createDimension with a valid createDimensionRequest', () => {
      const pressureClassId = 'pressureClassId';
      const shape = 'Rectangular';

      const createDimensionRequest : CreateDimensionRequest = {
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
    it('should set invalidDimension to true and invalidDimensionText to belowMin when dimension is below min', () => {
      component.dimensionForm.setValue({ dimension: component.dimensionMin - 1, gauge: 1 });
      component.checkEnableAddDimension();
      expect(component.invalidDimension).toBe(true);
      expect(component.isAddDimensionDisabled).toBe(true);
      expect(component.invalidDimensionValue).toBe(component.dimensionMin);
      expect(component.invalidDimensionText).toBe('belowMin');
    });
  
    it('should set invalidDimension to true and invalidDimensionText to exceedsMax when dimension exceeds max', () => {
      component.dimensionForm.setValue({ dimension: component.dimensionMax + 1, gauge: 1 });
      component.checkEnableAddDimension();
      expect(component.invalidDimension).toBe(true);
      expect(component.isAddDimensionDisabled).toBe(true);
      expect(component.invalidDimensionValue).toBe(component.dimensionMax);
      expect(component.invalidDimensionText).toBe('exceedsMax');
    });

    it('should set invalidDimension to true and invalidDimensionText to unique when dimension already exists', () => {
      const dimension = 50;

      component.existingDimensions = [{id: '1', longSideDimension: dimension, gaugeLabel: 10, shape: Shape.Round}]
      component.dimensionForm.setValue({ dimension: dimension, gauge: 1 });
      spyOn(unitConversionServiceStub, "convertToSave").and.returnValue(dimension);

      component.checkEnableAddDimension();
      expect(component.invalidDimension).toBe(true);
      expect(component.isAddDimensionDisabled).toBe(true);
      expect(component.invalidDimensionValue).toBe('');
      expect(component.invalidDimensionText).toBe('unique');
    });

    it('should set isAddDimensionDisabled to true when dimension is valid but gauge not', () => {
      component.dimensionForm.setValue({ dimension: 25, gauge: 0 });
      component.checkEnableAddDimension();
      expect(component.invalidDimension).toBe(false);
      expect(component.isAddDimensionDisabled).toBe(true);
      expect(component.invalidDimensionText).toBe('');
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
      spyOn(event, 'preventDefault');
      component.onKeypressValidator(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not call event.preventDefault if key is a special character', () => {
      const event: KeyboardEvent = new KeyboardEvent('keypress', {
        key: 'Backspace',
      });
      spyOn(event, 'preventDefault');
      component.onKeypressValidator(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('should call event.preventDefault if key is a non-special non-number', () => {
      const event: KeyboardEvent = new KeyboardEvent('keypress', {
        key: 'a',
      });
      spyOn(event, 'preventDefault');
      component.onKeypressValidator(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });
});
