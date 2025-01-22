import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { DistributionboardVoltagedropreserveComponent } from './distributionboard-voltagedropreserve.component';

describe('DistributionboardVoltagedropreserveComponent', () => {
  let component: DistributionboardVoltagedropreserveComponent;
  let fixture: ComponentFixture<DistributionboardVoltagedropreserveComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
  let supplySecondaryV1Actual: number | null;
  let voltageDropReserveInPercent: number;
  let voltageDropReserveInPercentOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 100,
    minValueInclusive: true,
    maxValueInclusive: false,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: ""
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardVoltagedropreserveComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],      
      providers: [
        {provide: DistributionBoardFacade, useFactory: () => dbFacadeStub},
         provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardVoltagedropreserveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should voltage drop reserve in volts has value', () => {
    supplySecondaryV1Actual = 230;
    voltageDropReserveInPercent = 45;
    expect(component.getvoltageDropReserveInVolts(voltageDropReserveInPercent, supplySecondaryV1Actual)).toBe(103.5);
  });

  it('should voltage drop reserve in volts has null', () => {
    supplySecondaryV1Actual = null;
    voltageDropReserveInPercent = 98;
    expect(component.getvoltageDropReserveInVolts(voltageDropReserveInPercent, supplySecondaryV1Actual!)).toBeNull();
  });

  it('should voltage drop reserve available', () => {
    expect(component.isVoltageDropReserveAvailable(DiversityMode.DefineLoad, voltageDropReserveInPercentOptions)).toBeTrue();
  });

  it('should voltage drop reserve not available', () => {
    expect(component.isVoltageDropReserveAvailable(DiversityMode.Manual, voltageDropReserveInPercentOptions)).toBeFalse();
  });

  it('should voltage drop reserve in percent be valid', () => {
    voltageDropReserveInPercent = 28;
    expect(component.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, voltageDropReserveInPercentOptions)).toBeTrue();
  });

  it('should voltage drop reserve in percent be invalid', () => {
    voltageDropReserveInPercent = 100;
    expect(component.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, voltageDropReserveInPercentOptions)).toBeFalse();
  });

  it('should give voltage drop reserve error message', () => {
    voltageDropReserveInPercent = 108; 
    var errorMessage = component.getvoltageDropReserveInPercentError('Voltage Drop Reserve', voltageDropReserveInPercent, voltageDropReserveInPercentOptions );
    expect(errorMessage).toBe("common.error.error");
  });

  it('should update voltage drop reserve', () => {
    let spy = spyOn(dbFacadeStub, 'updateVoltageDropReserve');
    const mockEvent = { target: { valueAsNumber: 50 } } as unknown as Event;
    component.onUpdateVoltageDropReserveInPercent(mockEvent, voltageDropReserveInPercentOptions);
    expect(spy).toHaveBeenCalled();
  });
});
