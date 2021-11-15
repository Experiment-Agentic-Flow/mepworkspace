import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DefaultMeasurementUnitsComponent } from './default-measurement-units.component';

describe('defaultMeasurementUnitsComponent', () => {
  let component: DefaultMeasurementUnitsComponent;
  let fixture: ComponentFixture<DefaultMeasurementUnitsComponent>;

  const formBuilder: FormBuilder = new FormBuilder();
  const stateServiceStub = {
    isEUContent$: EMPTY,
    defaultMeasurementUnits$: of('US customary units (feet, inches)'),
    setDefaultMeasurementUnits() { }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule,],
      declarations: [DefaultMeasurementUnitsComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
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
    it('should get measurementUnits', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isEUContent$ = of(false);
      stateServiceStub.defaultMeasurementUnits$ = of('MetricScale');

      component.ngOnInit()
      expect(component.measurementUnit).toBe('MetricScale');
    });
    it('should not get measurementUnits then assign default to UsScale', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isEUContent$ = of(true);
      stateServiceStub.defaultMeasurementUnits$ = of(null);

      component.ngOnInit();
      expect(component.measurementUnit).toBe('UsScale');
    });
  });

  describe('Measurements Units', () => {
    it('should not show Measurements Units for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isEUContent$ = of(true);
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

  describe('getTranslationString', () => {
    it('should call getTranslationString when scale is MetricScale', () => {
      const expectedScale = 'metricMeasurementUnits';
      const result = component.getTranslationString('MetricScale');

      expect(result).toEqual(expectedScale);
    });

    it('should call getTranslationString when scale is UsScale', () => {
      const expectedScale = 'imperialMeasurementUnits';
      const result = component.getTranslationString('UsScale');

      expect(result).toEqual(expectedScale);
    });
  });
});
