import { TestBed, async } from '@angular/core/testing';
import { Observable, ReplaySubject, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule, DataPersistence } from '@nrwl/angular';
import { ItemManagerEffects } from './item-manager.effects';
import * as ItemManagerActions from './item-manager.actions';
import { provideMockStore } from '@ngrx/store/testing';
import { ItemManagerFacade } from './item-manager.facade';
import { TranslocoService } from '@ngneat/transloco';
import { ItemManagerService } from '../../services/item-manager.service';
import { StateService } from '@hcworkspace/persist';
import { ItemManagerObject, Origin, Discriminator } from '../../models/item-manager.model';
import { MepFeatureApi } from '@hcworkspace/mepfeature';

describe('Item Manager Effects', () => {

  let actions$: ReplaySubject<any>;
  let subject: ItemManagerEffects;
  let mockFolder: ItemManagerObject;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    mockFolder = {
      id: null,
      name: null,
      sortOrder: 0,
      childFolders:[],
      partList: [],
      parentFolders: null,
      isItemList: false,
      parentId: null,
      version: null,
      origin: null,
      discriminator: null
    }

    const initialState = {
      id: null,
      name: null,
      sortOrder: 0,
      parentFolders: null,
      childFolders:[],
      takeoffLists: []
    }
    const itemManagerService = {};
    const itemManagerFacade = {
      get takeoffLists$() {
        return of([]);
      }
    };
    const stateService = {};
    const translocoService = {
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
      },
      translateObject() { }
    };
    const featureApiService = {
      region$: of('region')
    };
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ItemManagerEffects,
        DataPersistence,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: ItemManagerService, useFactory: () => itemManagerService },
        { provide: StateService, useFactory: () => stateService },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
        { provide: MepFeatureApi, useFactory: () => featureApiService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ],
    })

    subject = <ItemManagerEffects>TestBed.get(ItemManagerEffects);
  });

  it('should make an API request to load a folder view model', () => {
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.loadFolder = jasmine.createSpy('loadFolder').and.returnValue(of(mockFolder));
    let result;
    subject.loadFolder$.subscribe(action => result = action);

    // Act
    actions$.next(ItemManagerActions.loadFolder("test-folder-id", Origin.ItemManager, Discriminator.US));

    // Assert
    expect(service.loadFolder).toHaveBeenCalledWith('test-folder-id', Origin.ItemManager, Discriminator.US);
    expect(result).toEqual(ItemManagerActions.loadFolderSuccess(mockFolder));
  });

  it('should make an API request to save a folder', () => {
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.saveFolder = jasmine.createSpy('saveFolder').and.returnValue(of(mockFolder));

    // Act
    actions$.next(ItemManagerActions.saveFolder(mockFolder));
    let result;
    subject.saveFolder$.subscribe(action => result = action);

    // Assert
    expect(service.saveFolder).toHaveBeenCalledWith(mockFolder);
    expect(result).toEqual(ItemManagerActions.saveFolderSuccess(mockFolder));
  });

  it('should make an API request to save an item list', () => {
    let mockItemList = Object.assign({}, mockFolder);
    mockItemList.isItemList = true;
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.saveFolder = jasmine.createSpy('saveFolder').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.saveFolder(mockItemList));
    let result;
    subject.saveFolder$.subscribe(action => result = action);

    // Assert
    expect(service.saveFolder).toHaveBeenCalledWith(jasmine.objectContaining({isItemList: true}));
    expect(result).toEqual(ItemManagerActions.saveFolderSuccess(mockItemList));
  });

  it('should make an API request to edit a folder', () => {
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.editFolder = jasmine.createSpy('editFolder').and.returnValue(of(mockFolder));

    // Act
    actions$.next(ItemManagerActions.editFolder(mockFolder));
    let result;
    subject.editFolder$.subscribe(action => result = action);

    // Assert
    expect(service.editFolder).toHaveBeenCalledWith(mockFolder);
    expect(result).toEqual(ItemManagerActions.editFolderSuccess(mockFolder));
  });

  it('should make an API request to edit an item list', () => {
    let mockItemList = Object.assign({}, mockFolder);
    mockItemList.isItemList = true;
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.editFolder = jasmine.createSpy('editFolder').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.editFolder(mockItemList));
    let result;
    subject.editFolder$.subscribe(action => result = action);

    // Assert
    expect(service.editFolder).toHaveBeenCalledWith(jasmine.objectContaining({isItemList: true}));
    expect(result).toEqual(ItemManagerActions.editFolderSuccess(mockItemList));
  });

  it('should make an API request to load a takeoffList', () => {
    let mockTakeoffList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.loadTakeoffLists = jasmine.createSpy('loadedTakeoffList').and.returnValue(of(mockTakeoffList));

    // Act
    actions$.next(ItemManagerActions.loadTakeoffLists());
    let result;
    subject.loadTakeoffLists$.subscribe(action => result = action);

    // Assert
    expect(service.loadTakeoffLists).toHaveBeenCalled();
    expect(result).toEqual(ItemManagerActions.loadTakeoffListsSuccess(mockTakeoffList));
  });

  it('should make an API request and fail to load a takeoffList', () => {
    let mockTakeoffList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.loadTakeoffLists = jasmine.createSpy('loadedTakeoffList').and.returnValue(of(mockTakeoffList));

    // Act
    actions$.next(ItemManagerActions.loadTakeoffListsFailed(mockTakeoffList));
    let result;
    subject.loadTakeoffLists$.subscribe(action => result = action);

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.loadTakeoffListsFailed(mockTakeoffList));
  });


  it('should make an API request to load an itemList', () => {
    let mockItemList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.loadItemList = jasmine.createSpy('loadItemList').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.loadItemList("test-itemList-id", Origin.ItemManager, Discriminator.US));
    let result;
    subject.loadItemList$.subscribe(action => result = action);

    // Assert
    expect(service.loadItemList).toHaveBeenCalled();
    expect(result).toEqual(ItemManagerActions.loadItemListSuccess(mockItemList));
  });

  it('should make an API request and fail to load an itemList', () => {
    let mockItemList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.loadItemList = jasmine.createSpy('loadItemList').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.loadItemListError(mockItemList));
    let result;
    subject.loadTakeoffLists$.subscribe(action => result = action);

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.loadItemListError(mockItemList));
  });

  it('should make an API request to save a takeoffList', () => {
    const featureService: MepFeatureApi = TestBed.get(MepFeatureApi);
    featureService.region$ = of('region');

    const itemManagerFacade: ItemManagerFacade = TestBed.get(ItemManagerFacade);

    spyOnProperty(itemManagerFacade, 'takeoffLists$', 'get').and.returnValue(of([<any>{}]));

    let mockTakeoffList = Object.assign({}, {...mockFolder, id: '1'});
    const service: ItemManagerService = TestBed.get(ItemManagerService);

    service.saveTakeoffList = jasmine.createSpy('savedTakeoffList').and.returnValue(of(mockTakeoffList));
    subject = <ItemManagerEffects>TestBed.get(ItemManagerEffects);

    // Act
    actions$.next(ItemManagerActions.addTakeoffList(<any> mockTakeoffList));
    let emits = [];
    subject.addTakeoffList$.subscribe(action => emits.push(action));

    // Assert
    expect(service.saveTakeoffList).toHaveBeenCalledWith(<any>mockTakeoffList, 'region');
    expect(emits[0]).toEqual(ItemManagerActions.addTakeoffListSuccess(mockTakeoffList));
  });

  it('should set the created takeoffList as the currently selected item', () => {
    const featureService: MepFeatureApi = TestBed.get(MepFeatureApi);
    featureService.region$ = of('');

    const itemManagerFacade: ItemManagerFacade = TestBed.get(ItemManagerFacade);
    spyOnProperty(itemManagerFacade, 'takeoffLists$', 'get').and.returnValue(of([<any>{}]));

    let mockTakeoffList = Object.assign({}, {...mockFolder, id: '1'});
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.saveTakeoffList = jasmine.createSpy('savedTakeoffList').and.returnValue(of(mockTakeoffList));
    subject = <ItemManagerEffects>TestBed.get(ItemManagerEffects);

    // Act
    actions$.next(ItemManagerActions.addTakeoffList(<any> mockTakeoffList));
    let emits = [];
    subject.addTakeoffList$.subscribe(action => emits.push(action));

    // Assert
    expect(emits[1]).toEqual(ItemManagerActions.setSelectedItem('1'));
  });

  it('should make an API request and fail to save a takeoffList', () => {
    let mockTakeoffList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    service.saveTakeoffList = jasmine.createSpy('savedTakeoffList').and.returnValue(of(mockTakeoffList));

    // Act
    actions$.next(ItemManagerActions.addTakeoffListFailed(mockTakeoffList));
    let result;
    subject.loadTakeoffLists$.subscribe(action => result = action);

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.addTakeoffListFailed(mockTakeoffList));
  });
});

