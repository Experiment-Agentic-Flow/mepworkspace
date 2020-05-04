import { LocaleFormats } from './Region';

import { DataType } from '../field/DataType';
import { TestBed } from '@angular/core/testing';


describe('LocaleFormats', () => {



 
    beforeEach(() => {
        //TestBed.configureTestingModule({})

    });

    it('should be created', () => {
        const localeFormats: LocaleFormats = new LocaleFormats();
        expect(localeFormats).toBeTruthy();
    });

    it('should format V number', () => {
        let value1 = LocaleFormats.getFormattedNumberText(12.3456, "V2", undefined, undefined); // TODO we will use a default format for now
        let value2 = LocaleFormats.getFormattedNumberText(12, "V2", undefined, undefined); // TODO we will use a default format for now
    
        // more work to do
        //expect(value1).toBe("12.34");

        //expect(value2).toBe("12");
        expect(value2).toContain("12");
    });

    it('should format N2 number', () => {
        let value = LocaleFormats.getFormattedNumberText(12.3456, "N2", undefined, undefined); // TODO we will use a default format for now

        // more work to do
        //expect(value).toBe("12.34");
        expect(value).toContain("12");
    });
  
    it('should format N:Z- 0 to blank', () => {
        let value = LocaleFormats.getFormattedNumberText(0, "N:Z-", undefined, undefined); // TODO we will use a default format for now

        expect(value).toBe("");
    });

  
});
