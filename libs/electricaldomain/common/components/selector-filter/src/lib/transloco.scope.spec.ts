import { loader } from "./transloco.scope";

jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('Translation Loader', () => {
    it(`should load the translations`, async () => {
        let translations = loader;
        expect(translations).toBeDefined();
    });
});