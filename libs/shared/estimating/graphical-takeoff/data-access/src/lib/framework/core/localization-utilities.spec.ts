import { TestBed } from '@angular/core/testing';
import { LocalizationUtilities } from './localization-utilities';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import Config from '../config/config';

describe('LocalizationUtilities', () => {
    let localizationUtilities: LocalizationUtilities;
    const translocoLocaleServiceStub = <any>{
        localizeNumber() { },
        getLocale() { return 'nl-NL' }
    };

    beforeEach(() => {
        localizationUtilities = TestBed.configureTestingModule({
            imports: [
                TranslocoTestingModule.forRoot({
                    langs: { en: {} },
                    translocoConfig: {
                        availableLangs: ['en'],
                        defaultLang: 'en',
                    }
                }),
                TranslocoLocaleModule
            ],
            providers: [
                {
                    provide: TranslocoLocaleService,
                    useFactory: () => translocoLocaleServiceStub,
                },
            ],
        }).inject(LocalizationUtilities);
    });

    it('should create an instance', () => {
        expect(localizationUtilities).toBeTruthy();
    });

    it('should localize a number', () => {
        Config.DRAWINGSCALE.drawingUoM.abbreviation = 'ft';
        const value = 123.56;

        spyOn(translocoLocaleServiceStub, 'localizeNumber').and.returnValue('123,56');

        const localizedValue = localizationUtilities.localizeNumber(value);
        expect(localizedValue).toEqual('123,56ft');
    });

    it('should localize a string', () => {
        Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
        const value = '456.23';

        spyOn(translocoLocaleServiceStub, 'localizeNumber').and.returnValue('456,23');

        const localizedValue = localizationUtilities.localizeNumber(value);
        expect(localizedValue).toEqual('456,23m');
    });
});
