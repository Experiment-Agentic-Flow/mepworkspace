import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableParallelCablesUi } from './cable-parallel-cables.ui';
import {
  CableFacade,
  ParallelCablesSettings,
  ParallelCablesSettingsOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable, of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions } from '../../../test-setup';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('CableParallelCablesUi', () => {
  let component: CableParallelCablesUi;
  let fixture: ComponentFixture<CableParallelCablesUi>;
  let parallelCables: ParallelCablesSettings = { isSpacedMoreThanTwo: true, noInParallel: 3 };
  let parallelCablesOpts: ParallelCablesSettingsOptions = {
    isSpacedMoreThanTwo: { available: true, notAvailableReason: '' },
    noInParallel: {
      additionalInfo: '',
      available: true,
      decimalPlaces: 2,
      maxValue: 10,
      maxValueInclusive: true,
      minValue: 2,
      minValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 2,
    },
  };
  let cableFacade: Partial<CableFacade> = {
    parallelCables$: of(parallelCables),
    fetchedParallelCablesSettingsOptions$: of(parallelCablesOpts),
    inputEnabledSignal: signal(true),
    noInParallelWithOptionsSignal: signal<NumberWithOptions>({ value: 1, options: defNumberOptions }),
    updateGroupingValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {},
    updateParallelCable: jest.fn(),
  };
  let applyService = {
    applyAfterChangeState: false,
    mouseOverApplyState: false,
  } as unknown as jest.Mocked<ApplyStateService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableParallelCablesUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],

      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: ApplyStateService, useValue: applyService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableParallelCablesUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onNoParallelCableEditComplete', () => {
    const opts: NumberWithOptions = { value: 1, options: defNumberOptions };

    it.each([
      { noParallelCables: 4, isValid: true, expectedCall: true, description: 'valid value, not null' },
      { noParallelCables: null, isValid: true, expectedCall: false, description: 'null value' },
      { noParallelCables: 5, isValid: false, expectedCall: false, description: 'invalid value' },
    ])('should handle $description', ({ noParallelCables, isValid, expectedCall }) => {
      jest.spyOn(component, 'checkParallelCableValid').mockReturnValue(isValid);
      component.onNoParallelCableEditComplete(noParallelCables, opts.options);

      if (expectedCall) {
        expect(cableFacade.updateParallelCable).toHaveBeenCalledWith(noParallelCables);
      } else {
        expect(cableFacade.updateParallelCable).not.toHaveBeenCalled();
      }
    });

    it('should set applyAfterChangeState to true if mouseOverApplyState is true', () => {
      jest.spyOn(component, 'checkParallelCableValid').mockReturnValue(true);
      applyService.mouseOverApplyState = true;

      component.onNoParallelCableEditComplete(3, opts.options);

      expect(applyService.applyAfterChangeState).toBe(true);
    });
  });
});
