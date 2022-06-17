import { assembliesQuery } from './assemblies.selectors';

describe('Assemblies Selectors', () => {
    let storeState;

    beforeEach(() => {
        storeState = {
            assemblies: {
                isAssetManagerLoaded: false,
            }
        }
    });

    describe('Asset Manager Loaded', () => {
        it("getAssetManagerLoaded() should return the initial 'loaded' status", () => {
            const expectedLoaded = false;

            const result = assembliesQuery.getAssetManagerLoaded(storeState);

            expect(result).toEqual(expectedLoaded);
        });

        it("getAssetManagerLoaded() should return true as 'loaded' status", () => {
            const expectedLoaded = true;
            storeState.assemblies.isAssetManagerLoaded = true;
            const result = assembliesQuery.getAssetManagerLoaded(storeState);

            expect(result).toEqual(expectedLoaded);
        });
    });
});
