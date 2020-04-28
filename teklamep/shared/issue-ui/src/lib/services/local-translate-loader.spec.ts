/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalTranslateLoader } from './local-translate-loader';

describe('LocalTranslateLoader', () => {
    it('should be created', () => {
      const translateLoader: LocalTranslateLoader = new LocalTranslateLoader();
      expect(translateLoader).toBeTruthy();
    });

    it('should have equal amount of translations per language', (done) => {
      const translateLoader: LocalTranslateLoader = new LocalTranslateLoader();

      const promises = [
        translateLoader.getTranslation('en').toPromise(),
        translateLoader.getTranslation('nl').toPromise(),
        translateLoader.getTranslation('de').toPromise(),
        translateLoader.getTranslation('ro').toPromise(),
        translateLoader.getTranslation('fr').toPromise()
      ];

      Promise.all(promises).then((translations => {
        const enKeys = Object.keys(translations[0]).length;
        const nlKeys = Object.keys(translations[1]).length;
        const deKeys = Object.keys(translations[2]).length;
        const roKeys = Object.keys(translations[3]).length;
        const frKeys = Object.keys(translations[4]).length;

        expect(enKeys).toBeGreaterThan(0);
        expect(nlKeys).toBeCloseTo(enKeys);
        expect(deKeys).toBeCloseTo(enKeys);
        expect(roKeys).toBeCloseTo(enKeys);
        expect(frKeys).toBeCloseTo(enKeys);

        done();
      }), (reason) => {
        fail(reason);
      });
    });
});
