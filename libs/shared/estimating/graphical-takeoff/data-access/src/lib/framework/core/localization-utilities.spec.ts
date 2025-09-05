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
    get loadedDrawingScale() {
      return signal({ drawingUoM: { abbreviation: 'ft' } } as Scale);
    },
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
    jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue(
      ({
        drawingUoM: { abbreviation: 'm' },
      } as Scale)
    );
    const value = '456.23';

    jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('456,23');

    const localizedValue = localizationUtilities.localizeNumber(value);
    expect(localizedValue).toEqual('456,23m');
  });
});
