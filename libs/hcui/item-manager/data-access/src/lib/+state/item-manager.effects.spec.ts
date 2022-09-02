import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ReplaySubject, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { DataPersistence } from '@nrwl/angular';
import { ItemManagerEffects } from './item-manager.effects';
import * as ItemManagerActions from './item-manager.actions';
import { provideMockStore } from '@ngrx/store/testing';
import { ItemManagerFacade } from './item-manager.facade';
import { TranslocoService } from '@ngneat/transloco';
import { ItemManagerService } from '../services/item-manager.service';
import { ItemManagerObject, Origin, Discriminator } from '../models/item-manager.model';
import { MepFeatureApi } from '@hcworkspace/shared/feature-flags/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';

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
      childFolders: [],
      partList: [],
      parentFolders: null,
      isItemList: false,
      parentId: null,
      version: null,
      origin: null,
      discriminator: null,
    };

    const initialState = {
      id: null,
      name: null,
      sortOrder: 0,
      parentFolders: null,
      childFolders: [],
      favoriteLists: [],
      selectedItemId: null,
    };
    const itemManagerService = {};
    const itemManagerFacade = {
      selectedItemId$: of('1234'),
      isSelectedItemList$: of(true),
    };

    const translocoService = {
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
      },
      translateObject() {
        return 'translation';
      },
      translate() {
        return 'translation';
      },
    };

    const featureApiService = {
      region$: of('region'),
    };
    const mockToastService = {
      error: () => {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ItemManagerEffects,
        DataPersistence,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: ItemManagerService, useFactory: () => itemManagerService },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
        { provide: MepFeatureApi, useFactory: () => featureApiService },
        { provide: ToastService, useFacotry: () => MockService(ToastService) },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
  });

  it('should make an API request to load a folder view model', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadFolder = jasmine.createSpy('loadFolder').and.returnValue(of(mockFolder));
    let result;
    subject.loadFolder$.subscribe((action) => (result = action));

    // Act
    actions$.next(ItemManagerActions.loadFolder('test-folder-id', Origin.ItemManager, Discriminator.US));

    // Assert
    expect(service.loadFolder).toHaveBeenCalledWith('test-folder-id', Origin.ItemManager, Discriminator.US);
    expect(result).toEqual(ItemManagerActions.loadFolderSuccess(mockFolder));
  });

  it('should fire a loadFolderError action with loadFolder error', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadFolder = jasmine.createSpy('loadFolder').and.returnValue(throwError('Load folder error'));
    let result;
    subject.loadFolder$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.loadFolderError('translation');

    // Act
    actions$.next(ItemManagerActions.loadFolder('test-folder-id', Origin.ItemManager, Discriminator.US));

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should make an API request to save a folder', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFolder = jasmine.createSpy('saveFolder').and.returnValue(of(mockFolder));

    // Act
    actions$.next(ItemManagerActions.saveFolder(mockFolder));
    let result;
    subject.saveFolder$.subscribe((action) => (result = action));

    // Assert
    expect(service.saveFolder).toHaveBeenCalledWith(mockFolder);
    expect(result).toEqual(ItemManagerActions.saveFolderSuccess(mockFolder));
  });

  it('should fire a saveFolderError action with saveFolder error', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFolder = jasmine.createSpy('saveFolder').and.returnValue(throwError('Save folder error'));
    let result;
    subject.saveFolder$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.saveFolderError('translation');

    // Act
    actions$.next(ItemManagerActions.saveFolder(new ItemManagerObject('US')));

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should make an API request to save an item list', () => {
    let mockItemList = Object.assign({}, mockFolder);
    mockItemList.isItemList = true;
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFolder = jasmine.createSpy('saveFolder').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.saveFolder(mockItemList));
    let result;
    subject.saveFolder$.subscribe((action) => (result = action));

    // Assert
    expect(service.saveFolder).toHaveBeenCalledWith(jasmine.objectContaining({ isItemList: true }));
    expect(result).toEqual(ItemManagerActions.saveFolderSuccess(mockItemList));
  });

  it('should make an API request to edit a folder', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.editFolder = jasmine.createSpy('editFolder').and.returnValue(of(mockFolder));

    // Act
    actions$.next(ItemManagerActions.editFolder(mockFolder));
    let result;
    subject.editFolder$.subscribe((action) => (result = action));

    // Assert
    expect(service.editFolder).toHaveBeenCalledWith(mockFolder);
    expect(result).toEqual(ItemManagerActions.editFolderSuccess(mockFolder));
  });

  it('should fire an editFolderError action with editFolder error', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.editFolder = jasmine.createSpy('editFolder').and.returnValue(throwError('Edit folder error'));
    let result;
    subject.editFolder$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.editFolderError('translation');

    // Act
    actions$.next(ItemManagerActions.editFolder(new ItemManagerObject('US')));

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should make an API request to delete a folder', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.deleteFolder = jasmine.createSpy('deleteFolder').and.returnValue(of('1234'));

    // Act
    actions$.next(ItemManagerActions.deleteFolder());
    let result;
    subject.deleteFolder$.subscribe((action) => (result = action));

    // Assert
    expect(service.deleteFolder).toHaveBeenCalledWith('1234');
    expect(result).toEqual(ItemManagerActions.deleteFolderSuccess('1234'));
  });

  it('should make an API request and fail delete a folder', () => {
    const mockService: ItemManagerService = TestBed.inject(ItemManagerService);
    mockService.deleteFolder = jasmine.createSpy('deleteFolder').and.returnValues(throwError('Delete folder error'));
    // Act
    let result;
    subject.deleteFolder$.subscribe((action) => (result = action));
    actions$.next(ItemManagerActions.deleteFolder());
    // Assert
    expect(result).toEqual(ItemManagerActions.deleteFolderError('translation'));
    expect(mockService.deleteFolder).toHaveBeenCalledWith('1234');
  });

  it('should make an API request to edit an item list', () => {
    let mockItemList = Object.assign({}, mockFolder);
    mockItemList.isItemList = true;
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.editFolder = jasmine.createSpy('editFolder').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.editFolder(mockItemList));
    let result;
    subject.editFolder$.subscribe((action) => (result = action));

    // Assert
    expect(service.editFolder).toHaveBeenCalledWith(jasmine.objectContaining({ isItemList: true }));
    expect(result).toEqual(ItemManagerActions.editFolderSuccess(mockItemList));
  });

  it('should make an API request to load a favoriteList', () => {
    let mockFavoriteList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadFavoriteLists = jasmine.createSpy('loadedFavoriteList').and.returnValue(of(mockFavoriteList));

    // Act
    actions$.next(ItemManagerActions.loadFavoriteLists());
    let result;
    subject.loadFavoriteLists$.subscribe((action) => (result = action));

    // Assert
    expect(service.loadFavoriteLists).toHaveBeenCalled();
    expect(result).toEqual(ItemManagerActions.loadFavoriteListsSuccess(mockFavoriteList));
  });

  it('should make an API request and fail to load a favoriteList', () => {
    let mockFavoriteList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadFavoriteLists = jasmine.createSpy('loadedFavoriteList').and.returnValue(of(mockFavoriteList));

    // Act
    actions$.next(ItemManagerActions.loadFavoriteListsFailed(mockFavoriteList));
    let result;
    subject.loadFavoriteLists$.subscribe((action) => (result = action));

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.loadFavoriteListsFailed(mockFavoriteList));
  });

  it('should fire a loadFavoriteListFailed action with loadFavoriteList error', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadFavoriteLists = jasmine
      .createSpy('loadFavoriteLists')
      .and.returnValue(throwError('Load favorite list error'));
    let result;
    subject.loadFavoriteLists$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.loadFavoriteListsFailed('translation');

    // Act
    actions$.next(ItemManagerActions.loadFavoriteLists());

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should make an API request to delete a favoriteList', () => {
    let mockFavoriteList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.deleteFavoriteList = jasmine.createSpy('deleteFavoriteList').and.returnValue(of(mockFavoriteList));

    // Act
    actions$.next(ItemManagerActions.deleteFavoriteList(mockFavoriteList.id));
    let result;
    subject.deleteFavoriteList$.subscribe((action) => (result = action));

    // Assert
    expect(service.deleteFavoriteList).toHaveBeenCalled();
    expect(result).toEqual(ItemManagerActions.deleteFavoriteListSuccess(mockFavoriteList.id));
  });

  it('should make an API request and fail to delete a favoriteList', () => {
    let mockFavoriteList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.deleteFavoriteList = jasmine.createSpy('deleteFavoriteList').and.returnValue(of(mockFavoriteList));

    // Act
    actions$.next(ItemManagerActions.deleteFavoriteListFailed(mockFavoriteList));
    let result;
    subject.deleteFavoriteList$.subscribe((action) => (result = action));

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.deleteFavoriteListFailed(mockFavoriteList));
  });

  it('should fire a deleteFavoriteListFailed action with deleteFavoriteList error', () => {
    let mockFavoriteList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.deleteFavoriteList = jasmine
      .createSpy('deleteFavoriteList')
      .and.returnValue(throwError('Load favorite list error'));
    let result;
    subject.deleteFavoriteList$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.deleteFavoriteListFailed(null);

    // Act
    actions$.next(ItemManagerActions.deleteFavoriteList(mockFavoriteList.id));

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should make an API request to load an itemList', () => {
    let mockItemList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadItemList = jasmine.createSpy('loadItemList').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.loadItemList('test-itemList-id', Origin.ItemManager, Discriminator.US));
    let result;
    subject.loadItemList$.subscribe((action) => (result = action));

    // Assert
    expect(service.loadItemList).toHaveBeenCalled();
    expect(result).toEqual(ItemManagerActions.loadItemListSuccess(mockItemList));
  });

  it('should fire a loadItemListError action with loadItemList error', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadItemList = jasmine.createSpy('loadItemList').and.returnValue(throwError('Load item list error'));
    let result;
    subject.loadItemList$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.loadItemListError('translation');

    // Act
    actions$.next(ItemManagerActions.loadItemList('list-id', Origin.ItemManager, Discriminator.US));

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should make an API request and fail to load an itemList', () => {
    let mockItemList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.loadItemList = jasmine.createSpy('loadItemList').and.returnValue(of(mockItemList));

    // Act
    actions$.next(ItemManagerActions.loadItemListError(mockItemList));
    let result;
    subject.loadFavoriteLists$.subscribe((action) => (result = action));

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.loadItemListError(mockItemList));
  });

  it('should make an API request to save a favoriteList', () => {
    let mockFavoriteList = {
      name: 'list 1',
      industry: DiscriminatorIndustry.Electrical,
      companyId: 'companyId',
    } as FavoriteViewModel;
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFavoriteList = jasmine.createSpy('savedFavoriteList').and.returnValue(of(mockFavoriteList));
    subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);

    // Act
    actions$.next(ItemManagerActions.addFavoriteList(<any>mockFavoriteList));
    let emits = [];
    subject.addFavoriteList$.subscribe((action) => emits.push(action));

    // Assert
    expect(service.saveFavoriteList).toHaveBeenCalledWith(<any>mockFavoriteList);
    expect(emits[0]).toEqual(ItemManagerActions.addFavoriteListSuccess(mockFavoriteList));
  });

  it('should fire an addFavoriteListFailed action with addFavoriteList error', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFavoriteList = jasmine
      .createSpy('saveFavoriteList')
      .and.returnValue(throwError('Add favorite list error'));
    let result;
    subject.addFavoriteList$.subscribe((action) => (result = action));
    let expectedResult = ItemManagerActions.addFavoriteListFailed('translation');

    // Act
    actions$.next(ItemManagerActions.addFavoriteList(new FavoriteViewModel()));

    // Assert
    expect(result).toEqual(expectedResult);
  });

  it('should set the created favoriteList as the currently selected item', () => {
    const featureService: MepFeatureApi = TestBed.inject(MepFeatureApi);
    featureService.region$ = of('');

    let mockFavoriteList = Object.assign({}, { ...mockFolder, id: '1' });
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFavoriteList = jasmine.createSpy('savedFavoriteList').and.returnValue(of(mockFavoriteList));
    subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);

    // Act
    actions$.next(ItemManagerActions.addFavoriteList(<any>mockFavoriteList));
    let emits = [];
    subject.addFavoriteList$.subscribe((action) => emits.push(action));

    // Assert
    expect(emits[1]).toEqual(ItemManagerActions.setSelectedItem('1'));
  });

  it('should make an API request and fail to save a favoriteList', () => {
    let mockFavoriteList = Object.assign({}, mockFolder);
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    service.saveFavoriteList = jasmine.createSpy('savedFavoriteList').and.returnValue(of(mockFavoriteList));

    // Act
    actions$.next(ItemManagerActions.addFavoriteListFailed(mockFavoriteList));
    let result;
    subject.loadFavoriteLists$.subscribe((action) => (result = action));

    // Assert
    expect(result).toBeFalsy(ItemManagerActions.addFavoriteListFailed(mockFavoriteList));
  });

  describe('createCustomItem$', () => {
    it('should make an API request to create a custom action', () => {
      const mockCustomItem = <any>{
        description: 'created',
        id: '123456',
      };

      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.createCustomItem = jasmine.createSpy('createCustomItem').and.returnValue(of(mockCustomItem));

      let result;
      subject.createCustomItem$.subscribe((action) => (result = action));
      // Act
      actions$.next(ItemManagerActions.createCustomItem(mockCustomItem));
      // Assert
      expect(service.createCustomItem).toHaveBeenCalledWith(mockCustomItem);
    });

    it('should dispatch the action createCustomItemSuccess if the item was created succesfully', () => {
      const mockCustomItem = <any>{
        description: 'created',
        id: '123456',
      };

      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.createCustomItem = jasmine.createSpy('createCustomItem').and.returnValue(of(mockCustomItem));

      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      const emits = [];
      subject.createCustomItem$.subscribe((action) => emits.push(action));
      // Act
      actions$.next(ItemManagerActions.createCustomItem(mockCustomItem));

      expect(emits[0]).toEqual(ItemManagerActions.createCustomItemSuccess(mockCustomItem));
    });

    it('should dispatch the action createCustomItemError if creating the item failed', () => {
      const mockCustomItem = <any>{
        description: 'created',
        id: '123456',
      };
      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.createCustomItem = jasmine
        .createSpy('createCustomItem')
        .and.returnValue(throwError('Create custom item error'));
      let result;
      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      subject.createCustomItem$.subscribe((action) => (result = action));
      const expectedResult = ItemManagerActions.createCustomItemError('translation');

      // Act
      actions$.next(ItemManagerActions.createCustomItem(mockCustomItem));

      // Assert
      expect(result).toEqual(expectedResult);
    });
  });

  describe('editCustomItem$', () => {
    it('should make an API request to edit a custom action', () => {
      const mockCustomItem = <any>{
        description: 'edited',
        id: '123456',
      };

      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.updateCustomItem = jasmine.createSpy('updateCustomItem').and.returnValue(of(mockCustomItem));

      let result;
      subject.editCustomItem$.subscribe((action) => (result = action));
      // Act
      actions$.next(ItemManagerActions.editCustomItem(mockCustomItem));
      // Assert
      expect(service.updateCustomItem).toHaveBeenCalledWith(mockCustomItem);
    });

    it('should dispatch the action editCustomItemSuccess if the item was created succesfully', () => {
      const mockCustomItem = <any>{
        description: 'edited',
        id: '123456',
      };

      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.updateCustomItem = jasmine.createSpy('updateCustomItem').and.returnValue(of(mockCustomItem));

      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      const emits = [];
      subject.editCustomItem$.subscribe((action) => emits.push(action));
      // Act
      actions$.next(ItemManagerActions.editCustomItem(mockCustomItem));

      expect(emits[0]).toEqual(ItemManagerActions.editCustomItemSuccess(mockCustomItem));
    });

    it('should dispatch the action editCustomItemError if editing the item failed', () => {
      const mockCustomItem = <any>{
        description: 'edited',
        id: '123456',
      };

      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.updateCustomItem = jasmine
        .createSpy('updateCustomItem')
        .and.returnValue(throwError('Create custom item error'));
      let result;
      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      subject.editCustomItem$.subscribe((action) => (result = action));
      const expectedResult = ItemManagerActions.editCustomItemError('translation');

      // Act
      actions$.next(ItemManagerActions.editCustomItem(mockCustomItem));

      // Assert
      expect(result).toEqual(expectedResult);
    });
  });

  describe('loadMaterialsList$', () => {
    it('should make an API request to get the materials list for the customer and return a list of strings', () => {
      const mockMaterialsList = ['copper', 'steel', 'plastic', 'iron'];
      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.loadMaterialsList = jasmine.createSpy('loadMaterialsList').and.returnValue(of(mockMaterialsList));

      let result;
      subject.loadMaterialsList$.subscribe((action) => (result = action));
      // Act
      actions$.next(ItemManagerActions.loadMaterialsList());
      // Assert
      expect(service.loadMaterialsList).toHaveBeenCalled();
      expect(result).toEqual(ItemManagerActions.loadMaterialsListSuccess(mockMaterialsList));
    });

    it('should dispatch the action loadMaterialsListFailed whenloading materials fails', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.loadMaterialsList = jasmine
        .createSpy('loadMaterialsList')
        .and.returnValue(throwError('load material failed'));

      let result;
      subject.loadMaterialsList$.subscribe((action) => (result = action));

      actions$.next(ItemManagerActions.loadMaterialsList());

      const expectedResult = ItemManagerActions.loadMaterialsListFailed('translation');

      expect(service.loadMaterialsList).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('loadItemTypesList$', () => {
    it('should make an API request to get the ItemTypes list for the customer and return a list of strings', () => {
      const mockItemTypesList = ['Pipe', 'sheet', 'conduit', 'switches'];
      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.loadItemTypesList = jasmine.createSpy('loadItemTypesList').and.returnValue(of(mockItemTypesList));

      let result;
      subject.loadItemTypesList$.subscribe((action) => (result = action));
      // Act
      actions$.next(ItemManagerActions.loadItemTypesList());
      // Assert
      expect(service.loadItemTypesList).toHaveBeenCalled();
      expect(result).toEqual(ItemManagerActions.loadItemTypesListSuccess(mockItemTypesList));
    });

    it('should dispatch the action loadItemTypesListFailed whenloading ItemTypes fails', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.loadItemTypesList = jasmine
        .createSpy('loadItemTypesList')
        .and.returnValue(throwError('load ItemType failed'));

      let result;
      subject.loadItemTypesList$.subscribe((action) => (result = action));

      actions$.next(ItemManagerActions.loadItemTypesList());

      const expectedResult = ItemManagerActions.loadItemTypesListFailed('translation');

      expect(service.loadItemTypesList).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('loadManufacturersList$', () => {
    it('should make an API request to get the Manufacturers list for the customer and return a list of strings', () => {
      const mockManufacturersList = ['Wickes', 'BandQ', 'Bosch', 'Trimble'];
      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      service.loadManufacturersList = jasmine
        .createSpy('loadManufacturersList')
        .and.returnValue(of(mockManufacturersList));

      let result;
      subject.loadManufacturersList$.subscribe((action) => (result = action));
      // Act
      actions$.next(ItemManagerActions.loadManufacturersList());
      // Assert
      expect(service.loadManufacturersList).toHaveBeenCalled();
      expect(result).toEqual(ItemManagerActions.loadManufacturersListSuccess(mockManufacturersList));
    });

    it('should dispatch the action loadManufacturersListFailed when loading Manufacturers fails', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.loadManufacturersList = jasmine
        .createSpy('loadManufacturersList')
        .and.returnValue(throwError('load Manufacturer failed'));

      let result;
      subject.loadManufacturersList$.subscribe((action) => (result = action));

      actions$.next(ItemManagerActions.loadManufacturersList());

      const expectedResult = ItemManagerActions.loadManufacturersListFailed('translation');

      expect(result).toEqual(expectedResult);
    });
  });

  it('should make an API request to get the part list', () => {
    const itemList = 'test123';
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    const mockPartList = of([]);

    let result;

    subject.getPartList$.subscribe((action) => (result = action));

    service.getPartList = jasmine.createSpy('getPartList').and.returnValue(mockPartList);

    actions$.next(ItemManagerActions.getItemListParts(itemList));

    const expected = ItemManagerActions.getItemListPartsSuccess([]);
    expect(result).toEqual(expected);
  });

  it('should make an API request to get the part list and fail', () => {
    const itemList = 'test123';
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    const mockPartList = of([]);

    let result;

    subject.getPartList$.subscribe((action) => (result = action));

    service.getPartList = jasmine.createSpy('getPartList').and.returnValue(throwError('Unable to get the list'));

    actions$.next(ItemManagerActions.getItemListParts(itemList));

    const expected = ItemManagerActions.getItemListPartsError('translation');
    expect(result).toEqual(expected);
  });

  describe('deleteCustomItem$', () => {
    it('should dispatch the action deleteCustomItemSuccess when the item is deleted successfully and clear selection', () => {
      const mockPartId = '1234';
      const mockResponse = of('1234');
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.deleteCustomItem = jasmine.createSpy('deleteCustomItem').and.returnValue(mockResponse);

      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      const emits = [];
      subject.deleteCustomItem$.subscribe((action) => emits.push(action));
      actions$.next(ItemManagerActions.deleteCustomItem(mockPartId));

      expect(emits[0]).toEqual(ItemManagerActions.deleteCustomItemSuccess(mockPartId));
    });

    it('should dispatch the action deleteCustomItemError when deleting an item fails', () => {
      const mockPartId = '1234';
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.deleteCustomItem = jasmine.createSpy('deleteCustomItem').and.returnValue(throwError('delete failed'));

      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      let result;
      subject.deleteCustomItem$.subscribe((action) => (result = action));
      actions$.next(ItemManagerActions.deleteCustomItem(mockPartId));

      const expectedResult = ItemManagerActions.deleteCustomItemError('translation');

      expect(result).toEqual(expectedResult);
    });
  });

  describe('loadFavorite$', () => {
    it('should make an API request to get the favourite for the favourite id specified', () => {
      const mockFavourite = { id: '123456' };
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.loadFavorite = jasmine.createSpy('loadFavorite').and.returnValue(of(mockFavourite));

      let result;
      subject.loadFavorite$.subscribe((action) => (result = action));
      // Act
      actions$.next(ItemManagerActions.loadFavorite('123456'));
      // Assert
      expect(service.loadFavorite).toHaveBeenCalled();
      expect(result).toEqual(ItemManagerActions.loadFavoriteSuccess(<any>mockFavourite));
    });

    it('should dispatch the action loadFavoriteFailed when getting a favorite fails', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.loadFavorite = jasmine.createSpy('loadFavorite').and.returnValue(throwError('load material failed'));

      let result;
      subject.loadFavorite$.subscribe((action) => (result = action));
      actions$.next(ItemManagerActions.loadFavorite('123456'));

      const expectedResult = ItemManagerActions.loadFavoriteFailed('translation');

      expect(service.loadFavorite).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('saveFavoriteListItem$', () => {
    it('should make an API request to save the favourite list item and show a success toast', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      const toastService = TestBed.inject(ToastService);

      spyOn(toastService, 'success');
      spyOn(toastService, 'error');
      const expected = <any>{ sourceId: 'test' };
      service.saveFavoriteItems = jasmine.createSpy('saveFavoriteItems').and.returnValue(of([expected]));

      let result;
      subject.saveFavoriteListItem$.subscribe((action) => (result = action));
      // Act
      actions$.next(
        ItemManagerActions.addFavoriteListItem({
          favoriteId: '123456',
          favoriteListItem: expected,
        })
      );
      // Assert
      expect(service.saveFavoriteItems).toHaveBeenCalled();
      expect(result).toEqual(ItemManagerActions.addFavoriteListItemSuccess(expected));
      expect(toastService.success).toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should dispatch the action saveFavoriteFailed when getting a favorite fails and show a failure toast', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);
      const toastService = TestBed.inject(ToastService);

      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      service.saveFavoriteItems = jasmine
        .createSpy('saveFavoriteItems')
        .and.returnValue(throwError('save item failed'));

      let result;
      subject.saveFavoriteListItem$.subscribe((action) => (result = action));
      actions$.next(
        ItemManagerActions.addFavoriteListItem({
          favoriteId: '123456',
          favoriteListItem: <any>{ sourceId: 'test' },
        })
      );

      const expectedResult = ItemManagerActions.addFavoriteListItemFailed({ message: 'save item failed' });

      expect(service.saveFavoriteItems).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
      expect(toastService.error).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });
  });

  describe('saveSeedData$', () => {
    it('should make an API request to save the the seed data list', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.saveSeedData = jasmine.createSpy('saveSeedData').and.returnValue(of(['123456', '78946']));

      let result;
      subject.saveSeedData$.subscribe((action) => (result = action));
      // Act
      actions$.next(
        ItemManagerActions.saveSeedData(<any>[
          {
            seedId: '123456',
            isSeedData: false,
          },
        ])
      );
      // Assert
      expect(service.saveSeedData).toHaveBeenCalledWith(<any>[
        {
          seedId: '123456',
          isSeedData: false,
        },
      ]);
      expect(result).toEqual(ItemManagerActions.saveSeedDataSuccess(<any>['123456', '78946']));
    });

    it('should dispatch the action saveSeedDataFailed when saving seed data fails', () => {
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.saveSeedData = jasmine.createSpy('saveSeedData').and.returnValue(throwError('save item failed'));

      let result;
      subject.saveSeedData$.subscribe((action) => (result = action));
      // Act
      actions$.next(
        ItemManagerActions.saveSeedData(<any>[
          {
            seedId: '123456',
            isSeedData: false,
          },
        ])
      );

      const expectedResult = ItemManagerActions.saveSeedDataFailed({ message: 'save item failed' });

      expect(service.saveSeedData).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('deleteFavoriteItem$', () => {
    it('should dispatch the action deleteFavoriteItemSuccess when the item is deleted successfully', () => {
      const mockfavoriteId = 'abc123';
      const mockfavoriteItemId = 'def456';
      const mockResponse = of('def456');
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.deleteFavoriteItem = jasmine.createSpy('deleteFavoriteItem').and.returnValue(mockResponse);

      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      let result;
      subject.deleteFavoriteItem$.subscribe((action) => (result = action));
      actions$.next(ItemManagerActions.deleteFavoriteItem(mockfavoriteId, mockfavoriteItemId));

      expect(service.deleteFavoriteItem).toHaveBeenCalled();
      expect(result).toEqual(ItemManagerActions.deleteFavoriteItemSuccess(mockfavoriteItemId));
    });

    it('should dispatch the action deleteFavoriteItemError when deleting an item fails', () => {
      const mockfavoriteId = 'abc123';
      const mockfavoriteItemId = 'def456';
      const service: ItemManagerService = TestBed.inject(ItemManagerService);

      service.deleteFavoriteItem = jasmine.createSpy('deleteFavoriteItem').and.returnValue(throwError('delete failed'));

      subject = <ItemManagerEffects>TestBed.inject(ItemManagerEffects);
      let result;
      subject.deleteFavoriteItem$.subscribe((action) => (result = action));
      actions$.next(ItemManagerActions.deleteFavoriteItem(mockfavoriteId, mockfavoriteItemId));

      expect(result).toEqual(ItemManagerActions.deleteFavoriteItemFailed(null));
    });
  });
});
