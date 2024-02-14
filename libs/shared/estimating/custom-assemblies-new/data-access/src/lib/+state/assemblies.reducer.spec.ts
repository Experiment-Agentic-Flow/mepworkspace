import {
  Assembly,
  AssemblyItem,
  CalculationBaseType,
  ListCategories,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
  TopazItem,
  UiContentList,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesState, reducer, initialState as defaultInitialState } from './assemblies.reducer';

describe('Assemblies Reducer', () => {
  let initialState: AssembliesState;

  beforeEach(() => {
    initialState = {
      lists: [],
      assemblyItems: [],
      selectedCategories: {} as ListCategories,
      selectedIndustry: null,
      selectedList: null,
      selectedAssembly: {} as Assembly,
      error: {},
      saveListStatus: ListStatusMode.None,
      topazItems: [],
      isSpinnerVisible: false,
      isCreatorInitialized: false,
      isRootListsLoaded: false,
      expandedListsKeys: [],
      assemblies: [],
      assembliesLoaded: false,
      splitterConfigurations: [],
      selectedLists: {} as { [key: string]: string },
      isEditingAssemblyItem: false,
      isSavingAssembly: false,
    };
  });

  describe('loadListsSuccess', () => {
    it('should not update state for lists, update only the spinner if no lists are received from action', () => {
      const state = Object.freeze({ ...initialState });
      const loadListsAction = AssembliesActions.loadListsSuccess({
        lists: [],
      });

      const newState = reducer(state, loadListsAction);

      expect(newState).toEqual({ ...state, isSpinnerVisible: false });
      expect(newState.lists).toEqual(state.lists);
    });

    it('should set lists received from action', () => {
      const state = Object.freeze({ ...initialState });
      const expectedLists = [
        { id: '123', description: 'List1' },
        { id: '1234', description: 'List2' },
      ] as UiContentList[];
      const loadListsAction = AssembliesActions.loadListsSuccess({
        lists: expectedLists,
      });

      const newState = reducer(state, loadListsAction);
      expect(newState).toEqual({ ...state, lists: expectedLists });
    });

    it('should remove duplicate lists', () => {
      const initialLists = [{ id: '123', description: 'List1' }] as UiContentList[];
      const expectedLists = [
        { id: '123', description: 'List1' },
        { id: '1234', description: 'List2' },
      ] as UiContentList[];
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const loadListsAction = AssembliesActions.loadListsSuccess({
        lists: expectedLists,
      });

      const newState = reducer(state, loadListsAction);
      expect(newState).toEqual({ ...state, lists: expectedLists, isSpinnerVisible: false });
    });
  });

  // it('loadLists - should put isSpinnerVisible on true ', () => {
  //   initialState.isSpinnerVisible = false;
  //   const state = Object.freeze({ ...initialState });

  //   const loadListsAction = AssembliesActions.loadLists({ parentListId: '123' });

  //   const newState = reducer(state, loadListsAction);
  //   expect(newState).toEqual({
  //     ...state,
  //     isSpinnerVisible: true,
  //   });
  // });

  it('loadListsFailure - should put isSpinnerVisible on false ', () => {
    initialState.isSpinnerVisible = true;
    const state = Object.freeze({ ...initialState });

    const loadListsActionFailureAction = AssembliesActions.loadListsFailure({ error: 'error}' });

    const newState = reducer(state, loadListsActionFailureAction);
    expect(newState).toEqual({
      ...state,
      isSpinnerVisible: false,
    });
  });

  // it('createListSuccess - should add list', () => {
  //   const initialLists = [{ id: '123', description: 'List1' }] as UiContentList[];
  //   const expectedLists = [
  //     { id: '1234', description: 'List2' },
  //     { id: '123', description: 'List1' },
  //   ] as UiContentList[];
  //   const createListAction = AssembliesActions.createListSuccess({
  //     newList: { id: '1234', description: 'List2' } as UiContentList,
  //   });
  //   initialState.lists = initialLists;

  //   const newState = reducer(initialState, createListAction);
  //   expect(newState).toEqual({
  //     ...initialState,
  //     lists: expectedLists,
  //     error: null,
  //     saveListStatus: ListStatusMode.Done,
  //     isSpinnerVisible: false,
  //   });
  // });

  // it('editList - should  set error null, saveListStatus : ListStatusMode.None and start spinner', () => {
  //   const list: UiContentList = {
  //     id: '123',
  //     description: 'List1',
  //     parentId: '25',
  //     listName: 'name',
  //     hasItems: true,
  //   };
  //   const editListAction = AssembliesActions.editList({
  //     selectedList: list,
  //     newListName: '',
  //   });

  //   const newState = reducer(initialState, editListAction);
  //   expect(newState).toEqual({
  //     ...initialState,
  //     error: null,
  //     saveListStatus: ListStatusMode.None,
  //     isSpinnerVisible: true,
  //   });
  // });

  // it('editListSuccess - should  set the edited list', () => {
  //   const editedList: UiContentList = {
  //     id: '123',
  //     description: 'List1',
  //     parentId: '25',
  //     listName: 'new name',
  //     hasItems: true,
  //   };
  //   const editListSuccessAction = AssembliesActions.editListSuccess({
  //     editedList: editedList,
  //   });
  //   const lists: UiContentList[] = [
  //     {
  //       id: '123',
  //       description: 'List1',
  //       parentId: '25',
  //       listName: 'name',
  //       hasItems: true,
  //     },
  //     {
  //       id: '1234',
  //       description: 'List2',
  //       parentId: '25',
  //       listName: 'name 2',
  //       hasItems: true,
  //     },
  //   ];
  //   const expectedLists: UiContentList[] = [
  //     {
  //       id: '123',
  //       description: 'List1',
  //       parentId: '25',
  //       listName: 'new name',
  //       hasItems: true,
  //     },
  //     {
  //       id: '1234',
  //       description: 'List2',
  //       parentId: '25',
  //       listName: 'name 2',
  //       hasItems: true,
  //     },
  //   ];
  //   initialState.lists = lists;

  //   const newState = reducer(initialState, editListSuccessAction);
  //   expect(newState).toEqual({
  //     ...initialState,
  //     lists: expectedLists,
  //     error: null,
  //     saveListStatus: ListStatusMode.Done,
  //     isSpinnerVisible: false,
  //   });
  // });

  // it('editListFailure - should  set error and and saveListStatus : ListStatusMode.Pending', () => {
  //   const editListFailureAction = AssembliesActions.editListFailure({
  //     error: { error: 'error' },
  //   });
  //   initialState.error = null;

  //   const newState = reducer(initialState, editListFailureAction);
  //   expect(newState).toEqual({
  //     ...initialState,
  //     error: { error: 'error' },
  //     saveListStatus: ListStatusMode.Pending,
  //     isSpinnerVisible: false,
  //   });
  // });

  // it('deleteListSuccess - should unload deleted list and all its children from state and update selectedLists', () => {
  //   const initialLists = [
  //     { id: '123', description: 'ParentList1', parentId: '0' },
  //     { id: '1234', description: 'ParentList2', parentId: '0' },
  //     { id: '12345', description: 'ParentList3', parentId: '0' },
  //     { id: '956', description: 'ChildList1', parentId: '123' },
  //     { id: '9563', description: 'ChildList6', parentId: '123' },
  //     { id: '9875', description: 'ChildList3', parentId: '123' },
  //     { id: '456', description: 'ChildList1', parentId: '12345' },
  //     { id: '2587', description: 'ChildList2', parentId: '123' },
  //     { id: '75321', description: 'ChildList4', parentId: '2587' },
  //   ] as UiContentList[];
  //   const expectedLists = [
  //     { id: '1234', description: 'ParentList2', parentId: '0' },
  //     { id: '12345', description: 'ParentList3', parentId: '0' },
  //     { id: '456', description: 'ChildList1', parentId: '12345' },
  //   ] as UiContentList[];
  //   const expectedSelectedLists = { rootId2: '75321' } as { [key: string]: string };
  //   initialState.lists = initialLists;
  //   initialState.selectedLists = { rootId2: '75321', rootId1: '123' } as { [key: string]: string };
  //   initialState.selectedRootListId = 'rootId1';
  //   const state = Object.freeze({ ...initialState });

  //   const deleteListAction = AssembliesActions.deleteListSuccess({
  //     listId: '123',
  //   });

  //   const newState = reducer(state, deleteListAction);
  //   expect(newState).toEqual({
  //     ...state,
  //     lists: expectedLists,
  //     selectedLists: expectedSelectedLists,
  //     selectedAssembly: null,
  //   });
  // });

  describe('loadAssemblyItems', () => {
    it('should reset assembliesItems, topazItems and make visible the spinner', () => {
      initialState.isSpinnerVisible = false;
      initialState.assemblyItems = [
        {
          id: '1',
          topazId: '1topazId',
          base: CalculationBaseType.Count,
          quantity: 4,
        },
      ];
      initialState.topazItems = [{ id: 'topazItemId' } as TopazItem];
      const loadAssemblyItemsAction = AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' });

      const newState = reducer(initialState, loadAssemblyItemsAction);
      expect(newState).toEqual({ ...initialState, assemblyItems: [], topazItems: [], isSpinnerVisible: true });
    });
  });

  describe('loadAssemblyItemsSuccess', () => {
    it('should set the initialization of creator on true', () => {
      initialState.isCreatorInitialized = false;

      const newState = reducer(initialState, AssembliesActions.loadAssemblyItemsSuccess);
      expect(newState).toEqual({ ...initialState, isCreatorInitialized: true });
    });
  });

  describe('loadAssemblyItemsFailure', () => {
    it('should hide the spinner ', () => {
      initialState.isSpinnerVisible = true;

      const newState = reducer(initialState, AssembliesActions.loadAssemblyItemsFailure);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });
  });

  // it('selectList - should add the selected list to selectedLists with a new key', () => {
  //   const selectedList = { id: '123456', description: 'List1' } as UiContentList;
  //   const expectedSelectedLists = { '0': '123456', '2587': '75321' } as { [key: string]: string };
  //   initialState.selectedLists = { '2587': '75321' } as { [key: string]: string };
  //   const state = Object.freeze({ ...initialState });
  //   const selectListItemsAction = AssembliesActions.selectList({
  //     selectedList: selectedList,
  //     rootListId: '0',
  //   });

  //   const newState = reducer(state, selectListItemsAction);
  //   expect(newState).toEqual({ ...state, selectedLists: expectedSelectedLists });
  // });

  // it('selectList - should add the selected list to selectedLists when the key already exists', () => {
  //   const selectedList = { id: '11', description: 'List1' } as UiContentList;
  //   const expectedSelectedLists = { '0': '11', '2587': '75321' } as { [key: string]: string };
  //   initialState.selectedLists = { '0': '123456', '2587': '75321' } as { [key: string]: string };
  //   const state = Object.freeze({ ...initialState });
  //   const selectListItemsAction = AssembliesActions.selectList({
  //     selectedList: selectedList,
  //     rootListId: '0',
  //   });

  //   const newState = reducer(state, selectListItemsAction);
  //   expect(newState).toEqual({ ...state, selectedLists: expectedSelectedLists });
  // });

  // it('selectAssembly - should set selectAssembly', () => {
  //   const expectedItem = { id: '1', description: 'description' } as Assembly;
  //   const selectAssemblyAction = AssembliesActions.selectAssembly({ assembly: expectedItem });

  //   const newState = reducer(initialState, selectAssemblyAction);
  //   expect(newState).toEqual({ ...initialState, selectedAssembly: expectedItem });
  // });

  it('createListFailure - should  set error', () => {
    const createListFailureAction = AssembliesActions.createListFailure({
      error: { error: 'error' },
    });
    initialState.error = null;

    const newState = reducer(initialState, createListFailureAction);
    expect(newState).toEqual({
      ...initialState,
      error: { error: 'error' },
      saveListStatus: ListStatusMode.Pending,
      isSpinnerVisible: false,
    });
  });

  // it('createList - should  set error null and saveListStatus : ListStatusMode.None', () => {
  //   const createListAction = AssembliesActions.createList({
  //     newListName: '',
  //     parentListId: '',
  //   });
  //   initialState.error = null;

  //   const newState = reducer(initialState, createListAction);
  //   expect(newState).toEqual({
  //     ...initialState,
  //     error: null,
  //     saveListStatus: ListStatusMode.None,
  //     isSpinnerVisible: true,
  //   });
  // });

  it('resetError - should  set error on null and saveListStatus to None', () => {
    const resetErrorAction = AssembliesActions.resetError();
    initialState.error = { error: 'error' };

    const newState = reducer(initialState, resetErrorAction);
    expect(newState).toEqual({ ...initialState, error: null, saveListStatus: ListStatusMode.None });
  });

  // describe('createAssembly', () => {
  //   it('should set selectedAssembly null, clear assemblyItems and topaz items lists', () => {
  //     const createAssemblyAction = AssembliesActions.createAssembly();
  //     initialState.selectedAssembly = {
  //       id: '1',
  //       createdDate: new Date(),
  //       modifiedDate: new Date(),
  //       description: 'description',
  //       assetName: 'name',
  //     };
  //     initialState.assemblyItems = [
  //       {
  //         id: '1',
  //         topazId: '1topazId',
  //         base: CalculationBaseType.Count,
  //         quantity: 4,
  //       },
  //     ];
  //     initialState.topazItems = [{ id: 'topazItemId' } as TopazItem];

  //     const newState = reducer(initialState, createAssemblyAction);
  //     expect(newState).toEqual({ ...initialState, selectedAssembly: null, assemblyItems: [], topazItems: [] });
  //   });
  // });

  describe('createAssemblySuccess', () => {
    it('should put creator initialization on true', () => {
      initialState.isCreatorInitialized = false;

      const newState = reducer(initialState, AssembliesActions.createAssemblySuccess);
      expect(newState).toEqual({ ...initialState, isCreatorInitialized: true });
    });
  });

  describe('deleteAssemblyItemSuccess', () => {
    it('should remove deleted assembly from state', () => {
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const action = AssembliesActions.deleteAssemblyItemSuccess({ id: '2' });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: [
          {
            id: '1',
            base: CalculationBaseType.Count,
            quantity: 4,
            topazId: '1topazId',
          },
        ],
      });
    });

    it('should keep the assembly item list if deleted assembly was not found', () => {
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const action = AssembliesActions.deleteAssemblyItemSuccess({ id: '3' });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems,
      });
    });
  });

  describe('searchForTopazItemsFailure', () => {
    it('should hide the spinner', () => {
      initialState.isSpinnerVisible = true;

      const action = AssembliesActions.searchForTopazItemsFailure;
      const newState = reducer(initialState, action);

      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });

  });

  describe('addTopazItem', () => {
    it('should hide the spinner', () => {
      initialState.isSpinnerVisible = true;

      const action = AssembliesActions.addTopazItem({ topazItems: [] });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });

    it('should add a new TopazItem to state', () => {
      const newTopazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        labor: 2,
        price: 1,
        priceUnit: 1,
        laborUnit: 10,
        size: '2',
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      initialState.topazItems = [
        {
          id: '2',
          itemDescription: 'description2',
          labor: 2,
          price: 1,
          priceUnit: 1,
          laborUnit: 10,
          size: '2',
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
      ];
      const action = AssembliesActions.addTopazItem({ topazItems: [newTopazItem] });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        topazItems: [
          {
            id: '1',
            itemDescription: 'description',
            labor: 2,
            price: 1,
            priceUnit: 1,
            laborUnit: 10,
            size: '2',
            measureType: MeasureType.Count,
            hasMateria3DImage: false,
          },
          {
            id: '2',
            itemDescription: 'description2',
            labor: 2,
            price: 1,
            priceUnit: 1,
            laborUnit: 10,
            size: '2',
            measureType: MeasureType.Count,
            hasMateria3DImage: true,
          },
        ],
      });
    });

    it('should not add a TopazItem to state if it is not new', () => {
      const newTopazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        labor: 2,
        price: 1,
        priceUnit: 1,
        laborUnit: 10,
        size: '2',
        measureType: MeasureType.Count,
        hasMateria3DImage: true,
      };
      initialState.topazItems = [
        {
          id: '1',
          itemDescription: 'description',
          labor: 2,
          price: 1,
          priceUnit: 1,
          laborUnit: 10,
          size: '2',
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
      ];
      const action = AssembliesActions.addTopazItem({ topazItems: [newTopazItem] });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        topazItems: [
          {
            id: '1',
            itemDescription: 'description',
            labor: 2,
            price: 1,
            priceUnit: 1,
            laborUnit: 10,
            size: '2',
            measureType: MeasureType.Count,
            hasMateria3DImage: true,
          },
        ],
      });
    });
  });

  describe('addAssemblyItem', () => {
    it('should a new AssemblyItem to state', () => {
      const newAssemblyItem: AssemblyItem = {
        id: '1',
        base: CalculationBaseType.Count,
        quantity: 1,
        topazId: '2',
      };
      const action = AssembliesActions.addAssemblyItem({ assemblyItem: newAssemblyItem });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: [
          {
            id: '1',
            base: CalculationBaseType.Count,
            quantity: 1,
            topazId: '2',
          },
        ],
      });
    });
  });

  // describe('saveAssemblySuccess', () => {
  //   it('should set selectAssembly and update assemblies list on update action', () => {
  //     const expectedItem = { id: '1', description: 'description' } as Assembly;
  //     const assemblies = [
  //       { id: '1', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '2', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     initialState.assemblies = assemblies;
  //     const state = Object.freeze({ ...initialState });
  //     const expectedAssemblies = [
  //       { id: '1', description: 'description' },
  //       { id: '2', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

  //     const newState = reducer(state, selectAssemblyAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       selectedAssembly: expectedItem,
  //       isSpinnerVisible: false,
  //       assemblies: expectedAssemblies,
  //     });
  //   });

  //   it('should set selectAssembly and add new assembly in assemblies list on create action', () => {
  //     const expectedItem = { id: '1', description: 'description' } as Assembly;
  //     const assemblies = [
  //       { id: '254815', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '741292', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     initialState.assemblies = assemblies;
  //     const state = Object.freeze({ ...initialState });

  //     const expectedAssemblies = [
  //       expectedItem,
  //       { id: '254815', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '741292', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

  //     const newState = reducer(state, selectAssemblyAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       selectedAssembly: expectedItem,
  //       isSpinnerVisible: false,
  //       assemblies: expectedAssemblies,
  //     });
  //   });

  //   it('should set isSavingAssembly on false (saving assembly finalized) ', () => {
  //     const expectedItem = { id: '1', description: 'description' } as Assembly;
  //     const assemblies = [
  //       { id: '254815', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '741292', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     initialState.assemblies = assemblies;
  //     initialState.isSavingAssembly = true;
  //     const state = Object.freeze({ ...initialState });

  //     const expectedAssemblies = [
  //       expectedItem,
  //       { id: '254815', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '741292', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

  //     const newState = reducer(state, selectAssemblyAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       selectedAssembly: expectedItem,
  //       isSpinnerVisible: false,
  //       isSavingAssembly: false,
  //       assemblies: expectedAssemblies,
  //     });
  //   });
  // });

  describe('saveAssembly', () => {
    it('should set isSpinnerVisible on true', () => {
      const expectedItem = true;
      const selectAssemblyAction = AssembliesActions.saveAssembly({ name: 'name' });

      const newState = reducer(initialState, selectAssemblyAction);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: expectedItem });
    });
  });

  describe('saveAssemblyFailure', () => {
    it('should stop spinner', () => {
      const saveAssemblyAction = AssembliesActions.saveAssemblyFailure({ error: { error: 'error' } });

      const newState = reducer(initialState, saveAssemblyAction);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });
  });

  describe('updateAssemblyItem', () => {
    it('should update the quantity', () => {
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 20,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const action = AssembliesActions.updateAssemblyItem({ id: '1', quantity: 20 });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: expectedAssemblyItems,
      });
    });
  });

  describe('updateAssemblyItems', () => {
    it('should update the assemblies items', () => {
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 50,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
      });
    });

    it('should set isEditingAssemblyItems to false (edit finalized) when save assembly button was clicked and the assembly items have been updated via the creator', () => {
      initialState.isEditingAssemblyItem = true;
      initialState.isSavingAssembly = true;
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 50,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
        isEditingAssemblyItem: false,
      });
    });

    it('should keep isEditingAssemblyItems to true (edit not yet finalized) when an item/multiple items have been edited, save assembly button was not clicked and the assembly items have been updated via the creator', () => {
      initialState.isEditingAssemblyItem = true;
      initialState.isSavingAssembly = false;
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 50,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
        isEditingAssemblyItem: true,
      });
    });
  });

  describe('moveAssembly', () => {
    it('should set isSpinnerVisible to true', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssembly({
        assemblyId: '1',
        destinationListId: '2',
      });
      const newState = reducer(state, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('moveAssemblySuccess', () => {
    it('should set isSpinnerVisible to false', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.isSpinnerVisible).toBe(false);
    });

    it('should set selectedAssembly to null,', () => {
      initialState.selectedAssembly = { id: '1' } as Assembly;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.selectedAssembly).toBeNull();
    });

    // it('should update assemblies list', () => {
    //   initialState.selectedAssembly = { id: '1' } as Assembly;
    //   const assemblies = [
    //     { id: '11', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
    //     { id: '2345', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
    //   ] as Assembly[];

    //   initialState.assemblies = assemblies;
    //   const state = Object.freeze({ ...initialState });
    //   const expectedAssemblies = [{ id: '2345', description: 'List2/Pipe', assetName: 'Pipe Assembly' }] as Assembly[];

    //   const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
    //   const newState = reducer(state, action);

    //   expect(newState.selectedAssembly).toBeNull();
    //   expect(newState.assemblies).toEqual(expectedAssemblies);
    // });
  });

  describe('moveAssemblyFailure', () => {
    it('should set isSpinnerVisible to false and selectedAssembly to null', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblyFailure();
      const newState = reducer(state, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  // describe('createListStructureSuccess', () => {
  //   it('should add the created lists in state and set is root lists loaded on true', () => {
  //     const state = Object.freeze({ ...initialState });
  //     const expectedLists = [
  //       { id: '123', description: 'List1' },
  //       { id: '1234', description: 'List2' },
  //     ] as UiContentList[];
  //     const loadListsAction = AssembliesActions.createListStructureSuccess({
  //       lists: expectedLists,
  //     });

  //     const newState = reducer(state, loadListsAction);
  //     expect(newState).toEqual({ ...initialState, lists: expectedLists, isRootListsLoaded: true });
  //   });
  // });

  describe('getRootListsSuccess', () => {
    it('should add the root lists in state and set is root lists loaded on true', () => {
      const state = Object.freeze({ ...initialState });
      const expectedLists = [
        { id: '123', description: 'List1' },
        { id: '1234', description: 'List2' },
      ] as UiContentList[];
      const loadListsAction = AssembliesActions.getRootListsSuccess({
        lists: expectedLists,
      });

      const newState = reducer(state, loadListsAction);
      expect(newState).toEqual({ ...initialState, lists: expectedLists, isRootListsLoaded: true });
    });

    it('should set is root lists loaded on false if no root lists are loaded', () => {
      initialState.isRootListsLoaded = true;
      const state = Object.freeze({ ...initialState });
      const expectedLists = [] as UiContentList[];
      const loadListsAction = AssembliesActions.getRootListsSuccess({
        lists: expectedLists,
      });

      const newState = reducer(state, loadListsAction);
      expect(newState).toEqual({ ...initialState, lists: expectedLists, isRootListsLoaded: false });
    });
  });

  // describe('moveListSuccess', () => {
  //   it('should update list list after a list is moved', () => {
  //     const lists: UiContentList[] = [
  //       {
  //         id: '1',
  //         description: 'description/parent/name',
  //         parentId: 'pId',
  //         listName: 'name',
  //         hasItems: true,
  //       },
  //       {
  //         id: '3',
  //         description: 'description/parent/name2/name2-1',
  //         parentId: '2',
  //         listName: 'name2-1',
  //         hasItems: true,
  //       },
  //       {
  //         id: '2',
  //         description: 'description/parent/name2',
  //         parentId: 'pId',
  //         listName: 'name2',
  //         hasItems: true,
  //       },
  //       {
  //         id: 'pId2',
  //         description: 'description/parent2',
  //         parentId: 'id',
  //         listName: 'parent2',
  //         hasItems: true,
  //       },
  //     ];
  //     const expectedLists: UiContentList[] = [
  //       {
  //         id: '1',
  //         description: 'description/parent/name',
  //         parentId: 'pId',
  //         listName: 'name',
  //         hasItems: true,
  //       },
  //       {
  //         id: '3',
  //         description: 'description/parent2/name2/name2-1',
  //         parentId: '2',
  //         listName: 'name2-1',
  //         hasItems: true,
  //       },
  //       {
  //         id: '2',
  //         description: 'description/parent2/name2',
  //         parentId: 'pId2',
  //         listName: 'name2',
  //         hasItems: true,
  //       },
  //       {
  //         id: 'pId2',
  //         description: 'description/parent2',
  //         parentId: 'id',
  //         listName: 'parent2',
  //         hasItems: true,
  //       },
  //     ];
  //     const movedList: UiContentList = {
  //       id: '2',
  //       description: 'description/parent2/name2',
  //       parentId: 'pId2',
  //       listName: 'name2',
  //       hasItems: true,
  //     };
  //     const moveListSuccessAction = AssembliesActions.moveListSuccess({
  //       movedList: movedList,
  //     });
  //     initialState.lists = lists;

  //     const newState = reducer(initialState, moveListSuccessAction);
  //     expect(newState.lists).toEqual(expectedLists);
  //   });

  //   it('should update the descriptions of both the moved list and its hierarchy of children', () => {
  //     const lists: UiContentList[] = [
  //       {
  //         id: '1',
  //         description: 'description/parent/list',
  //         parentId: 'pId',
  //         listName: 'list',
  //         hasItems: true,
  //       },
  //       {
  //         id: '11',
  //         description: 'description/parent/list/f2',
  //         parentId: '1',
  //         listName: 'f2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '111',
  //         description: 'description/parent/list/f2/level1',
  //         parentId: '11',
  //         listName: 'level1',
  //         hasItems: true,
  //       },
  //       {
  //         id: '1111',
  //         description: 'description/parent/list/f2/level1/l1',
  //         parentId: '111',
  //         listName: 'l1',
  //         hasItems: true,
  //       },
  //       {
  //         id: '1112',
  //         description: 'description/parent/list/f2/level1/l2',
  //         parentId: '111',
  //         listName: 'l2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '11121',
  //         description: 'description/parent/list/f2/level1/l2/l',
  //         parentId: '1112',
  //         listName: 'l',
  //         hasItems: true,
  //       },
  //       {
  //         id: '112',
  //         description: 'description/parent/list/f2/level2',
  //         parentId: '11',
  //         listName: 'level2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '2',
  //         description: 'description/parent/list2',
  //         parentId: 'pId',
  //         listName: 'list2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '3',
  //         description: 'description/parent/list2/destination',
  //         parentId: '2',
  //         listName: 'destination',
  //         hasItems: true,
  //       },
  //     ];
  //     const expectedLists: UiContentList[] = [
  //       {
  //         id: '1',
  //         description: 'description/parent/list',
  //         parentId: 'pId',
  //         listName: 'list',
  //         hasItems: true,
  //       },
  //       {
  //         id: '11',
  //         description: 'description/parent/list2/destination/f2',
  //         parentId: '3',
  //         listName: 'f2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '111',
  //         description: 'description/parent/list2/destination/f2/level1',
  //         parentId: '11',
  //         listName: 'level1',
  //         hasItems: true,
  //       },
  //       {
  //         id: '1111',
  //         description: 'description/parent/list2/destination/f2/level1/l1',
  //         parentId: '111',
  //         listName: 'l1',
  //         hasItems: true,
  //       },
  //       {
  //         id: '1112',
  //         description: 'description/parent/list2/destination/f2/level1/l2',
  //         parentId: '111',
  //         listName: 'l2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '11121',
  //         description: 'description/parent/list2/destination/f2/level1/l2/l',
  //         parentId: '1112',
  //         listName: 'l',
  //         hasItems: true,
  //       },
  //       {
  //         id: '112',
  //         description: 'description/parent/list2/destination/f2/level2',
  //         parentId: '11',
  //         listName: 'level2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '2',
  //         description: 'description/parent/list2',
  //         parentId: 'pId',
  //         listName: 'list2',
  //         hasItems: true,
  //       },
  //       {
  //         id: '3',
  //         description: 'description/parent/list2/destination',
  //         parentId: '2',
  //         listName: 'destination',
  //         hasItems: true,
  //       },
  //     ];
  //     const movedList: UiContentList = {
  //       id: '11',
  //       description: 'description/parent/list2/destination/f2',
  //       parentId: '3',
  //       listName: 'f2',
  //       hasItems: true,
  //     };
  //     const moveListSuccessAction = AssembliesActions.moveListSuccess({
  //       movedList: movedList,
  //     });
  //     initialState.lists = lists;

  //     const newState = reducer(initialState, moveListSuccessAction);
  //     expect(newState.lists).toEqual(expectedLists);
  //   });

  //   it('should stop spinner when a list is moved successfully, set selectedList to moved one and add the parentId to expandedListsKeys', () => {
  //     initialState.isSpinnerVisible = true;
  //     initialState.selectedRootListId = 'rootId2';
  //     initialState.selectedLists = { rootId2: '75321', rootId1: '123' } as { [key: string]: string };
  //     const expectedSelectedLists = { rootId2: '2', rootId1: '123' } as { [key: string]: string };
  //     const state = Object.freeze({ ...initialState });
  //     const movedList: UiContentList = {
  //       id: '2',
  //       description: 'description/parent2/name2',
  //       parentId: 'pId2',
  //       listName: 'name2',
  //       hasItems: true,
  //     };
  //     const moveListSuccessAction = AssembliesActions.moveListSuccess({
  //       movedList: movedList,
  //     });

  //     const newState = reducer(state, moveListSuccessAction);
  //     expect(newState.isSpinnerVisible).toBe(false);
  //     expect(newState.selectedLists).toEqual(expectedSelectedLists);
  //   });
  // });

  // describe('moveList', () => {
  //   it('should start spinner when a list is moved', () => {
  //     initialState.isSpinnerVisible = false;
  //     const listId = 'id';
  //     const listName = 'name';
  //     const destinationListId = 'destinationListId';
  //     const moveListAction = AssembliesActions.moveList({
  //       listId,
  //       listName,
  //       destinationListId,
  //     });

  //     const newState = reducer(initialState, moveListAction);
  //     expect(newState.isSpinnerVisible).toBe(true);
  //   });
  // });

  describe('moveListFailure', () => {
    it('should stop spinner when a list is not successfully moved', () => {
      initialState.isSpinnerVisible = true;
      const moveListFailureAction = AssembliesActions.moveListFailure();

      const newState = reducer(initialState, moveListFailureAction);

      expect(newState.isSpinnerVisible).toBe(false);
    });
  });

  describe('clearInMemoryDatabase', () => {
    it('should put creator initialization on false', () => {
      initialState.isCreatorInitialized = true;

      const newState = reducer(initialState, AssembliesActions.clearInMemoryDatabase);
      expect(newState).toEqual({ ...initialState, isCreatorInitialized: false });
    });
  });

  describe('loadAssemblies', () => {
    it('should set assembliesLoaded to false', () => {
      initialState.assembliesLoaded = true;
      const state = Object.freeze({ ...initialState });
      const loadassembliesAction = AssembliesActions.loadAssemblies({ listId: '123' });

      const newState = reducer(state, loadassembliesAction);
      expect(newState).toEqual({ ...state, assembliesLoaded: false, isSpinnerVisible: true });
    });
  });

  // describe('loadAssembliesSuccess', () => {
  //   it('should set assemblies received from action', () => {
  //     const state = Object.freeze({ ...initialState });
  //     const expectedAssemblies = [
  //       { id: '254815', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '741292', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];
  //     const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
  //       assemblies: expectedAssemblies,
  //     });

  //     const newState = reducer(state, loadAssembliesAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       assemblies: expectedAssemblies,
  //       assembliesLoaded: true,
  //       isSpinnerVisible: false,
  //     });
  //   });

  //   it('should set assembliesLoaded to true', () => {
  //     const state = Object.freeze({ ...initialState });
  //     const expectedAssemblies = [];
  //     const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
  //       assemblies: expectedAssemblies,
  //     });

  //     const newState = reducer(state, loadAssembliesAction);
  //     expect(newState).toEqual({ ...state, assemblies: expectedAssemblies, assembliesLoaded: true });
  //   });

  //   it('should overwrite assemblies from state with assemblies received from action', () => {
  //     const expectedAssemblies = [
  //       { id: '254815', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '741292', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];
  //     initialState.assemblies = [
  //       {
  //         id: '514723',
  //         description: 'List3/Duct',
  //         assetName: 'Duct Assembly',
  //       },
  //     ] as Assembly[];
  //     const state = Object.freeze({ ...initialState });
  //     const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
  //       assemblies: expectedAssemblies,
  //     });

  //     const newState = reducer(state, loadAssembliesAction);
  //     expect(newState).toEqual({ ...state, assemblies: expectedAssemblies, assembliesLoaded: true });
  //   });
  // });

  describe('loadAssembliesFailure', () => {
    it('should set the error message', () => {
      const loadAssembliesFailureAction = AssembliesActions.loadAssembliesFailure({
        error: { error: 'error' },
      });
      initialState.error = null;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, loadAssembliesFailureAction);
      expect(newState).toEqual({
        ...state,
        error: { error: 'error' },
      });
    });

  //   it('should set the assemblies to empty array', () => {
  //     const loadAssembliesFailureAction = AssembliesActions.loadAssembliesFailure({
  //       error: { error: 'error' },
  //     });
  //     initialState.error = null;
  //     initialState.assemblies = [
  //       {
  //         id: '422875',
  //         description: 'List',
  //         assetName: 'New Assembly',
  //       },
  //       {
  //         id: '367155',
  //         description: 'List/Screw',
  //         assetName: 'Screw Assembly',
  //       },
  //     ] as Assembly[];
  //     const state = Object.freeze({ ...initialState });

  //     const newState = reducer(state, loadAssembliesFailureAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       assemblies: [],
  //       error: { error: 'error' },
  //     });
  //   });
  });

  // describe('addExpandedListKey', () => {
  //   it('should add expanded list key', () => {
  //     initialState.expandedListsKeys = ['1', '2'];
  //     const expectedExpandedListsKeys = ['3', '1', '2'];
  //     const state = Object.freeze({ ...initialState });

  //     const newState = reducer(state, AssembliesActions.addExpandedListKey({ listKey: '3' }));
  //     expect(newState).toEqual({ ...state, expandedListsKeys: expectedExpandedListsKeys, isSpinnerVisible: true });
  //   });
  // });

  describe('removeExpandedListKey', () => {
    it('should remove expanded list key and also remove child when the parent is the key', () => {
      initialState.expandedListsKeys = ['1', '2'];
      const expectedExpandedListsKeys = [];
      const initialLists = [
        { id: '1', description: 'List1', parentId: '0' },
        { id: '2', description: 'List2', parentId: '1' },
        { id: '3', description: 'List3', parentId: '1' },
        { id: '4', description: 'List4', parentId: '2' },
      ] as UiContentList[];
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, AssembliesActions.removeExpandedListKey({ listKey: '1' }));
      expect(newState).toEqual({ ...state, expandedListsKeys: expectedExpandedListsKeys });
    });
  });

  describe('deleteAssembly', () => {
    it('should put isSpinnerVisible on true ', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });

      const deleteAssemblyAction = AssembliesActions.deleteAssembly({ assemblyId: '123' });

      const newState = reducer(state, deleteAssemblyAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('deleteAssemblyFailure', () => {
    it('should put isSpinnerVisible on false ', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });

      const deleteAssemblyFailureAction = AssembliesActions.deleteAssemblyFailure();

      const newState = reducer(state, deleteAssemblyFailureAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  // describe('deleteAssemblySuccess', () => {
  //   it('should put isSpinnerVisible on false and remove the assembly ', () => {
  //     initialState.isSpinnerVisible = true;
  //     const assemblies = [
  //       { id: '123', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //       { id: '2345', description: 'List2/Pipe', assetName: 'Pipe Assembly' },
  //     ] as Assembly[];

  //     initialState.assemblies = assemblies;
  //     const expectedAssemblies = [{ id: '2345', description: 'List2/Pipe', assetName: 'Pipe Assembly' }] as Assembly[];
  //     const state = Object.freeze({ ...initialState });

  //     const deleteAssemblySuccessAction = AssembliesActions.deleteAssemblySuccess({ assemblyId: '123' });

  //     const newState = reducer(state, deleteAssemblySuccessAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       selectedAssembly: null,
  //       assemblies: expectedAssemblies,
  //       isSpinnerVisible: false,
  //     });
  //   });
  // });

  describe('duplicateAssembly', () => {
    it('should put isSpinnerVisible on true ', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });

      const duplicateAssemblyAction = AssembliesActions.duplicateAssembly({ assemblyId: '123' });

      const newState = reducer(state, duplicateAssemblyAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('duplicateAssemblyFailure', () => {
    it('should put isSpinnerVisible on false ', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });

      const duplicateAssemblyFailureAction = AssembliesActions.duplicateAssemblyFailure();

      const newState = reducer(state, duplicateAssemblyFailureAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  // describe('duplicateAssemblySuccess', () => {
  //   it('should put isSpinnerVisible on false and duplicate the assembly ', () => {
  //     initialState.isSpinnerVisible = true;
  //     const assemblies = [{ id: '1', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' }] as Assembly[];

  //     initialState.assemblies = assemblies;
  //     const duplicateAssembly = { id: '2', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' } as Assembly;
  //     const expectedAssemblies = [
  //       duplicateAssembly,
  //       { id: '1', description: 'List1/Dimmer', assetName: 'Dimmer Assembly' },
  //     ] as Assembly[];

  //     const state = Object.freeze({ ...initialState });

  //     const duplicateAssemblySuccessAction = AssembliesActions.duplicateAssemblySuccess({
  //       assembly: duplicateAssembly,
  //     });

  //     const newState = reducer(state, duplicateAssemblySuccessAction);
  //     expect(newState).toEqual({
  //       ...state,
  //       selectedAssembly: duplicateAssembly,
  //       assemblies: expectedAssemblies,
  //       isSpinnerVisible: false,
  //     });
  //   });
  // });

  describe('splitter Configurations', () => {
    it('should have defaults ', () => {
      expect(defaultInitialState.splitterConfigurations.length).toEqual(2);

      expect(defaultInitialState.splitterConfigurations[0].name).toEqual('Assemblies');
      expect(defaultInitialState.splitterConfigurations[0].columns.length).toEqual(2);
      expect(defaultInitialState.splitterConfigurations[0].columns[0].size).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[0].columns[0].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[0].columns[1].size).toEqual(75);
      expect(defaultInitialState.splitterConfigurations[0].columns[1].minSize).toEqual(25);

      expect(defaultInitialState.splitterConfigurations[1].name).toEqual('AssemblyBuilder');
      expect(defaultInitialState.splitterConfigurations[1].columns.length).toEqual(2);
      expect(defaultInitialState.splitterConfigurations[1].columns[0].size).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[0].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].size).toEqual(75);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows.length).toEqual(2);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[0].size).toEqual(50);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[0].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[1].size).toEqual(50);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[1].minSize).toEqual(25);
    });

    describe('saveSplitterConfiguration', () => {
      it('should replace changed configuration', () => {
        const state = Object.freeze({ ...defaultInitialState });

        const splitterConfig: SplitterConfig = {
          name: 'AssemblyBuilder',
          columns: [
            { size: 35, minSize: 20, rows: [] },
            {
              size: 65,
              minSize: 15,
              rows: [
                { size: 45, minSize: 33 },
                { size: 55, minSize: 22 },
              ],
            },
          ],
        };

        const saveSplitterConfigurationAction = AssembliesActions.saveSplitterConfiguration({
          config: splitterConfig,
        });

        const expanded = [defaultInitialState.splitterConfigurations[0], splitterConfig];

        const newState = reducer(state, saveSplitterConfigurationAction);

        expect(newState).toEqual({
          ...state,
          splitterConfigurations: expanded,
        });
      });
    });

    describe('setIsEditingAssemblyItem', () => {
      [true, false].forEach((value) => {
        it('should set isEditingAssemblyItem', () => {
          initialState.isEditingAssemblyItem = !value;
          const state = Object.freeze({ ...initialState });
          const action = AssembliesActions.setIsEditingAssemblyItem({ isEditingAssemblyItem: value });
          const newState = reducer(state, action);

          expect(newState).toEqual({
            ...state,
            isEditingAssemblyItem: value,
          });
        });
      });
    });

    describe('setIsSavingAssembly', () => {
      [true, false].forEach((value) => {
        it('should set isSavingAssembly', () => {
          initialState.isSavingAssembly = !value;
          const state = Object.freeze({ ...initialState });
          const action = AssembliesActions.setIsSavingAssembly({ isSavingAssembly: value });
          const newState = reducer(state, action);

          expect(newState).toEqual({
            ...state,
            isSavingAssembly: value,
          });
        });
      });
    });
  });
});
