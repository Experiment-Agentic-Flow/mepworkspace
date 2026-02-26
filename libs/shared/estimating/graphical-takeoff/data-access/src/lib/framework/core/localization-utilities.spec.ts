import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { LocalizationUtilities } from './localization-utilities';

describe('LocalizationUtilities', () => {
  let localizationUtilities: LocalizationUtilities;
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {
      return 'nl-NL';
    },
  };

  let sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
    loadedDrawingScale: signal({ drawingUoM: { abbreviation: 'ft' } } as Scale),
  });

  beforeEach(() => {
    localizationUtilities = TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoLocaleService, useFactory: () => translocoLocaleServiceStub },
      ],
    }).inject(LocalizationUtilities);
  });

  it('should create an instance', () => {
    expect(localizationUtilities).toBeTruthy();
  });

  it('should localize a number', () => {
    const value = 123.56;

    jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('123,56');

    const localizedValue = localizationUtilities.localizeNumber(value);
    expect(localizedValue).toEqual('123,56ft');
  });

  it('should localize a string', () => {
    sharedGraphicalTakeoffFacade.loadedDrawingScale = signal({ drawingUoM: { abbreviation: 'm' } } as Scale);
    const value = '456.23';

    jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('456,23');

    const localizedValue = localizationUtilities.localizeNumber(value);
    expect(localizedValue).toEqual('456,23m');
  });

  describe('with optional uoMAbbreviation parameter', () => {
    it('should use provided uoMAbbreviation instead of facade value', () => {
      const value = 100.5;
      const optionalUoM = 'm';

      jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('100,50');
      // Note: loadedDrawingScale getter is still accessed due to || operator evaluation
      sharedGraphicalTakeoffFacade.loadedDrawingScale = signal({ drawingUoM: { abbreviation: 'ft' } } as Scale);

      const localizedValue = localizationUtilities.localizeNumber(value, optionalUoM);

      expect(localizedValue).toEqual('100,50m');
    });
    it('should fallback to facade value when uoMAbbreviation is undefined', () => {
      const mockSignal = signal({ drawingUoM: { abbreviation: 'ft' } } as Scale);
      sharedGraphicalTakeoffFacade.loadedDrawingScale = mockSignal;
      const value = 50.25;

      jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('50,25');

      const localizedValue = localizationUtilities.localizeNumber(value, undefined);

      expect(localizedValue).toEqual('50,25ft');
    });

    it('should fallback to facade value when uoMAbbreviation is empty string', () => {
      const mockSignal = signal({ drawingUoM: { abbreviation: 'ft' } } as Scale);
      sharedGraphicalTakeoffFacade.loadedDrawingScale = mockSignal;
      const value = 75.5;

      jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('75,50');

      // Empty string is falsy, so it will use facade value due to || operator
      const localizedValue = localizationUtilities.localizeNumber(value, '');

      expect(localizedValue).toEqual('75,50ft');
    });
  });
});
