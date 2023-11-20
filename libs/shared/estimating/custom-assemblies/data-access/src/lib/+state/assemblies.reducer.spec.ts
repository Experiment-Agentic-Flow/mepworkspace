import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  CalculationBaseType,
  FolderStatusMode,
  MeasureType,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesState, reducer, initialState as defaultInitialState } from './assemblies.reducer';

describe('Assemblies Reducer', () => {
  let initialState: AssembliesState;

  beforeEach(() => {
    initialState = {
      folders: [],
      assemblyItems: [],
      selectedRootFolderId: undefined,
      selectedAssembly: {} as Assembly,
      error: {},
      saveFolderStatus: FolderStatusMode.None,
      topazItems: [],
      isSpinnerVisible: false,
      isCreatorInitialized: false,
      isRootFoldersLoaded: false,
      expandedFoldersKeys: [],
      assemblies: [],
      assembliesLoaded: false,
      splitterConfigurations: [],
      selectedFolders: {} as { [key: string]: string },
      isEditingAssemblyItem: false,
      isSavingAssembly: false,
    };
  });

  describe('loadFoldersSuccess', () => {
    it('should not update state for folders, update only the spinner if no folders are received from action', () => {
      const state = Object.freeze({ ...initialState });
      const loadFoldersAction = AssembliesActions.loadFoldersSuccess({
        folders: [],
      });

      const newState = reducer(state, loadFoldersAction);

      expect(newState).toEqual({ ...state, isSpinnerVisible: false });
      expect(newState.folders).toEqual(state.folders);
    });

    it('should set folders received from action', () => {
      const state = Object.freeze({ ...initialState });
      const expectedFolders = [
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder2' },
      ] as AssemblyFolder[];
      const loadFoldersAction = AssembliesActions.loadFoldersSuccess({
        folders: expectedFolders,
      });

      const newState = reducer(state, loadFoldersAction);
      expect(newState).toEqual({ ...state, folders: expectedFolders });
    });

    it('should remove duplicate folders', () => {
      const initialFolders = [{ id: '123', path: 'Folder1' }] as AssemblyFolder[];
      const expectedFolders = [
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder2' },
      ] as AssemblyFolder[];
      initialState.folders = initialFolders;
      const state = Object.freeze({ ...initialState });

      const loadFoldersAction = AssembliesActions.loadFoldersSuccess({
        folders: expectedFolders,
      });

      const newState = reducer(state, loadFoldersAction);
      expect(newState).toEqual({ ...state, folders: expectedFolders, isSpinnerVisible: false });
    });
  });

  it('loadFolders - should put isSpinnerVisible on true ', () => {
    initialState.isSpinnerVisible = false;
    const state = Object.freeze({ ...initialState });

    const loadFoldersAction = AssembliesActions.loadFolders({ parentFolderId: '123' });

    const newState = reducer(state, loadFoldersAction);
    expect(newState).toEqual({
      ...state,
      isSpinnerVisible: true,
    });
  });

  it('loadFoldersFailure - should put isSpinnerVisible on false ', () => {
    initialState.isSpinnerVisible = true;
    const state = Object.freeze({ ...initialState });

    const loadFoldersActionFailureAction = AssembliesActions.loadFoldersFailure({ error: 'error}' });

    const newState = reducer(state, loadFoldersActionFailureAction);
    expect(newState).toEqual({
      ...state,
      isSpinnerVisible: false,
    });
  });

  it('createFolderSuccess - should add folder', () => {
    const initialFolders = [{ id: '123', path: 'Folder1' }] as AssemblyFolder[];
    const expectedFolders = [
      { id: '1234', path: 'Folder2' },
      { id: '123', path: 'Folder1' },
    ] as AssemblyFolder[];
    const createFolderAction = AssembliesActions.createFolderSuccess({
      newFolder: { id: '1234', path: 'Folder2' } as AssemblyFolder,
    });
    initialState.folders = initialFolders;

    const newState = reducer(initialState, createFolderAction);
    expect(newState).toEqual({
      ...initialState,
      folders: expectedFolders,
      error: null,
      saveFolderStatus: FolderStatusMode.Done,
      isSpinnerVisible: false,
    });
  });

  it('editFolder - should  set error null, saveFolderStatus : FolderStatusMode.None and start spinner', () => {
    const folder: AssemblyFolder = {
      id: '123',
      path: 'Folder1',
      parentId: '25',
      folderName: 'name',
      hasItems: true,
    };
    const editFolderAction = AssembliesActions.editFolder({
      selectedFolder: folder,
      newFolderName: '',
    });

    const newState = reducer(initialState, editFolderAction);
    expect(newState).toEqual({
      ...initialState,
      error: null,
      saveFolderStatus: FolderStatusMode.None,
      isSpinnerVisible: true,
    });
  });

  it('editFolderSuccess - should  set the edited folder', () => {
    const editedFolder: AssemblyFolder = {
      id: '123',
      path: 'Folder1',
      parentId: '25',
      folderName: 'new name',
      hasItems: true,
    };
    const editFolderSuccessAction = AssembliesActions.editFolderSuccess({
      editedFolder: editedFolder,
    });
    const folders: AssemblyFolder[] = [
      {
        id: '123',
        path: 'Folder1',
        parentId: '25',
        folderName: 'name',
        hasItems: true,
      },
      {
        id: '1234',
        path: 'Folder2',
        parentId: '25',
        folderName: 'name 2',
        hasItems: true,
      },
    ];
    const expectedFolders: AssemblyFolder[] = [
      {
        id: '123',
        path: 'Folder1',
        parentId: '25',
        folderName: 'new name',
        hasItems: true,
      },
      {
        id: '1234',
        path: 'Folder2',
        parentId: '25',
        folderName: 'name 2',
        hasItems: true,
      },
    ];
    initialState.folders = folders;

    const newState = reducer(initialState, editFolderSuccessAction);
    expect(newState).toEqual({
      ...initialState,
      folders: expectedFolders,
      error: null,
      saveFolderStatus: FolderStatusMode.Done,
      isSpinnerVisible: false,
    });
  });

  it('editFolderFailure - should  set error and and saveFolderStatus : FolderStatusMode.Pending', () => {
    const editFolderFailureAction = AssembliesActions.editFolderFailure({
      error: { error: 'error' },
    });
    initialState.error = null;

    const newState = reducer(initialState, editFolderFailureAction);
    expect(newState).toEqual({
      ...initialState,
      error: { error: 'error' },
      saveFolderStatus: FolderStatusMode.Pending,
      isSpinnerVisible: false,
    });
  });

  it('deleteFolderSuccess - should unload deleted folder and all its children from state and update selectedFolders', () => {
    const initialFolders = [
      { id: '123', path: 'ParentFolder1', parentId: '0' },
      { id: '1234', path: 'ParentFolder2', parentId: '0' },
      { id: '12345', path: 'ParentFolder3', parentId: '0' },
      { id: '956', path: 'ChildFolder1', parentId: '123' },
      { id: '9563', path: 'ChildFolder6', parentId: '123' },
      { id: '9875', path: 'ChildFolder3', parentId: '123' },
      { id: '456', path: 'ChildFolder1', parentId: '12345' },
      { id: '2587', path: 'ChildFolder2', parentId: '123' },
      { id: '75321', path: 'ChildFolder4', parentId: '2587' },
    ] as AssemblyFolder[];
    const expectedFolders = [
      { id: '1234', path: 'ParentFolder2', parentId: '0' },
      { id: '12345', path: 'ParentFolder3', parentId: '0' },
      { id: '456', path: 'ChildFolder1', parentId: '12345' },
    ] as AssemblyFolder[];
    const expectedSelectedFolders = { rootId2: '75321' } as { [key: string]: string };
    initialState.folders = initialFolders;
    initialState.selectedFolders = { rootId2: '75321', rootId1: '123' } as { [key: string]: string };
    initialState.selectedRootFolderId = 'rootId1';
    const state = Object.freeze({ ...initialState });

    const deleteFolderAction = AssembliesActions.deleteFolderSuccess({
      folderId: '123',
    });

    const newState = reducer(state, deleteFolderAction);
    expect(newState).toEqual({
      ...state,
      folders: expectedFolders,
      selectedFolders: expectedSelectedFolders,
      selectedAssembly: null,
    });
  });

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

  it('selectFolder - should add the selected folder to selectedFolders with a new key', () => {
    const selectedFolder = { id: '123456', path: 'Folder1' } as AssemblyFolder;
    const expectedSelectedFolders = { '0': '123456', '2587': '75321' } as { [key: string]: string };
    initialState.selectedFolders = { '2587': '75321' } as { [key: string]: string };
    const state = Object.freeze({ ...initialState });
    const selectFolderItemsAction = AssembliesActions.selectFolder({
      selectedFolder: selectedFolder,
      rootFolderId: '0',
    });

    const newState = reducer(state, selectFolderItemsAction);
    expect(newState).toEqual({ ...state, selectedFolders: expectedSelectedFolders });
  });

  it('selectFolder - should add the selected folder to selectedFolders when the key already exists', () => {
    const selectedFolder = { id: '11', path: 'Folder1' } as AssemblyFolder;
    const expectedSelectedFolders = { '0': '11', '2587': '75321' } as { [key: string]: string };
    initialState.selectedFolders = { '0': '123456', '2587': '75321' } as { [key: string]: string };
    const state = Object.freeze({ ...initialState });
    const selectFolderItemsAction = AssembliesActions.selectFolder({
      selectedFolder: selectedFolder,
      rootFolderId: '0',
    });

    const newState = reducer(state, selectFolderItemsAction);
    expect(newState).toEqual({ ...state, selectedFolders: expectedSelectedFolders });
  });

  it('selectAssembly - should set selectAssembly', () => {
    const expectedItem = { id: '1', path: 'path' } as Assembly;
    const selectAssemblyAction = AssembliesActions.selectAssembly({ assembly: expectedItem });

    const newState = reducer(initialState, selectAssemblyAction);
    expect(newState).toEqual({ ...initialState, selectedAssembly: expectedItem });
  });

  it('createFolderFailure - should  set error', () => {
    const createFolderFailureAction = AssembliesActions.createFolderFailure({
      error: { error: 'error' },
    });
    initialState.error = null;

    const newState = reducer(initialState, createFolderFailureAction);
    expect(newState).toEqual({
      ...initialState,
      error: { error: 'error' },
      saveFolderStatus: FolderStatusMode.Pending,
      isSpinnerVisible: false,
    });
  });

  it('createFolder - should  set error null and saveFolderStatus : FolderStatusMode.None', () => {
    const createFolderAction = AssembliesActions.createFolder({
      newFolderName: '',
      parentFolderId: '',
    });
    initialState.error = null;

    const newState = reducer(initialState, createFolderAction);
    expect(newState).toEqual({
      ...initialState,
      error: null,
      saveFolderStatus: FolderStatusMode.None,
      isSpinnerVisible: true,
    });
  });

  it('resetError - should  set error on null and saveFolderStatus to None', () => {
    const resetErrorAction = AssembliesActions.resetError();
    initialState.error = { error: 'error' };

    const newState = reducer(initialState, resetErrorAction);
    expect(newState).toEqual({ ...initialState, error: null, saveFolderStatus: FolderStatusMode.None });
  });

  describe('createAssembly', () => {
    it('should set selectedAssembly null, clear assemblyItems and topaz items lists', () => {
      const createAssemblyAction = AssembliesActions.createAssembly();
      initialState.selectedAssembly = {
        id: '1',
        createdDate: new Date(),
        modifiedDate: new Date(),
        path: 'path',
        assetName: 'name',
      };
      initialState.assemblyItems = [
        {
          id: '1',
          topazId: '1topazId',
          base: CalculationBaseType.Count,
          quantity: 4,
        },
      ];
      initialState.topazItems = [{ id: 'topazItemId' } as TopazItem];

      const newState = reducer(initialState, createAssemblyAction);
      expect(newState).toEqual({ ...initialState, selectedAssembly: null, assemblyItems: [], topazItems: [] });
    });
  });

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

  describe('saveAssemblySuccess', () => {
    it('should set selectAssembly and update assemblies list on update action', () => {
      const expectedItem = { id: '1', path: 'path' } as Assembly;
      const assemblies = [
        { id: '1', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '2', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [
        { id: '1', path: 'path' },
        { id: '2', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: expectedItem,
        isSpinnerVisible: false,
        assemblies: expectedAssemblies,
      });
    });

    it('should set selectAssembly and add new assembly in assemblies list on create action', () => {
      const expectedItem = { id: '1', path: 'path' } as Assembly;
      const assemblies = [
        { id: '254815', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });

      const expectedAssemblies = [
        expectedItem,
        { id: '254815', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: expectedItem,
        isSpinnerVisible: false,
        assemblies: expectedAssemblies,
      });
    });

    it('should set isSavingAssembly on false (saving assembly finalized) ', () => {
      const expectedItem = { id: '1', path: 'path' } as Assembly;
      const assemblies = [
        { id: '254815', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      initialState.isSavingAssembly = true;
      const state = Object.freeze({ ...initialState });

      const expectedAssemblies = [
        expectedItem,
        { id: '254815', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: expectedItem,
        isSpinnerVisible: false,
        isSavingAssembly: false,
        assemblies: expectedAssemblies,
      });
    });
  });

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
        destinationFolderId: '2',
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

      expect(newState.isSpinnerVisible).toBeFalse();
    });

    it('should set selectedAssembly to null,', () => {
      initialState.selectedAssembly = { id: '1' } as Assembly;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.selectedAssembly).toBeNull();
    });

    it('should update assemblies list', () => {
      initialState.selectedAssembly = { id: '1' } as Assembly;
      const assemblies = [
        { id: '11', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '2345', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [{ id: '2345', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' }] as Assembly[];

      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.selectedAssembly).toBeNull();
      expect(newState.assemblies).toEqual(expectedAssemblies);
    });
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

  describe('createFolderStructureSuccess', () => {
    it('should add the created folders in state and set is root folders loaded on true', () => {
      const state = Object.freeze({ ...initialState });
      const expectedFolders = [
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder2' },
      ] as AssemblyFolder[];
      const loadFoldersAction = AssembliesActions.createFolderStructureSuccess({
        folders: expectedFolders,
      });

      const newState = reducer(state, loadFoldersAction);
      expect(newState).toEqual({ ...initialState, folders: expectedFolders, isRootFoldersLoaded: true });
    });
  });

  describe('getRootFoldersSuccess', () => {
    it('should add the root folders in state and set is root folders loaded on true', () => {
      const state = Object.freeze({ ...initialState });
      const expectedFolders = [
        { id: '123', path: 'Folder1' },
        { id: '1234', path: 'Folder2' },
      ] as AssemblyFolder[];
      const loadFoldersAction = AssembliesActions.getRootFoldersSuccess({
        folders: expectedFolders,
      });

      const newState = reducer(state, loadFoldersAction);
      expect(newState).toEqual({ ...initialState, folders: expectedFolders, isRootFoldersLoaded: true });
    });

    it('should set is root folders loaded on false if no root folders are loaded', () => {
      initialState.isRootFoldersLoaded = true;
      const state = Object.freeze({ ...initialState });
      const expectedFolders = [] as AssemblyFolder[];
      const loadFoldersAction = AssembliesActions.getRootFoldersSuccess({
        folders: expectedFolders,
      });

      const newState = reducer(state, loadFoldersAction);
      expect(newState).toEqual({ ...initialState, folders: expectedFolders, isRootFoldersLoaded: false });
    });
  });

  describe('moveFolderSuccess', () => {
    it('should update folder list after a folder is moved', () => {
      const folders: AssemblyFolder[] = [
        {
          id: '1',
          path: 'path/parent/name',
          parentId: 'pId',
          folderName: 'name',
          hasItems: true,
        },
        {
          id: '3',
          path: 'path/parent/name2/name2-1',
          parentId: '2',
          folderName: 'name2-1',
          hasItems: true,
        },
        {
          id: '2',
          path: 'path/parent/name2',
          parentId: 'pId',
          folderName: 'name2',
          hasItems: true,
        },
        {
          id: 'pId2',
          path: 'path/parent2',
          parentId: 'id',
          folderName: 'parent2',
          hasItems: true,
        },
      ];
      const expectedFolders: AssemblyFolder[] = [
        {
          id: '1',
          path: 'path/parent/name',
          parentId: 'pId',
          folderName: 'name',
          hasItems: true,
        },
        {
          id: '3',
          path: 'path/parent2/name2/name2-1',
          parentId: '2',
          folderName: 'name2-1',
          hasItems: true,
        },
        {
          id: '2',
          path: 'path/parent2/name2',
          parentId: 'pId2',
          folderName: 'name2',
          hasItems: true,
        },
        {
          id: 'pId2',
          path: 'path/parent2',
          parentId: 'id',
          folderName: 'parent2',
          hasItems: true,
        },
      ];
      const movedFolder: AssemblyFolder = {
        id: '2',
        path: 'path/parent2/name2',
        parentId: 'pId2',
        folderName: 'name2',
        hasItems: true,
      };
      const moveFolderSuccessAction = AssembliesActions.moveFolderSuccess({
        movedFolder: movedFolder,
      });
      initialState.folders = folders;

      const newState = reducer(initialState, moveFolderSuccessAction);
      expect(newState.folders).toEqual(expectedFolders);
    });

    it('should update the paths of both the moved folder and its hierarchy of children', () => {
      const folders: AssemblyFolder[] = [
        {
          id: '1',
          path: 'path/parent/folder',
          parentId: 'pId',
          folderName: 'folder',
          hasItems: true,
        },
        {
          id: '11',
          path: 'path/parent/folder/f2',
          parentId: '1',
          folderName: 'f2',
          hasItems: true,
        },
        {
          id: '111',
          path: 'path/parent/folder/f2/level1',
          parentId: '11',
          folderName: 'level1',
          hasItems: true,
        },
        {
          id: '1111',
          path: 'path/parent/folder/f2/level1/l1',
          parentId: '111',
          folderName: 'l1',
          hasItems: true,
        },
        {
          id: '1112',
          path: 'path/parent/folder/f2/level1/l2',
          parentId: '111',
          folderName: 'l2',
          hasItems: true,
        },
        {
          id: '11121',
          path: 'path/parent/folder/f2/level1/l2/l',
          parentId: '1112',
          folderName: 'l',
          hasItems: true,
        },
        {
          id: '112',
          path: 'path/parent/folder/f2/level2',
          parentId: '11',
          folderName: 'level2',
          hasItems: true,
        },
        {
          id: '2',
          path: 'path/parent/folder2',
          parentId: 'pId',
          folderName: 'folder2',
          hasItems: true,
        },
        {
          id: '3',
          path: 'path/parent/folder2/destination',
          parentId: '2',
          folderName: 'destination',
          hasItems: true,
        },
      ];
      const expectedFolders: AssemblyFolder[] = [
        {
          id: '1',
          path: 'path/parent/folder',
          parentId: 'pId',
          folderName: 'folder',
          hasItems: true,
        },
        {
          id: '11',
          path: 'path/parent/folder2/destination/f2',
          parentId: '3',
          folderName: 'f2',
          hasItems: true,
        },
        {
          id: '111',
          path: 'path/parent/folder2/destination/f2/level1',
          parentId: '11',
          folderName: 'level1',
          hasItems: true,
        },
        {
          id: '1111',
          path: 'path/parent/folder2/destination/f2/level1/l1',
          parentId: '111',
          folderName: 'l1',
          hasItems: true,
        },
        {
          id: '1112',
          path: 'path/parent/folder2/destination/f2/level1/l2',
          parentId: '111',
          folderName: 'l2',
          hasItems: true,
        },
        {
          id: '11121',
          path: 'path/parent/folder2/destination/f2/level1/l2/l',
          parentId: '1112',
          folderName: 'l',
          hasItems: true,
        },
        {
          id: '112',
          path: 'path/parent/folder2/destination/f2/level2',
          parentId: '11',
          folderName: 'level2',
          hasItems: true,
        },
        {
          id: '2',
          path: 'path/parent/folder2',
          parentId: 'pId',
          folderName: 'folder2',
          hasItems: true,
        },
        {
          id: '3',
          path: 'path/parent/folder2/destination',
          parentId: '2',
          folderName: 'destination',
          hasItems: true,
        },
      ];
      const movedFolder: AssemblyFolder = {
        id: '11',
        path: 'path/parent/folder2/destination/f2',
        parentId: '3',
        folderName: 'f2',
        hasItems: true,
      };
      const moveFolderSuccessAction = AssembliesActions.moveFolderSuccess({
        movedFolder: movedFolder,
      });
      initialState.folders = folders;

      const newState = reducer(initialState, moveFolderSuccessAction);
      expect(newState.folders).toEqual(expectedFolders);
    });

    it('should stop spinner when a folder is moved successfully, set selectedFolder to moved one and add the parentId to expandedFoldersKeys', () => {
      initialState.isSpinnerVisible = true;
      initialState.selectedRootFolderId = 'rootId2';
      initialState.selectedFolders = { rootId2: '75321', rootId1: '123' } as { [key: string]: string };
      const expectedSelectedFolders = { rootId2: '2', rootId1: '123' } as { [key: string]: string };
      const state = Object.freeze({ ...initialState });
      const movedFolder: AssemblyFolder = {
        id: '2',
        path: 'path/parent2/name2',
        parentId: 'pId2',
        folderName: 'name2',
        hasItems: true,
      };
      const moveFolderSuccessAction = AssembliesActions.moveFolderSuccess({
        movedFolder: movedFolder,
      });

      const newState = reducer(state, moveFolderSuccessAction);
      expect(newState.isSpinnerVisible).toBeFalse();
      expect(newState.selectedFolders).toEqual(expectedSelectedFolders);
    });
  });

  describe('moveFolder', () => {
    it('should start spinner when a folder is moved', () => {
      initialState.isSpinnerVisible = false;
      const folderId = 'id';
      const folderName = 'name';
      const destinationFolderId = 'destinationFolderId';
      const moveFolderAction = AssembliesActions.moveFolder({
        folderId,
        folderName,
        destinationFolderId,
      });

      const newState = reducer(initialState, moveFolderAction);
      expect(newState.isSpinnerVisible).toBeTrue();
    });
  });

  describe('moveFolderFailure', () => {
    it('should stop spinner when a folder is not successfully moved', () => {
      initialState.isSpinnerVisible = true;
      const moveFolderFailureAction = AssembliesActions.moveFolderFailure();

      const newState = reducer(initialState, moveFolderFailureAction);

      expect(newState.isSpinnerVisible).toBeFalse();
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
      const loadassembliesAction = AssembliesActions.loadAssemblies({ folderId: '123' });

      const newState = reducer(state, loadassembliesAction);
      expect(newState).toEqual({ ...state, assembliesLoaded: false, isSpinnerVisible: true });
    });
  });

  describe('loadAssembliesSuccess', () => {
    it('should set assemblies received from action', () => {
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [
        { id: '254815', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];
      const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
        assemblies: expectedAssemblies,
      });

      const newState = reducer(state, loadAssembliesAction);
      expect(newState).toEqual({
        ...state,
        assemblies: expectedAssemblies,
        assembliesLoaded: true,
        isSpinnerVisible: false,
      });
    });

    it('should set assembliesLoaded to true', () => {
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [];
      const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
        assemblies: expectedAssemblies,
      });

      const newState = reducer(state, loadAssembliesAction);
      expect(newState).toEqual({ ...state, assemblies: expectedAssemblies, assembliesLoaded: true });
    });

    it('should overwrite assemblies from state with assemblies received from action', () => {
      const expectedAssemblies = [
        { id: '254815', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];
      initialState.assemblies = [
        {
          id: '514723',
          path: 'Folder3/Duct',
          assetName: 'Duct Assembly',
        },
      ] as Assembly[];
      const state = Object.freeze({ ...initialState });
      const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
        assemblies: expectedAssemblies,
      });

      const newState = reducer(state, loadAssembliesAction);
      expect(newState).toEqual({ ...state, assemblies: expectedAssemblies, assembliesLoaded: true });
    });
  });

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

    it('should set the assemblies to empty array', () => {
      const loadAssembliesFailureAction = AssembliesActions.loadAssembliesFailure({
        error: { error: 'error' },
      });
      initialState.error = null;
      initialState.assemblies = [
        {
          id: '422875',
          path: 'Folder',
          assetName: 'New Assembly',
        },
        {
          id: '367155',
          path: 'Folder/Screw',
          assetName: 'Screw Assembly',
        },
      ] as Assembly[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, loadAssembliesFailureAction);
      expect(newState).toEqual({
        ...state,
        assemblies: [],
        error: { error: 'error' },
      });
    });
  });

  describe('addExpandedFolderKey', () => {
    it('should add expanded folder key', () => {
      initialState.expandedFoldersKeys = ['1', '2'];
      const expectedExpandedFoldersKeys = ['3', '1', '2'];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, AssembliesActions.addExpandedFolderKey({ folderKey: '3' }));
      expect(newState).toEqual({ ...state, expandedFoldersKeys: expectedExpandedFoldersKeys, isSpinnerVisible: true });
    });
  });

  describe('removeExpandedFolderKey', () => {
    it('should remove expanded folder key and also remove child when the parent is the key', () => {
      initialState.expandedFoldersKeys = ['1', '2'];
      const expectedExpandedFoldersKeys = [];
      const initialFolders = [
        { id: '1', path: 'Folder1', parentId: '0' },
        { id: '2', path: 'Folder2', parentId: '1' },
        { id: '3', path: 'Folder3', parentId: '1' },
        { id: '4', path: 'Folder4', parentId: '2' },
      ] as AssemblyFolder[];
      initialState.folders = initialFolders;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, AssembliesActions.removeExpandedFolderKey({ folderKey: '1' }));
      expect(newState).toEqual({ ...state, expandedFoldersKeys: expectedExpandedFoldersKeys });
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

  describe('deleteAssemblySuccess', () => {
    it('should put isSpinnerVisible on false and remove the assembly ', () => {
      initialState.isSpinnerVisible = true;
      const assemblies = [
        { id: '123', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
        { id: '2345', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const expectedAssemblies = [{ id: '2345', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' }] as Assembly[];
      const state = Object.freeze({ ...initialState });

      const deleteAssemblySuccessAction = AssembliesActions.deleteAssemblySuccess({ assemblyId: '123' });

      const newState = reducer(state, deleteAssemblySuccessAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: null,
        assemblies: expectedAssemblies,
        isSpinnerVisible: false,
      });
    });

    describe('setRootFolderId', () => {
      it('should set selectedRootFolderId with received value from action', () => {
        initialState.selectedRootFolderId = '123';
        const state = Object.freeze({ ...initialState });

        const newState = reducer(state, AssembliesActions.setRootFolderId({ folderId: '123456' }));
        expect(newState).toEqual({
          ...state,
          selectedRootFolderId: '123456',
          assemblies: [],
          selectedAssembly: null,
        });
      });
    });
  });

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

  describe('duplicateAssemblySuccess', () => {
    it('should put isSpinnerVisible on false and duplicate the assembly ', () => {
      initialState.isSpinnerVisible = true;
      const assemblies = [{ id: '1', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' }] as Assembly[];

      initialState.assemblies = assemblies;
      const duplicateAssembly = { id: '2', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' } as Assembly;
      const expectedAssemblies = [
        duplicateAssembly,
        { id: '1', path: 'Folder1/Dimmer', assetName: 'Dimmer Assembly' },
      ] as Assembly[];

      const state = Object.freeze({ ...initialState });

      const duplicateAssemblySuccessAction = AssembliesActions.duplicateAssemblySuccess({
        assembly: duplicateAssembly,
      });

      const newState = reducer(state, duplicateAssemblySuccessAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: duplicateAssembly,
        assemblies: expectedAssemblies,
        isSpinnerVisible: false,
      });
    });
  });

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
