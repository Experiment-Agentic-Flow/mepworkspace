import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SupplyFaultLevelsComponent } from './supply-fault-levels.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('SupplyFaultLevelsComponent', () => {
  let component: SupplyFaultLevelsComponent;
  let fixture: ComponentFixture<SupplyFaultLevelsComponent>;
  let supplyFacadeStub: SupplyFacade;
  let applyService = {} as unknown as jest.Mocked<ApplyStateService>;

  beforeEach(async () => {
    supplyFacadeStub = MockService(SupplyFacade);
    supplyFacadeStub.fetchedSupply$ = EMPTY;
    supplyFacadeStub.phaseFaultLevels$ = of({ faultCurrent: 0, powerFactor: 0, ze: 0, re: 0, xe: 0 });
    supplyFacadeStub.earthFaultLevels$ = of({ faultCurrent: 0, powerFactor: 0, ze: 0, re: 0, xe: 0 });
    supplyFacadeStub.phaseFaultLevelsOptions$ = of({
      faultCurrent: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      powerFactor: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      re: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      xe: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      ze: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
    });
    supplyFacadeStub.earthFaultLevelsOptions$ = of({
      faultCurrent: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      powerFactor: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      re: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      xe: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
      ze: {
        additionalInfo: '',
        available: true,
        decimalPlaces: 2,
        maxValue: 1,
        maxValueInclusive: true,
        minValue: 0.02,
        minValueInclusive: true,
        selectAlternativeStep: 0.1,
        preferredAlternativeValue: 0.02,
        notAvailableReason: '',
      },
    });
    supplyFacadeStub.fetchedSystemEarthingOptions$ = EMPTY;
    supplyFacadeStub.inputEnabledSignal = signal(true);

    await TestBed.configureTestingModule({
      imports: [
        SupplyFaultLevelsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: SupplyFacade, useValue: supplyFacadeStub },
        { provide: ApplyStateService, useValue: applyService },
        provideMockStore(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyFaultLevelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });

  describe('onPhaseFaultLevelFaultCurrentEditComplete', () => {
    it.each`
      faultCurrent | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}       | ${true}  | ${false}  | ${true}        | ${false}
      ${null}      | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2}      | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}       | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when faultCurrent=$faultCurrent, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ faultCurrent, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidPhaseFaultLevelFaultCurrent = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onPhaseFaultLevelFaultCurrentEditComplete(faultCurrent);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level fault current'),
              faultLevelFaultCurrent: faultCurrent,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(
            expect.any(String),
            component.phaseFaultLevelFaultCurrentInputName
          );
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onPhaseFaultLevelPowerFactorEditComplete', () => {
    const powerFactorInputName = 'phaseFaultLevelPowerFactor';

    it.each`
      powerFactor | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.95}     | ${true}  | ${false}  | ${true}        | ${false}
      ${null}     | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2}     | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}      | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when powerFactor=$powerFactor, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ powerFactor, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidPhaseFaultLevelPowerFactor = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onPhaseFaultLevelPowerFactorEditComplete(powerFactor);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level power factor'),
              faultLevelPowerFactor: powerFactor,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(
            expect.any(String),
            component.phaseFaultLevelPowerFactorInputName
          );
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onPhaseFaultLevelZeEditComplete', () => {
    it.each`
      ze      | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}  | ${true}  | ${false}  | ${true}        | ${false}
      ${null} | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2} | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}  | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when ze=$ze, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ ze, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidPhaseFaultLevelZe = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onPhaseFaultLevelZeEditComplete(ze);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level ze'),
              faultLevelZe: ze,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(expect.any(String), component.phaseFaultLevelZeInputName);
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onEarthFaultLevelXeEditComplete', () => {
    it.each`
      xe      | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}  | ${true}  | ${false}  | ${true}        | ${false}
      ${null} | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2} | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}  | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when xe=$xe, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ xe, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidEarthFaultLevelXe = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onEarthFaultLevelXeEditComplete(xe);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level xe'),
              faultLevelXe: xe,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(expect.any(String), component.earthFaultLevelXeInputName);
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onPhaseFaultLevelReEditComplete', () => {
    const reInputName = 'phaseFaultLevelRe';

    it.each`
      re      | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}  | ${true}  | ${false}  | ${true}        | ${false}
      ${null} | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2} | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}  | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when re=$re, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ re, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidPhaseFaultLevelRe = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onPhaseFaultLevelReEditComplete(re);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level re'),
              faultLevelRe: re,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(expect.any(String), component.phaseFaultLevelReInputName);
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onPhaseFaultLevelXeEditComplete', () => {
    it.each`
      xe      | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}  | ${true}  | ${false}  | ${true}        | ${false}
      ${null} | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2} | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}  | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when xe=$xe, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ xe, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidPhaseFaultLevelXe = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onPhaseFaultLevelXeEditComplete(xe);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level xe'),
              faultLevelXe: xe,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(expect.any(String), component.phaseFaultLevelXeInputName);
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onEarthFaultLevelFaultCurrentEditComplete', () => {
    const faultCurrentInputName = 'earthFaultLevelFaultCurrent';

    it.each`
      faultCurrent | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}       | ${true}  | ${false}  | ${true}        | ${false}
      ${null}      | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2}      | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}       | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when faultCurrent=$faultCurrent, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ faultCurrent, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidEarthFaultLevelFaultCurrent = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onEarthFaultLevelFaultCurrentEditComplete(faultCurrent);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level fault current'),
              faultLevelFaultCurrent: faultCurrent,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(
            expect.any(String),
            component.earthFaultLevelFaultCurrentInputName
          );
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onEarthFaultLevelPowerFactorEditComplete', () => {
    it.each`
      powerFactor | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.95}     | ${true}  | ${false}  | ${true}        | ${false}
      ${null}     | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2}     | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}      | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when powerFactor=$powerFactor, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ powerFactor, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidEarthFaultLevelPowerFactor = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onEarthFaultLevelPowerFactorEditComplete(powerFactor);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level power factor'),
              faultLevelPowerFactor: powerFactor,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(
            expect.any(String),
            component.earthFaultLevelPowerFactorInputName
          );
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onEarthFaultLevelZeEditComplete', () => {
    it.each`
      ze      | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}  | ${true}  | ${false}  | ${true}        | ${false}
      ${null} | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2} | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}  | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when ze=$ze, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ ze, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidEarthFaultLevelZe = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onEarthFaultLevelZeEditComplete(ze);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level ze'),
              faultLevelZe: ze,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(expect.any(String), component.earthFaultLevelZeInputName);
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('onEarthFaultLevelReEditComplete', () => {
    it.each`
      re      | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${0.5}  | ${true}  | ${false}  | ${true}        | ${false}
      ${null} | ${false} | ${false}  | ${false}       | ${false}
      ${-1.2} | ${false} | ${false}  | ${false}       | ${false}
      ${0.7}  | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when re=$re, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ re, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        const storeSpy = jest.spyOn(component['store'], 'dispatch');
        const updateFormatingSpy = jest.spyOn(component, 'updateFormating');
        component.isValidEarthFaultLevelRe = isValid;
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.onEarthFaultLevelReEditComplete(re);

        // Assert
        if (shouldDispatch) {
          expect(storeSpy).toHaveBeenCalledWith(
            expect.objectContaining({
              type: expect.stringContaining('Set fault level re'),
              faultLevelRe: re,
              typeOfFaultLevel: expect.any(String),
            })
          );
          expect(updateFormatingSpy).toHaveBeenCalledWith(expect.any(String), component.earthFaultLevelReInputName);
        } else {
          expect(storeSpy).not.toHaveBeenCalled();
          expect(updateFormatingSpy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });
});
