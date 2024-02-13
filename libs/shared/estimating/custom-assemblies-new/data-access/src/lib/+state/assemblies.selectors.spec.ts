import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  CalculationBaseType,
  FolderStatusMode,
  MeasureType,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { ASSEMBLIES_FEATURE_KEY, AssembliesPartialState, initialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';

describe('Assemblies Selectors', () => {
  let storeState: AssembliesPartialState;

  beforeEach(() => {
    storeState = {
      assemblies: { ...initialState },
    };
  });

  describe('getAllFolders()', () => {
    it("should return the initial 'folders' array", () => {
      const expectedFolders = [];

      const result = assembliesQuery.getAllFolders(storeState);

      expect(result).toEqual(expectedFolders);
    });

    it("should return the 'folders' array", () => {
      const expectedFolders = [
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder2' },
      ] as AssemblyFolder[];
      storeState.assemblies.folders = expectedFolders;
      const result = assembliesQuery.getAllFolders(storeState);

      expect(result).toEqual(expectedFolders);
    });
  });

  it("getAssemblyItems() should return the 'assemblyItems' array", () => {
    const items: AssemblyItem[] = [
      {
        base: CalculationBaseType.Count,
        quantity: 5,
        id: '11',
        topazId: '11topazId',
      },
      {
        base: CalculationBaseType.Length,
        quantity: 22,
        id: '12',
        topazId: '12topazId',
      },
    ];
    storeState.assemblies.assemblyItems = items;
    const result = assembliesQuery.getAssemblyItems(storeState);

    expect(result).toEqual(items);
  });

  it("getTopazItems() should return the 'topazItems' array", () => {
    const items: TopazItem[] = [
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        price: 250,
        labor: 12,
        priceUnit: 1,
        laborUnit: 10,
        id: '11',
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        price: 1500,
        labor: 225,
        priceUnit: 1,
        laborUnit: 10,
        id: '12',
        measureType: MeasureType.Count,
        hasMateria3DImage: true,
      },
    ];
    storeState.assemblies.topazItems = items;
    const result = assembliesQuery.getTopazItems(storeState);

    expect(result).toEqual(items);
  });

  it("getSelectedFolder should return the 'selectedFolder'", () => {
    const expectedItem = { id: '1234', path: 'Folder1' } as AssemblyFolder;
    storeState.assemblies.folders = [
      { id: '1234', path: 'Folder1' },
      { id: '12345', path: 'Folder2' },
      { id: '75321', path: 'Folder3' },
    ] as AssemblyFolder[];
    storeState.assemblies.selectedRootFolderId = '123';
    storeState.assemblies.selectedFolders = { '123': '1234', '2587': '75321' } as { [key: string]: string };

    const result = assembliesQuery.getSelectedFolder(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedAssembly should return the 'selectedAssembly'", () => {
    const expectedItem = { id: '123456', path: 'Folder1' } as Assembly;
    storeState.assemblies.selectedAssembly = expectedItem;

    const result = assembliesQuery.getSelectedAssembly(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getError should return the 'error'", () => {
    const expectedItem = {};
    storeState.assemblies.error = {};

    const result = assembliesQuery.getError(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSaveFolderStatus should return the 'error'", () => {
    const expectedItem = FolderStatusMode.Pending;
    storeState.assemblies.saveFolderStatus = FolderStatusMode.Pending;

    const result = assembliesQuery.getSaveFolderStatus(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getIsSpinnerVisible should return the 'isSpinnerVisible'", () => {
    const expectedItem = true;
    storeState.assemblies.isSpinnerVisible = expectedItem;

    const result = assembliesQuery.getIsSpinnerVisible(storeState);

    expect(result).toEqual(expectedItem);
  });

  describe('getRootFolders', () => {
    it('should get only root folders (folders without parent)', () => {
      const allFolders = [
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder2', parentId: '123' },
      ] as AssemblyFolder[];

      storeState.assemblies.folders = allFolders;
      const result = assembliesQuery.getRootFolders(storeState);

      expect(result).toEqual([{ id: '123', path: 'Folder1' }] as AssemblyFolder[]);
    });
  });

  describe('isCreatorInitialized', () => {
    [true, false].forEach((value) => {
      it('should get the status of creator', () => {
        storeState.assemblies.isCreatorInitialized = value;

        const result = assembliesQuery.getIsCreatorInitialized(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('isRootFoldersLoaded', () => {
    [true, false].forEach((value) => {
      it('should get the status for root folders', () => {
        storeState.assemblies.isRootFoldersLoaded = value;

        const result = assembliesQuery.getRootFoldersLoaded(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getExpandedFoldersKeys ', () => {
    it('should get expanded folders keys', () => {
      const expandedFoldersKeys = ['1', '2', '3'];
      storeState.assemblies.expandedFoldersKeys = expandedFoldersKeys;

      const result = assembliesQuery.getExpandedFoldersKeys(storeState);
      expect(result).toEqual(expandedFoldersKeys);
    });
  });

  describe('getAllAssemblies()', () => {
    it("should return the initial 'assemblies' array", () => {
      const expectedAssemblies = [];

      const result = assembliesQuery.getAllAssemblies(storeState);

      expect(result).toEqual(expectedAssemblies);
    });

    it("should return the 'assemblies' array", () => {
      const expectedAssemblies = [
        { id: '851826', path: 'Folder/Drummer', assetName: 'Drum Assembly' },
        { id: '476952', path: 'electrical/Cable', assetName: 'Cable Assembly' },
      ] as Assembly[];
      storeState.assemblies.assemblies = expectedAssemblies;
      const result = assembliesQuery.getAllAssemblies(storeState);

      expect(result).toEqual(expectedAssemblies);
    });
  });

  describe('getAssembliesLoadedStatus()', () => {
    it("should return the initial 'getAssembliesLoadedStatus' status", () => {
      const result = assembliesQuery.getAssembliesLoadedStatus(storeState);

      expect(result).toBeFalsy();
    });

    [true, false].forEach((value) => {
      it("should return the 'assemblies' array", () => {
        storeState.assemblies.assembliesLoaded = value;
        const result = assembliesQuery.getAssembliesLoadedStatus(storeState);

        expect(result).toEqual(value);
      });
    });
  });

  it("getSelectedRootFolderId should return the 'selectedRootFolderId'", () => {
    const expectedItem = '123456';
    storeState.assemblies.selectedRootFolderId = expectedItem;

    const result = assembliesQuery.getSelectedRootFolderId(storeState);

    expect(result).toEqual(expectedItem);
  });

  describe('getSplitterConfigurations', () => {
    it('should get splitter configuration for Assemblies', () => {
      const expected: SplitterConfig = {
        name: 'Assemblies',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [],
          },
        ],
      };

      storeState[ASSEMBLIES_FEATURE_KEY].splitterConfigurations = [expected];
      const result = assembliesQuery.getSplitterConfigurationForAssemblies(storeState);

      expect(result).toEqual(expected);
    });

    it('should get splitter configuration for AssemblyBuilder', () => {
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
          },
        ],
      };

      storeState[ASSEMBLIES_FEATURE_KEY].splitterConfigurations = [expected];
      const result = assembliesQuery.getSplitterConfigurationForAssemblyBuilder(storeState);

      expect(result).toEqual(expected);
    });
  });

  describe('isEditingAssemblyItem', () => {
    [true, false].forEach((value) => {
      it('should get the status of an item/multiple items being edited in the assembly ', () => {
        storeState.assemblies.isEditingAssemblyItem = value;

        const result = assembliesQuery.getIsEditingAssemblyItem(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('isSavingAssembly', () => {
    [true, false].forEach((value) => {
      it('should get the status of an assembly being in saving process or not', () => {
        storeState.assemblies.isSavingAssembly = value;

        const result = assembliesQuery.getIsSavingAssembly(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('getSelectedRootFolderName', () => {
    it('should get the selected root folder name based on the selected root folder', () => {
      const expectedIndustry = 'Mechanical';
      const mockSelectedFolderId = '1234';
      const mockRootFolders = [
        { id: '123', path: 'Folder1', folderName: 'Electrical' },
        { id: '1234', path: 'Folder2', folderName: 'Mechanical' },
      ] as AssemblyFolder[];
      storeState.assemblies.selectedRootFolderId = mockSelectedFolderId;
      storeState.assemblies.folders = mockRootFolders;

      const result = assembliesQuery.getSelectedRootFolderName(storeState);
      expect(result).toEqual(expectedIndustry);
    });
  });
});
