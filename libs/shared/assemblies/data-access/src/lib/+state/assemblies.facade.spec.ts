import { TestBed } from '@angular/core/testing';
import { AssembliesActions } from '@hcworkspace/shared/assemblies/data-access';
import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  FolderStatusMode,
  TopazItem,
  MeasureType,
} from '@hcworkspace/shared/assemblies/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesPartialState, AssembliesState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';
import { Router } from '@angular/router';

describe('AssembliesFacade', () => {
  const initialState: AssembliesState = {
    folders: [],
    assemblyItems: [],
    selectedFolder: undefined,
    selectedAssembly: undefined,
    error: null,
    saveFolderStatus: null,
    topazItems: [],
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
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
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
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const expectedParentId = '123456';

    subject.loadFolders(expectedParentId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AssembliesActions.loadFolders({ parentFolderId: expectedParentId })
    );
  });

  describe('createFolder', () => {
    it('should dispatch a createFolder action with default addToState value if parameter not provided', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      subject.createFolder('folder', '1234');

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        AssembliesActions.createFolder({ newFolderName: 'folder', parentFolderId: '1234', addToState: true })
      );
    });

    [true, false].forEach((value) => {
      it(`should dispatch a createFolder action with addToState value set to ${value} when provided`, () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(AssembliesFacade);

        subject.createFolder('folder', '1234', value);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          AssembliesActions.createFolder({ newFolderName: 'folder', parentFolderId: '1234', addToState: value })
        );
      });
    });
  });

  it('unloadFolders should dispatch a unloadFolders action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const expectedParentId = '123456';

    subject.unloadFolders(expectedParentId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.unloadFolders({ parentFolderId: '123456' }));
  });

  it('deleteFolder should dispatch deleteFolder action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const expectedfolderId = '123456';

    subject.deleteFolder(expectedfolderId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteFolder({ folderId: '123456' }));
  });

  it('addAssemblyItemIn3D should dispatch addAssemblyItemIn3D action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const topazItem: TopazItem = {
      itemDescription: 'Item description 1',
      size: '1/2',
      price: 250,
      labor: 12,
      priceLaborUnit: 10,
      id: '11',
      measureType: 'Count',
    };

    subject.addAssemblyItemIn3D(topazItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssemblyItemIn3D({ item: topazItem }));
  });

  it('loadAssemblyItems should dispatch loadAssemblyItems action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadAssemblyItems('id');

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }));
  });

  it('getAssembly should dispatch getAssembly action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);

    subject.getAssembly('name');

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.getAssembly({ name: 'name' }));
  });

  it('selectedFolderChanged should dispatch a selectFolder action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const expectedAssemblyFolder = { id: '123456', path: 'Folder1' } as AssemblyFolder;

    subject.selectedFolderChanged(expectedAssemblyFolder);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.selectFolder({ folder: expectedAssemblyFolder }));
  });

  it('getError$ should return  error', () => {
    const store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;

    spyOn(store, 'select').and.callFake((selector) => {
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

    spyOn(store, 'select').and.callFake((selector) => {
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
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);

    subject.resetError();

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.resetError());
  });

  it('createAssembly should dispatch a createAssembly action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);

    subject.createAssembly();

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.createAssembly());
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const name = 'name';

    subject.saveAssembly(name);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.saveAssembly({ name }));
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AssembliesFacade);
    const selectedAssembly: Assembly = {
      assemblyDescription: 'descr',
      assetName: 'name',
      createdBy: 'smb',
      createdDate: new Date(),
      id: '1',
      modifiedBy: 'smb',
      modifiedDate: new Date(),
      path: 'path',
    };

    subject.selectAssembly(selectedAssembly);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch an action to delete assembly item', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItem(assemblyId);

      expect(dispatchSpy).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItem({ id: assemblyId }));
    });
  });

  describe('deleteAssemblyItemSuccess', () => {
    it('should dispatch an action to delete assembly item success', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItemSuccess(assemblyId);

      expect(dispatchSpy).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItemSuccess({ id: assemblyId }));
    });
  });

  describe('addTopazItem', () => {
    it('should dispatch an action to add a topazItem ', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      const topazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        size: '12',
        price: 10,
        labor: 1,
        priceLaborUnit: 1,
        measureType: 'Count',
      };
      subject.addTopazItem(topazItem);

      expect(dispatchSpy).toHaveBeenCalledWith(AssembliesActions.addTopazItem({ topazItem }));
    });
  });

  describe('addAssemblyItem', () => {
    it('should dispatch an action to add a assemblyItem ', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyItem: AssemblyItem = {
        id: '1',
        topazId: '12',
        quantity: 1,
        base: 'Count',
      };
      subject.addAssemblyItem(assemblyItem);

      expect(dispatchSpy).toHaveBeenCalledWith(AssembliesActions.addAssemblyItem({ assemblyItem }));
    });
  });

  describe('searchForTopazItems', () => {
    it('should dispatch an action to search for topaz items', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      const topazIds = ['1', '2'];
      subject.searchForTopazItems(topazIds);

      expect(dispatchSpy).toHaveBeenCalledWith(AssembliesActions.searchForTopazItems({ topazIds }));
    });
  });

  describe('updateAssemblyItemIn3D', () => {
    ['Count', 'Length'].forEach((value) => {
      it(`should dispatch an action to update item quantity in 3D for measure type ${value}`, () => {
        const storeMock = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeMock, 'dispatch');
        const subject = TestBed.inject(AssembliesFacade);

        subject.updateAssemblyItemIn3D('1', value as MeasureType, 10);

        expect(dispatchSpy).toHaveBeenCalledWith(
          AssembliesActions.updateAssemblyItemIn3D({ id: '1', measureType: value as MeasureType, quantity: 10 })
        );
      });
    });
  });

  describe('updateAssemblyItem', () => {
    ['Count', 'Length'].forEach((value) => {
      it(`should dispatch an action to update item quantity for measure type ${value}`, () => {
        const storeMock = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeMock, 'dispatch');
        const subject = TestBed.inject(AssembliesFacade);

        subject.updateAssemblyItem('1', 10);

        expect(dispatchSpy).toHaveBeenCalledWith(AssembliesActions.updateAssemblyItem({ id: '1', quantity: 10 }));
      });
    });
  });
});
