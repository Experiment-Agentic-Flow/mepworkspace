import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { LoadLoadingComponent } from './load-loading.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Subject, of } from 'rxjs';
import { TruePowerOptions } from '@hcworkspace/electricaldomain/load/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';

const baseTruePowerOptions: TruePowerOptions = {
  voltage: 230,
  calculatedTruePower: 1000,
  phaseCount: 1,
  minValue: 0,
  minValueInclusive: false,
  maxValue: 10000,
  maxValueInclusive: true,
  available: true,
  notAvailableReason: '',
  decimalPlaces: 2,
  selectAlternativeStep: 0,
  preferredAlternativeValue: 0,
  additionalInfo: ''
};

describe('LoadLoadingComponent', () => {
  let component: LoadLoadingComponent;
  let fixture: ComponentFixture<LoadLoadingComponent>;
  let truePowerOptions$: Subject<TruePowerOptions | null>;
  let updateDetailsValidationErrorsSpy: jest.Mock;

  beforeEach(async () => {
    truePowerOptions$ = new Subject<TruePowerOptions | null>();
    updateDetailsValidationErrorsSpy = jest.fn();

    const loadFacade: Partial<LoadFacade> = {
      fetchedLoadingOptions$: of(undefined),
      fetchedLoad$: of(undefined),
      truePowerOptions$: truePowerOptions$.asObservable(),
      inputEnabledSignal: signal(true),
      updateDetailsValidationErrors: updateDetailsValidationErrorsSpy,
    };

    await TestBed.configureTestingModule({
      imports: [
        LoadLoadingComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [
        { provide: LoadFacade, useValue: loadFacade },
        provideMockStore(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(LoadLoadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('hasVoltage()', () => {
    it('should return false when truePowerOptions is undefined', () => {
      createComponent();
      component.truePowerOptions = undefined;
      expect(component.hasVoltage()).toBe(false);
    });

    it('should return false when voltage is 0', () => {
      createComponent();
      component.truePowerOptions = { ...baseTruePowerOptions, voltage: 0 };
      expect(component.hasVoltage()).toBe(false);
    });

    it('should return true when voltage is non-zero', () => {
      createComponent();
      component.truePowerOptions = { ...baseTruePowerOptions, voltage: 230 };
      expect(component.hasVoltage()).toBe(true);
    });
  });

  describe('truePower getter', () => {
    it('should return null when calculatedTruePower is undefined', () => {
      createComponent();
      component.truePowerOptions = { ...baseTruePowerOptions, voltage: 230 };
      component.calculatedTruePower = undefined;
      expect(component.truePower).toBeNull();
    });

    it('should return calculatedTruePower when voltage is non-zero', () => {
      createComponent();
      component.truePowerOptions = { ...baseTruePowerOptions, voltage: 230 };
      component.calculatedTruePower = 1000;
      expect(component.truePower).toBe(1000);
    });

    it('should return null when voltage is 0 (N/A)', () => {
      createComponent();
      component.truePowerOptions = { ...baseTruePowerOptions, voltage: 0 };
      component.calculatedTruePower = 1000;
      expect(component.truePower).toBeNull();
    });
  });

  describe('True Power validation via truePowerOptions$', () => {
    it('should set isValidTruePower to true and placeholder to N/A when voltage is 0', () => {
      createComponent();
      // Arrange
      const noVoltageOptions: TruePowerOptions = { ...baseTruePowerOptions, voltage: 0 };

      // Act
      truePowerOptions$.next(noVoltageOptions);

      // Assert
      expect(component.isValidTruePower).toBe(true);
      expect(component.truePowerPlaceholder).toBe('load.general.notApplicable');
    });

    it('should call updateDetailsValidationErrors with true when voltage is 0', () => {
      createComponent();
      // Arrange
      const noVoltageOptions: TruePowerOptions = { ...baseTruePowerOptions, voltage: 0 };

      // Act
      truePowerOptions$.next(noVoltageOptions);

      // Assert
      expect(updateDetailsValidationErrorsSpy).toHaveBeenCalledWith(
        true,
        LoadLoadingComponent.validationGroup,
        component.truePowerInputName
      );
    });

    it('should set isValidTruePower to true and placeholder to truePower label when voltage is non-zero and value is valid', () => {
      createComponent();
      // Arrange
      const validOptions: TruePowerOptions = { ...baseTruePowerOptions, voltage: 230, calculatedTruePower: 1000 };

      // Act
      truePowerOptions$.next(validOptions);

      // Assert
      expect(component.isValidTruePower).toBe(true);
      expect(component.truePowerPlaceholder).toBe('load.loading.truePower');
    });

    it('should set isValidTruePower to false when voltage is non-zero and value is below minimum', () => {
      createComponent();
      // Arrange — minValue: 0, minValueInclusive: false, so 0 is invalid
      const invalidOptions: TruePowerOptions = { ...baseTruePowerOptions, voltage: 230, calculatedTruePower: 0 };

      // Act
      truePowerOptions$.next(invalidOptions);

      // Assert
      expect(component.isValidTruePower).toBe(false);
      expect(component.truePowerPlaceholder).toBe('load.loading.truePower');
    });

    it('should set isValidTruePower to false when voltage is non-zero and value exceeds maximum', () => {
      createComponent();
      // Arrange — maxValue: 10000, maxValueInclusive: true, so 10001 is invalid
      const invalidOptions: TruePowerOptions = { ...baseTruePowerOptions, voltage: 230, calculatedTruePower: 10001 };

      // Act
      truePowerOptions$.next(invalidOptions);

      // Assert
      expect(component.isValidTruePower).toBe(false);
    });

    it('should call updateDetailsValidationErrors with false when voltage is non-zero and value is invalid', () => {
      createComponent();
      // Arrange
      const invalidOptions: TruePowerOptions = { ...baseTruePowerOptions, voltage: 230, calculatedTruePower: 0 };

      // Act
      truePowerOptions$.next(invalidOptions);

      // Assert
      expect(updateDetailsValidationErrorsSpy).toHaveBeenCalledWith(
        false,
        LoadLoadingComponent.validationGroup,
        component.truePowerInputName
      );
    });

    it('should update isValidTruePower reactively when voltage changes from non-zero to zero', () => {
      createComponent();
      // Arrange & Act — first emit with voltage
      truePowerOptions$.next({ ...baseTruePowerOptions, voltage: 230, calculatedTruePower: 0 });
      expect(component.isValidTruePower).toBe(false);

      // Act — then voltage disappears (N/A)
      truePowerOptions$.next({ ...baseTruePowerOptions, voltage: 0, calculatedTruePower: 0 });

      // Assert
      expect(component.isValidTruePower).toBe(true);
    });
  });
});
