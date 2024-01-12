import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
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
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesPartialState, AssembliesState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';

describe('AssembliesFacade', () => {
  const initialState: AssembliesState = {
    folders: [],
    assemblyItems: [],
    selectedRootFolderId: undefined,
    selectedAssembly: undefined,
    error: null,
    saveFolderStatus: null,
    topazItems: [],
    isSpinnerVisible: false,
    isCreatorInitialized: false,
    isRootFoldersLoaded: false,
    expandedFoldersKeys: [],
    assemblies: [],
    assembliesLoaded: false,
    splitterConfigurations: [],
    selectedFolders: {},
    isEditingAssemblyItem: false,
    isSavingAssembly: false,
  };

  const router: Router = {
    navigate: () => {},
  } as any;
  let store: MockStore<AssembliesPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AssembliesFacade, provideMockStore({ initialState }), { provide: Router, useFactory: () => router }],
    });

    store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesFacade);
    expect(subject).toBeTruthy();
  });

  it('folders$ should return folders', () => {
    const expectedFolders = [
      { id: '123', name: 'Folder', path: '/root' },
      { id: '1234', name: 'Folder3', path: '/root/GUI' },
      { id: '1235', name: 'Folder2', path: '/root/TREE' },
    ];
    jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
      if (selector === assembliesQuery.getAllFolders) {
        return of(expectedFolders);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.folders$.subscribe((folders) => emits.push(folders));
    expect(emits[0]).toEqual(expectedFolders);
  });

  it('loadFolders should dispatch a loadFolders action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedParentId = '123456';

    subject.loadFolders(expectedParentId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadFolders({ parentFolderId: expectedParentId }));
  });

  it('loadFoldersEmpty should dispatch a getRootFoldersEmpty action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadFoldersEmpty();

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.getRootFoldersEmpty());
  });

  describe('createFolder', () => {
    it(`should dispatch a createFolder action`, () => {
      const subject = TestBed.inject(AssembliesFacade);

      subject.createFolder('folder', '1234');

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.createFolder({ newFolderName: 'folder', parentFolderId: '1234' })
      );
    });
  });

  it('editFolder should dispatch editFolder action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn(); //TODO
    const subject = TestBed.inject(AssembliesFacade);
    const assemblyFolder = { id: '123', path: 'assemblies/Folder1', parentId: 'id' } as AssemblyFolder;

    subject.editFolder(assemblyFolder, 'New');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AssembliesActions.editFolder({ selectedFolder: assemblyFolder, newFolderName: 'New' })
    );
  });

  it('moveFolder should dispatch moveFolder action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn(); //TODO
    const subject = TestBed.inject(AssembliesFacade);
    const folderId = 'folderId';
    const folderName = 'name';
    const destinationFolderId = 'destinationFolderId';

    subject.moveFolder(folderId, folderName, destinationFolderId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AssembliesActions.moveFolder({ folderId, folderName, destinationFolderId })
    );
  });

  it('deleteFolder should dispatch deleteFolder action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedFolderId = '123456';

    subject.deleteFolder(expectedFolderId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteFolder({ folderId: '123456' }));
  });

  it('addAssemblyItemIn3D should dispatch addAssemblyItemIn3D action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const topazItem: TopazItem = {
      itemDescription: 'Item description 1',
      size: '1/2',
      price: 250,
      labor: 12,
      priceUnit: 1,
      laborUnit: 10,
      id: '11',
      measureType: MeasureType.Count,
      hasMateria3DImage: false,
    };

    subject.addAssemblyItemIn3D(topazItem);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssemblyItemIn3D({ item: topazItem }));
  });

  it('loadAssemblyItems should dispatch loadAssemblyItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadAssemblyItems('id');

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }));
  });

  it('selectedFolderChanged should dispatch a selectFolder action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedAssemblyFolder = { id: '123456', path: 'Folder1' } as AssemblyFolder;
    const rootFolderId = 'Electrical';

    subject.selectedFolderChanged(expectedAssemblyFolder, rootFolderId);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.selectFolder({ selectedFolder: expectedAssemblyFolder, rootFolderId })
    );
  });

  it('getError$ should return  error', () => {
    const store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
      if (selector === assembliesQuery.getError) {
        return of({ error: 'error' });
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store);
    const emits = [];

    subject.error$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual({ error: 'error' });
  });

  it('saveFolderStatus$ should return  save folder status', () => {
    const store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
      if (selector === assembliesQuery.getSaveFolderStatus) {
        return of(FolderStatusMode.Done);
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store);
    const emits = [];

    subject.saveFolderStatus$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(FolderStatusMode.Done);
  });

  it('resetError should dispatch a resetError action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.resetError();

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.resetError());
  });

  it('createAssembly should dispatch a createAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.createAssembly();

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.createAssembly());
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const name = 'name';

    subject.saveAssembly(name);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.saveAssembly({ name }));
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const selectedAssembly: Assembly = {
      assetName: 'name',
      createdDate: new Date(),
      id: '1',
      modifiedDate: new Date(),
      path: 'path',
    };

    subject.selectAssembly(selectedAssembly);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch an action to delete assembly item', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItem(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItem({ id: assemblyId }));
    });
  });

  describe('deleteAssemblyItemSuccess', () => {
    it('should dispatch an action to delete assembly item success', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItemSuccess(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItemSuccess({ id: assemblyId }));
    });
  });

  describe('addTopazItem', () => {
    it('should dispatch an action to add a topazItem ', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const topazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        size: '12',
        price: 10,
        labor: 1,
        priceUnit: 1,
        laborUnit: 10,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      subject.addTopazItem([topazItem]);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addTopazItem({ topazItems: [topazItem] }));
    });
  });

  describe('addAssemblyItem', () => {
    it('should dispatch an action to add a assemblyItem ', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyItem: AssemblyItem = {
        id: '1',
        topazId: '12',
        quantity: 1,
        base: CalculationBaseType.Count,
      };
      subject.addAssemblyItem(assemblyItem);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssemblyItem({ assemblyItem }));
    });
  });

  describe('searchForTopazItems', () => {
    it('should dispatch an action to search for topaz items', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const topazIds = ['1', '2'];
      subject.searchForTopazItems(topazIds);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.searchForTopazItems({ topazIds }));
    });
  });

  describe('updateAssemblyItemIn3D', () => {
    [MeasureType.Count, MeasureType.Length].forEach((value) => {
      it(`should dispatch an action to update item quantity in 3D for measure type ${value}`, () => {
        const subject = TestBed.inject(AssembliesFacade);

        subject.updateAssemblyItemIn3D('1', value , 10);

        expect(store.dispatch).toHaveBeenCalledWith(


          AssembliesActions.updateAssemblyItemIn3D({ id: '1', measureType: value, quantity: 10 })
        );
      });
    });
  });

  describe('updateAssemblyItem', () => {
    it(`should dispatch an action to update item quantity `, () => {
      const subject = TestBed.inject(AssembliesFacade);

      subject.updateAssemblyItem('1', 10);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.updateAssemblyItem({ id: '1', quantity: 10 }));
    });
  });

  it('isSpinnerVisible$ should return isSpinnerVisible', () => {
    const expected = true;
    jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
      if (selector === assembliesQuery.getIsSpinnerVisible) {
        return of(expected);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.isSpinnerVisible$.subscribe((isSpinnerVisible) => emits.push(isSpinnerVisible));
    expect(emits[0]).toEqual(expected);
  });

  describe('updateAssemblyItems', () => {
    it(`should dispatch an action to update items `, () => {
      const subject = TestBed.inject(AssembliesFacade);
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
      subject.updateAssemblyItems(expectedAssemblyItems);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems })
      );
    });
  });

  describe('moveAssembly', () => {
    it(`should dispatch an action to move Assembly`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      subject.moveAssembly('assemblyId', 'destinationFolderId');

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.moveAssembly({
          assemblyId: 'assemblyId',
          destinationFolderId: 'destinationFolderId',
        })
      );
    });
  });

  describe('clearInMemoryDatabase', () => {
    it(`should dispatch an action to clear in memory database`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      subject.clearInMemoryDatabase();

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.clearInMemoryDatabase());
    });
  });

  it('assemblies$ should return assemblies', () => {
    const expectedAssemblies = [
      { id: '422875', path: 'Folder', assetName: 'New Assembly' },
      { id: '741292', path: 'Folder2/Pipe', assetName: 'Pipe Assembly' },
    ];
    jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
      if (selector === assembliesQuery.getAllAssemblies) {
        return of(expectedAssemblies);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.assemblies$.subscribe((assemblies) => emits.push(assemblies));
    expect(emits[0]).toEqual(expectedAssemblies);
  });

  it('loadAssemblies should dispatch a loadAssemblies action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedFolderId = '123456';

    subject.loadAssemblies(expectedFolderId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblies({ folderId: expectedFolderId }));
  });

  [true, false].forEach((value) => {
    it('assembliesLoaded$ should return assemblies status state', () => {
      const expectedValue = value;
      jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
        if (selector === assembliesQuery.getAssembliesLoadedStatus) {
          return of(expectedValue);
        }
      });

      const subject = TestBed.inject(AssembliesFacade);

      const emits = [];
      subject.assembliesLoaded$.subscribe((assembliesLoaded) => emits.push(assembliesLoaded));
      expect(emits[0]).toEqual(expectedValue);
    });
  });

  describe('getRootFolders', () => {
    it(`should dispatch an action to get root folders`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      subject.getRootFolders();

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.getRootFolders());
    });
  });

  describe('addExpandedFolderKey', () => {
    it(`should dispatch an action to add expanded folder key `, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const folderKeyExpected = 'test1234';
      subject.addExpandedFolderKey(folderKeyExpected);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.addExpandedFolderKey({ folderKey: folderKeyExpected })
      );
    });
  });

  describe('removeExpandedFolderKey', () => {
    it(`should dispatch an action to remove expanded folder key `, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const folderKeyExpected = 'test1234';
      subject.removeExpandedFolderKey(folderKeyExpected);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.removeExpandedFolderKey({ folderKey: folderKeyExpected })
      );
    });
  });

  it('expandedFoldersKeys$ should return expanded folders keys', () => {
    const expectedFolders = ['1', '2', '3', '4'];
    jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
      if (selector === assembliesQuery.getExpandedFoldersKeys) {
        return of(expectedFolders);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.expandedFoldersKeys$.subscribe((foldersKeys) => emits.push(foldersKeys));
    expect(emits[0]).toEqual(expectedFolders);
  });

  it('deleteAssembly should dispatch deleteAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedId = '123456';

    subject.deleteAssembly(expectedId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssembly({ assemblyId: '123456' }));
  });

  it('setRootFolderId should dispatch setRootFolderId action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn(); //TODO
    const subject = TestBed.inject(AssembliesFacade);
    const selectedFolderId = '123';

    subject.setRootFolderId(selectedFolderId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.setRootFolderId({ folderId: selectedFolderId }));
  });

  it('duplicateAssembly should dispatch duplicateAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedId = '123456';

    subject.duplicateAssembly(expectedId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.duplicateAssembly({ assemblyId: '123456' }));
  });

  describe('saveSplitterConfiguration', () => {
    it('should dispatch saveSplitterConfiguration action', () => {
      const subject = TestBed.inject(AssembliesFacade);
      const config: SplitterConfig = {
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

      subject.saveSplitterConfiguration(config);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.saveSplitterConfiguration({ config }));
    });
  });

  it('setIsEditingAssemblyItem should dispatch setIsEditingAssemblyItem action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.setIsEditingAssemblyItem(true);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.setIsEditingAssemblyItem({ isEditingAssemblyItem: true })
    );
  });

  it('setIsSavingAssembly should dispatch setIsSavingAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.setIsSavingAssembly(true);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setIsSavingAssembly({ isSavingAssembly: true }));
  });

  describe('selectedRootFolderName$', () => {
    it('should return the selected root folder name', () => {
      const expectedSelectedIndustry = 'Mechanical';
      jest.spyOn(store, 'select').mockImplementation((selector) => { //TODO
        if (selector === assembliesQuery.getSelectedRootFolderName) {
          return of(expectedSelectedIndustry);
        }
      });
      const subject = TestBed.inject(AssembliesFacade);

      const emits = [];
      subject.selectedRootFolderName$.subscribe((selectedIndustry) => emits.push(selectedIndustry));
      expect(emits[0]).toEqual(expectedSelectedIndustry);
    });
  });
});
