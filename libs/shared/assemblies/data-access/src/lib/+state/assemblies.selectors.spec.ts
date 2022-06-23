import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { assembliesQuery } from './assemblies.selectors';

describe('Assemblies Selectors', () => {
    let storeState;

    beforeEach(() => {
        storeState = {
            assemblies: {
            isAssetManagerLoaded: false,
            folders: []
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

    describe('Get All Folders', () => {
      it("getAllFolders() should return the initial 'folders' array", () => {
          const expectedFolders = [];

          const result = assembliesQuery.getAllFolders(storeState);

          expect(result).toEqual(expectedFolders);
      });

      it("getAllFolders() should return the 'folders' array", () => {
        const expectedFolders = [
          { id: '123', path: 'Folder1' },
          { id: '1234', path: 'Folder2' }
          ] as AssemblyFolder[];
          storeState.assemblies.folders = expectedFolders;
          const result = assembliesQuery.getAllFolders(storeState);

          expect(result).toEqual(expectedFolders);
      });
  });
});
