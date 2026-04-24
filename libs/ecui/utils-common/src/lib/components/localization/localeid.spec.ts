import { LocaleId } from "./localeid";

  describe('LocaleId', () => {
    describe('constructor', () => {
      it('should assign scripts and region based on the LocaleId ', () => {

        const localeId = new LocaleId('nl');
        expect(localeId.region).toBeUndefined();

        const localeId1 = new LocaleId('de-DE-test');
        expect(localeId1.region).toBe('TEST');

        const localeId2 = new LocaleId('de-sample-test-1');
        expect(localeId2.script).toBe('');

        const localeId3 = new LocaleId('d-sample-test');
        expect(localeId3.script).toBe('Sample');

        const localeId4 = new LocaleId('en-US');
        expect(localeId4.primary).toBe('en');
        expect(localeId4.region).toBe('US');

        const localeId5 = new LocaleId('en-us');
        expect(localeId5.primary).toBe('en');
        expect(localeId5.region).toBe('US');
      });
    });
  });