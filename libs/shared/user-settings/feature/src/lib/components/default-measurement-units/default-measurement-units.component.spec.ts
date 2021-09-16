import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DefaultMeasurementUnitsComponent } from './default-measurement-units.component';

describe('defaultMeasurementUnitsComponent', () => {
  let component: DefaultMeasurementUnitsComponent;
  let fixture: ComponentFixture<DefaultMeasurementUnitsComponent>;

  const formBuilder: FormBuilder = new FormBuilder();
  const stateServiceStub = {
    isUkLicense$: EMPTY,
    isCHLicense$: EMPTY,
    defaultMeasurementUnits$: of('US customary units (feet, inches)'),
    setDefaultMeasurementUnits() { }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefaultMeasurementUnitsComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DefaultMeasurementUnitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should get selectedMeasuringUnit', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.defaultMeasurementUnits$ = of(<any>'US customary units (feet, inches)');

      component.ngOnInit()
      expect(component.selectedMeasuringUnit).toBe('UsScale');
    });
    it('should not get selectedMeasuringUnit', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(true);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.defaultMeasurementUnits$ = of(null);
      const getEnumKeyAsStringSpy = spyOn(component, 'getEnumKeyAsString');

      component.ngOnInit();
      expect(getEnumKeyAsStringSpy).toHaveBeenCalled();
    });
  });

  describe('Measurements Units', () => {
    it('should not show Measurements Units for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);
      const fixture = TestBed.createComponent(DefaultMeasurementUnitsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const element = fixture.debugElement.nativeElement.querySelector('#UsScale');
      expect(element).toBeNull();
    });
  });

  it('should call onMeasurementUnitsChanged', () => {
    const stateServiceStub: StateService = TestBed.inject(StateService);
    stateServiceStub.setDefaultMeasurementUnits('US customary units (feet, inches)');
    component.onMeasurementUnitsChanged(null);
    expect(component.onMeasurementUnitsChanged).toBeTruthy();
  });

  describe('should call getTranslationString()', () => {
    it('should call getTranslationString when scale is Metric (centimeters, meters)', () => {
      component.getTranslationString('Metric (centimeters, meters)');
      expect(component.getEnumKeyAsString(MeasurementSystem.MetricScale)).toBe('MetricScale')
    });

    it('should call getTranslationString when scale isUS customary units (feet, inches)', () => {
      component.getTranslationString('US customary units (feet, inches)');
      expect(component.getEnumKeyAsString(MeasurementSystem.UsScale)).toBe('UsScale')
    });
  });

});
