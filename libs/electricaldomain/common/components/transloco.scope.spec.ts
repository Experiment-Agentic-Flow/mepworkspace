import { componentSpecificLoader } from "./transloco.scope";

describe('Translation Loader', () => {
    it(`should load the translations`, async () => {
        let translations = componentSpecificLoader;
        expect(translations).toBeDefined();
    });
});