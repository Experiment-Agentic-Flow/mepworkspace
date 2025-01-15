import { loader } from "./transloco.scope";

describe('Translation Loader', () => {
    it(`should load the translations`, async () => {
        let translations = loader;
        expect(translations).toBeDefined();
    });
});