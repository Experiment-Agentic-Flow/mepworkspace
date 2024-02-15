import {
  Assembly,
  AssemblyItem,
  CalculationBaseType,
  ListStatusMode,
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
      'assemblies-new': { ...initialState }, // TODO replace with assemblies after flag removal
    };
  });

//   describe('getAllLists()', () => {
//     it("should return the initial 'lists' array", () => {
//       const expectedLists = [];

//       const result = assembliesQuery.getAllLists(storeState);

//       expect(result).toEqual(expectedLists);
//     });

  //   it("should return the 'lists' array", () => {
  //     const expectedLists = [
  //       { id: '123', path: 'List1' },
  //       { id: '1234', path: 'List2' },
  //     ] as AssemblyList[];
  //     storeState.assemblies.lists = expectedLists;
  //     const result = assembliesQuery.getAllLists(storeState);

  //     expect(result).toEqual(expectedLists);
  //   });
  // });

  // it("getAssemblyItems() should return the 'assemblyItems' array", () => {
  //   const items: AssemblyItem[] = [
  //     {
  //       base: CalculationBaseType.Count,
  //       quantity: 5,
  //       id: '11',
  //       topazId: '11topazId',
  //     },
  //     {
  //       base: CalculationBaseType.Length,
  //       quantity: 22,
  //       id: '12',
  //       topazId: '12topazId',
  //     },
  //   ];
  //   storeState.assemblies.assemblyItems = items;
  //   const result = assembliesQuery.getAssemblyItems(storeState);

  //   expect(result).toEqual(items);
  // });

  // it("getTopazItems() should return the 'topazItems' array", () => {
  //   const items: TopazItem[] = [
  //     {
  //       itemDescription: 'Item description 1',
  //       size: '1/2',
  //       price: 250,
  //       labor: 12,
  //       priceUnit: 1,
  //       laborUnit: 10,
  //       id: '11',
  //       measureType: MeasureType.Count,
  //       hasMateria3DImage: false,
  //     },
  //     {
  //       itemDescription: 'Item description 2',
  //       size: '3/4',
  //       price: 1500,
  //       labor: 225,
  //       priceUnit: 1,
  //       laborUnit: 10,
  //       id: '12',
  //       measureType: MeasureType.Count,
  //       hasMateria3DImage: true,
  //     },
  //   ];
  //   storeState.assemblies.topazItems = items;
  //   const result = assembliesQuery.getTopazItems(storeState);

  //   expect(result).toEqual(items);
  // });

  // it("getSelectedList should return the 'selectedList'", () => {
  //   const expectedItem = { id: '1234', path: 'List1' } as AssemblyList;
  //   storeState.assemblies.lists = [
  //     { id: '1234', path: 'List1' },
  //     { id: '12345', path: 'List2' },
  //     { id: '75321', path: 'List3' },
  //   ] as AssemblyList[];
  //   storeState.assemblies.selectedRootListId = '123';
  //   storeState.assemblies.selectedLists = { '123': '1234', '2587': '75321' } as { [key: string]: string };

  //   const result = assembliesQuery.getSelectedList(storeState);

  //   expect(result).toEqual(expectedItem);
  // });

  // it("getSelectedAssembly should return the 'selectedAssembly'", () => {
  //   const expectedItem = { id: '123456', path: 'List1' } as Assembly;
  //   storeState.assemblies.selectedAssembly = expectedItem;

  //   const result = assembliesQuery.getSelectedAssembly(storeState);

  //   expect(result).toEqual(expectedItem);
  // });

  // it("getError should return the 'error'", () => {
  //   const expectedItem = {};
  //   storeState.assemblies.error = {};

  //   const result = assembliesQuery.getError(storeState);

  //   expect(result).toEqual(expectedItem);
  // });

  // it("getSaveListStatus should return the 'error'", () => {
  //   const expectedItem = ListStatusMode.Pending;
  //   storeState.assemblies.saveListStatus = ListStatusMode.Pending;

  //   const result = assembliesQuery.getSaveListStatus(storeState);

  //   expect(result).toEqual(expectedItem);
  // });

  // it("getIsSpinnerVisible should return the 'isSpinnerVisible'", () => {
  //   const expectedItem = true;
  //   storeState.assemblies.isSpinnerVisible = expectedItem;

  //   const result = assembliesQuery.getIsSpinnerVisible(storeState);

  //   expect(result).toEqual(expectedItem);
  // });

  // describe('getRootLists', () => {
  //   it('should get only root lists (lists without parent)', () => {
  //     const allLists = [
  //       { id: '123', path: 'List1' },
  //       { id: '1234', path: 'List2', parentId: '123' },
  //     ] as AssemblyList[];

  //     storeState.assemblies.lists = allLists;
  //     const result = assembliesQuery.getRootLists(storeState);

  //     expect(result).toEqual([{ id: '123', path: 'List1' }] as AssemblyList[]);
  //   });
  // });

  // describe('isCreatorInitialized', () => {
  //   [true, false].forEach((value) => {
  //     it('should get the status of creator', () => {
  //       storeState.assemblies.isCreatorInitialized = value;

  //       const result = assembliesQuery.getIsCreatorInitialized(storeState);
  //       expect(result).toEqual(value);
  //     });
  //   });
  // });

  // describe('isRootListsLoaded', () => {
  //   [true, false].forEach((value) => {
  //     it('should get the status for root lists', () => {
  //       storeState.assemblies.isRootListsLoaded = value;

  //       const result = assembliesQuery.getRootListsLoaded(storeState);
  //       expect(result).toEqual(value);
  //     });
  //   });
  // });

  // describe('getExpandedListsKeys ', () => {
  //   it('should get expanded lists keys', () => {
  //     const expandedListsKeys = ['1', '2', '3'];
  //     storeState.assemblies.expandedListsKeys = expandedListsKeys;

  //     const result = assembliesQuery.getExpandedListsKeys(storeState);
  //     expect(result).toEqual(expandedListsKeys);
  //   });
  // });

  // describe('getAllAssemblies()', () => {
  //   it("should return the initial 'assemblies' array", () => {
  //     const expectedAssemblies = [];

  //     const result = assembliesQuery.getAllAssemblies(storeState);

  //     expect(result).toEqual(expectedAssemblies);
  //   });

  //   it("should return the 'assemblies' array", () => {
  //     const expectedAssemblies = [
  //       { id: '851826', path: 'List/Drummer', assetName: 'Drum Assembly' },
  //       { id: '476952', path: 'electrical/Cable', assetName: 'Cable Assembly' },
  //     ] as Assembly[];
  //     storeState.assemblies.assemblies = expectedAssemblies;
  //     const result = assembliesQuery.getAllAssemblies(storeState);

  //     expect(result).toEqual(expectedAssemblies);
  //   });
  // });

  // describe('getAssembliesLoadedStatus()', () => {
  //   it("should return the initial 'getAssembliesLoadedStatus' status", () => {
  //     const result = assembliesQuery.getAssembliesLoadedStatus(storeState);

  //     expect(result).toBeFalsy();
  //   });

  //   [true, false].forEach((value) => {
  //     it("should return the 'assemblies' array", () => {
  //       storeState.assemblies.assembliesLoaded = value;
  //       const result = assembliesQuery.getAssembliesLoadedStatus(storeState);

  //       expect(result).toEqual(value);
  //     });
  //   });
  // });

  // it("getSelectedRootListId should return the 'selectedRootListId'", () => {
  //   const expectedItem = '123456';
  //   storeState.assemblies.selectedRootListId = expectedItem;

  //   const result = assembliesQuery.getSelectedRootListId(storeState);

  //   expect(result).toEqual(expectedItem);
  // });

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

  // describe('isEditingAssemblyItem', () => {
  //   [true, false].forEach((value) => {
  //     it('should get the status of an item/multiple items being edited in the assembly ', () => {
  //       storeState.assemblies.isEditingAssemblyItem = value;

  //       const result = assembliesQuery.getIsEditingAssemblyItem(storeState);
  //       expect(result).toEqual(value);
  //     });
  //   });
  // });

  // describe('isSavingAssembly', () => {
  //   [true, false].forEach((value) => {
  //     it('should get the status of an assembly being in saving process or not', () => {
  //       storeState.assemblies.isSavingAssembly = value;

  //       const result = assembliesQuery.getIsSavingAssembly(storeState);
  //       expect(result).toEqual(value);
  //     });
  //   });
  // });

  // describe('getSelectedRootListName', () => {
  //   it('should get the selected root list name based on the selected root list', () => {
  //     const expectedIndustry = 'Mechanical';
  //     const mockSelectedListId = '1234';
  //     const mockRootLists = [
  //       { id: '123', path: 'List1', listName: 'Electrical' },
  //       { id: '1234', path: 'List2', listName: 'Mechanical' },
  //     ] as AssemblyList[];
  //     storeState.assemblies.selectedRootListId = mockSelectedListId;
  //     storeState.assemblies.lists = mockRootLists;

  //     const result = assembliesQuery.getSelectedRootListName(storeState);
  //     expect(result).toEqual(expectedIndustry);
  //   });
  // });
});
