import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedCablesComponent } from './cable-grouped-cables.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import {
  BooleanOptions,
  NumberOptions,
  NumberWithOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { defNumberOptions } from '../../../test-setup';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('CableGroupedCablesComponent', () => {
  let component: CableGroupedCablesComponent;
  let fixture: ComponentFixture<CableGroupedCablesComponent>;
  let grpNoInGrpOpts: NumberOptions = {
    minValue: 1,
    minValueInclusive: true,
    maxValue: 20,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    decimalPlaces: 0,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: '',
  };
  let grpSimOverloadOpts: BooleanOptions = {
    available: true,
    notAvailableReason: '',
  };
  let cableFacade: Partial<CableFacade> = {
    groupedNoInGroup$: of(1),
    groupedNoInGroupOpts$: of(grpNoInGrpOpts),
    groupedIsLiableToSimLoad$: of(true),
    groupedIsLiableToSimLoadOpts$: of(grpSimOverloadOpts),
    inputEnabledSignal: signal(true),
    updateGroupingValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {},
    noInGroupWithOptionsSignal: signal<NumberWithOptions>({ value: 1, options: defNumberOptions }),
    updateNoInGroup: jest.fn(),
  };
  let applyService = {
    applyAfterChangeState: false,
    mouseOverApplyState: false,
  } as unknown as jest.Mocked<ApplyStateService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableGroupedCablesComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: ApplyStateService, useValue: applyService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedCablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onNoGrpdCablesEditComplete', () => {
    const opts: NumberWithOptions = { value: 1, options: defNumberOptions };

    it.each`
      noInGroup | isValid  | mouseOver | shouldCall | shouldSetApply
      ${5}      | ${true}  | ${false}  | ${true}    | ${false}
      ${null}   | ${false} | ${false}  | ${false}   | ${false}
      ${-1.2}   | ${false} | ${false}  | ${false}   | ${false}
      ${7}      | ${true}  | ${true}   | ${true}    | ${true}
    `(
      'when noInGroup=$noInGroup, isValid=$isValid, mouseOver=$mouseOver: updateNoInGroup called=$shouldCall, applyAfterChangeState set=$shouldSetApply',
      ({ noInGroup, isValid, mouseOver, shouldCall, shouldSetApply }) => {
        jest.spyOn(component, 'checkNoInGroupValid').mockReturnValue(isValid);
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        component.onNoGrpdCablesEditComplete(noInGroup, opts.options);

        expect(component.checkNoInGroupValid).toHaveBeenCalledWith(noInGroup, opts.options);

        if (shouldCall) {
          expect(cableFacade.updateNoInGroup).toHaveBeenCalledWith(noInGroup);
        } else {
          expect(cableFacade.updateNoInGroup).not.toHaveBeenCalled();
        }

        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });
});
