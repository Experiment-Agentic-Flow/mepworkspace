import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionboardNoofwaysComponent } from './distributionboard-noofways.component';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('DistributionboardNoofwaysComponent', () => {
  let component: DistributionboardNoofwaysComponent;
  let fixture: ComponentFixture<DistributionboardNoofwaysComponent>;
  let applyService: jest.Mocked<ApplyStateService>;
  const dbFacadeStub = MockService(DistributionBoardFacade, {
    updateDetailsValidationErrors: jest.fn(),
  });
  const pdFacadeStub = MockService(ProtectivedeviceFacade);

  beforeEach(async () => {
    applyService = {} as unknown as jest.Mocked<ApplyStateService>;
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardNoofwaysComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub },
        { provide: ProtectivedeviceFacade, useFactory: () => pdFacadeStub },
        { provide: ApplyStateService, useValue: applyService },
        provideMockStore(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardNoofwaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  afterEach(() => {
    // restore the spy created with spyOn
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should no of ways be valid', () => {
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 1,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 1,
      additionalInfo: '',
    };
    expect(component.isNoOfWaysValid(noOfWays, noOfWaysOptions)).toBe(true);
  });

  it('should no of ways be invalid', () => {
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: '',
    };
    expect(component.isNoOfWaysValid(noOfWays, noOfWaysOptions)).toBe(false);
  });

  it('should update no of ways be called', () => {
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 4,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 4,
      additionalInfo: '',
    };

    var spy = jest.spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);
    expect(spy).toHaveBeenCalled();
  });

  it('should update no of ways not be called', () => {
    let noOfWays = 5;
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: '',
    };

    var spy = jest.spyOn(dbFacadeStub, 'updateNoOfWays');
    component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should return no of ways error message', () => {
    let noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 8,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 8,
      additionalInfo: '',
    };
    expect(component.getNoOfWaysError('Number Of Ways', noOfWaysOptions)).toBeDefined();
  });

  describe('onNoOfWaysEditComplete', () => {
    const noOfWaysOptions = {
      available: true,
      notAvailableReason: '',
      minValue: 1,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 1,
      additionalInfo: '',
    };

    it.each`
      noOfWays | isValid  | mouseOver | shouldCall | shouldSetApply
      ${5}     | ${true}  | ${false}  | ${true}    | ${false}
      ${null}  | ${false} | ${false}  | ${false}   | ${false}
      ${-1.2}  | ${false} | ${false}  | ${false}   | ${false}
      ${7}     | ${true}  | ${true}   | ${true}    | ${true}
    `(
      'when noOfWays=$noOfWays, isValid=$isValid, mouseOver=$mouseOver: updateNoOfWays called=$shouldCall, applyAfterChangeState set=$shouldSetApply',
      ({ noOfWays, isValid, mouseOver, shouldCall, shouldSetApply }) => {
        // Arrange
        jest.spyOn(component, 'isNoOfWaysValid').mockReturnValue(isValid);
        applyService.mouseOverApplyState = mouseOver;
        applyService.applyAfterChangeState = false;
        const spy = jest.spyOn(dbFacadeStub, 'updateNoOfWays');

        // Act
        component.onNoOfWaysEditComplete(noOfWays, noOfWaysOptions);

        // Assert
        expect(component.isNoOfWaysValid).toHaveBeenCalledWith(noOfWays, noOfWaysOptions);

        if (shouldCall) {
          expect(spy).toHaveBeenCalledWith(noOfWays);
        } else {
          expect(spy).not.toHaveBeenCalled();
        }
        expect(applyService.applyAfterChangeState).toBe(shouldSetApply);
      }
    );
  });
});
