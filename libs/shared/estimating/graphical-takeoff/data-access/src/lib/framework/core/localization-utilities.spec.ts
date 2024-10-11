import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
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

    spyOn(translocoLocaleServiceStub, 'localizeNumber').and.returnValue('123,56');

    const localizedValue = localizationUtilities.localizeNumber(value);
    expect(localizedValue).toEqual('123,56ft');
  });

  it('should localize a string', () => {
    spyOnProperty(sharedGraphicalTakeoffFacade, 'loadedDrawingScale', 'get').and.returnValue(
      signal({
        drawingUoM: { abbreviation: 'm' },
      } as Scale)
    );
    const value = '456.23';

    spyOn(translocoLocaleServiceStub, 'localizeNumber').and.returnValue('456,23');

    const localizedValue = localizationUtilities.localizeNumber(value);
    expect(localizedValue).toEqual('456,23m');
  });
});
