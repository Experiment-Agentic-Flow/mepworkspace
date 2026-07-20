import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { dummyNumberOpts } from '../../../test-setup';
import { SupplyVoltageComponent } from './supply-voltage.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('SupplyVoltageComponent', () => {
  let component: SupplyVoltageComponent;
  let fixture: ComponentFixture<SupplyVoltageComponent>;
  let supplyFacade: SupplyFacade;
  let supply: ViewSupply = {
    nominalSinglePhaseVoltage: 100,
    nominalThreePhaseVoltage: 200,
  };
  let applyService = {} as unknown as jest.Mocked<ApplyStateService>;

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedSupply$ = of(supply);
    supplyFacade.fetchedNominalSinglePhaseVoltageOptions$ = of(dummyNumberOpts);
    supplyFacade.fetchedNominalThreePhaseVoltageOptions$ = of(dummyNumberOpts);
    ((supplyFacade.inputEnabledSignal = signal(true)), (supplyFacade.update3PhaseVoltage = jest.fn()));
    supplyFacade.update1PhaseVoltage = jest.fn();

    await TestBed.configureTestingModule({
      imports: [
        SupplyVoltageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideMockStore({}),
        { provide: SupplyFacade, useValue: supplyFacade },
        { provide: ApplyStateService, useValue: applyService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyVoltageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });

  describe('on3pVoltageEditComplete', () => {
    it.each`
      threePhasevoltage | isValid  | mouseOver | shouldCall | shouldSetApply
      ${400}            | ${true}  | ${false}  | ${true}    | ${false}
      ${null}           | ${false} | ${false}  | ${false}   | ${false}
      ${230}            | ${false} | ${false}  | ${false}   | ${false}
      ${415}            | ${true}  | ${true}   | ${true}    | ${true}
    `(
      'when threePhasevoltage=$threePhasevoltage, isValid=$isValid, mouseOver=$mouseOver: update3PhaseVoltage called=$shouldCall, applyAfterChangeState set=$shouldSetApply',
      ({ threePhasevoltage, isValid, mouseOver, shouldCall, shouldSetApply }) => {
        jest.spyOn(component, 'isVoltageValid').mockReturnValue(isValid);
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        component.on3pVoltageEditComplete(threePhasevoltage, dummyNumberOpts);

        expect(component.isVoltageValid).toHaveBeenCalledWith(threePhasevoltage, dummyNumberOpts);

        if (shouldCall) {
          expect(supplyFacade.update3PhaseVoltage).toHaveBeenCalledWith(threePhasevoltage);
        } else {
          expect(supplyFacade.update3PhaseVoltage).not.toHaveBeenCalled();
        }

        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });

  describe('on1pVoltageEditComplete', () => {
    it.each`
      singlePhasevoltage | isValid  | mouseOver | shouldDispatch | shouldSetApply
      ${230}             | ${true}  | ${false}  | ${true}        | ${false}
      ${null}            | ${false} | ${false}  | ${false}       | ${false}
      ${180}             | ${false} | ${false}  | ${false}       | ${false}
      ${240}             | ${true}  | ${true}   | ${true}        | ${true}
    `(
      'when singlePhasevoltage=$singlePhasevoltage, isValid=$isValid, mouseOver=$mouseOver, shouldDispatch=$shouldDispatch, shouldSetApply=$shouldSetApply',
      ({ singlePhasevoltage, isValid, mouseOver, shouldDispatch, shouldSetApply }) => {
        // Arrange
        jest.spyOn(component, 'isVoltageValid').mockReturnValue(isValid);
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;

        // Act
        component.on1pVoltageEditComplete(singlePhasevoltage, dummyNumberOpts);

        expect(component.isVoltageValid).toHaveBeenCalledWith(singlePhasevoltage, dummyNumberOpts);

        // Assert
        if (shouldDispatch) {
          expect(supplyFacade.update1PhaseVoltage).toHaveBeenCalledWith(singlePhasevoltage);
        } else {
          expect(supplyFacade.update1PhaseVoltage).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });
});
