import { TestBed } from '@angular/core/testing';
import { ItemManagerService } from './item-manager.service';
import { ItemManagerConfig } from '../config/item-manager.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Discriminator, ItemManagerObject, Origin } from '../models/item-manager.model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';

describe('ItemManagerService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule
    ],
    providers: [
      ItemManagerService,
      { provide: ItemManagerConfig, useValue: {} }
    ]
  }));

  it('should be created', () => {
    const service: ItemManagerService = TestBed.inject(ItemManagerService);
    expect(service).toBeTruthy();
  });

  describe('Load Folder', () => {
    it('should emit the Folder when successfully fetched from API endpoint', () => {
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerFolderURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      const parentId = "1";
      const origin = Origin.ItemManager;
      const discriminator = Discriminator.US;

      subject.loadFolder(parentId, origin, discriminator).subscribe();

      const req = httpTestingController.expectOne(`http://itemmanager.service/${discriminator}/${origin}/${parentId}`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Save Folder', () => {
    it('should emit the added folder', () =>{
      const mockFolder : ItemManagerObject = new ItemManagerObject("US");
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerFolderURI = 'http://itemmanager.service/';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.saveFolder(<any> mockFolder).subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('Edit Folder', () => {
    it('should emit the edited favorite list', () =>{
      const mockFolder : ItemManagerObject = new ItemManagerObject("US");
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerFolderURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.editFolder(mockFolder).subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('Delete Folder', () => {
    it('should emit the deleted favorite list id', () =>{
      const mockFolderId = "1";
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerFolderURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      let result: string = null;

      subject.deleteFolder(mockFolderId).subscribe(res => { result = res;});

      const req = httpTestingController.expectOne(`http://itemmanager.service/${mockFolderId}`);
      req.flush(mockFolderId);

      subject.deleteCustomItem(mockFolderId).subscribe(res => { result = res;});
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual('http://itemmanager.service' + '/' + mockFolderId);

      expect(result).toEqual(mockFolderId);
    });
  });

  describe('Load Item List', () => {
    it('should emit the Item List when successfully fetched from API endpoint', () => {
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerFolderURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      const parentId = "1";
      const origin = Origin.ItemManager;
      const discriminator = Discriminator.US;

      subject.loadItemList(parentId, origin, discriminator).subscribe();

      const req = httpTestingController.expectOne(`http://itemmanager.service/${discriminator}/${origin}/${parentId}`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Load Favorite Lists', () => {
    it('should emit the Favorite Lists when successfully fetched from API endpoint', () => {
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service/favorite';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.loadFavoriteLists().subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/favorite');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Save Favorite Lists', () => {
    it('should emit the added favorite list', () =>{
      let mockFavoriteList : FavoriteViewModel = {id: '100', name: 'favorite-list', industry: DiscriminatorIndustry.Electrical };
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service/itemmanager';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.saveFavoriteList(<any> mockFavoriteList).subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/itemmanager');
      expect(req.request.method).toEqual('POST');
    })
  });

  describe('Create Custom Item', () => {
    it('should call the web service and emit the custom Item', () =>{
      const mockCustomItem = <any>{
        description: "created"
      };

      const returnedItem = <any>{
        description: "created",
        id: "123456"
      };

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service/itemmanager/part';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      const results = [];
      subject.createCustomItem(<any> mockCustomItem).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(config.itemManagerPartURI);
      testRequest.flush(returnedItem);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(returnedItem);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.itemManagerPartURI);
      expect(testRequest.request.body).toEqual(mockCustomItem);

    });

  });

  describe('UpdateCustomItem()', () => {
    it('should call the web service and emit the custom Item', () =>{
      const mockCustomItem = <any>{
        description: "created"
      };

      const returnedItem = <any>{
        description: "created",
        id: "123456"
      };

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service/itemmanager/part';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      const results = [];
      subject.updateCustomItem(<any> mockCustomItem).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(config.itemManagerPartURI);
      testRequest.flush(returnedItem);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(returnedItem);

      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(config.itemManagerPartURI);
      expect(testRequest.request.body).toEqual(mockCustomItem);

    });

  });

  describe('Part List', () => {
    it('should emit the returned part list', () =>{
      const listId = 'list-123';
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.getPartList(listId).subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/itemlistparts/'+ listId);
      expect(req.request.method).toEqual('GET');
    })
  });

  describe('Delete Custom Item', () => {
    it('should call the web service and emit the partId', () =>{
      const mockPartId = "1234";
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service/itemmanager/part';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      let result: string = null;

      subject.deleteCustomItem(mockPartId).subscribe(res => { result = res;});

      let testRequest;
      testRequest = httpTestingController.expectOne(config.itemManagerPartURI + '/'+ mockPartId);
      testRequest.flush(mockPartId);

      subject.deleteCustomItem(mockPartId).subscribe(res => { result = res;});

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(config.itemManagerPartURI + '/' + mockPartId);

      expect(result).toEqual(mockPartId);
    });

  });

  describe('loadMaterialsList', () => {
    it('should call the web service and emit the material list returned', () =>{
      const mockmaterialList = ["copper", "steel", "plastic","iron"];

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service/itemmanager/part';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      const results = [];
      subject.loadMaterialsList().subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(config.itemManagerPartURI + '/materials');
      testRequest.flush(mockmaterialList);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(mockmaterialList);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.itemManagerPartURI + '/materials');

    });
  });

  describe('loaditemTypesList', () => {
    it('should call the web service and emit the itemType list returned', () =>{
      const mockitemTypeList = ["Pipe", "sheet", "conduit","switches"];

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service/itemmanager/part';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      const results = [];
      subject.loadItemTypesList().subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(config.itemManagerPartURI + '/itemtypes');
      testRequest.flush(mockitemTypeList);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(mockitemTypeList);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.itemManagerPartURI + '/itemtypes');

    });
  });

  describe('loadManufacturersList', () => {
    it('should call the web service and emit the Manufacturer list returned', () =>{
      const mockManufacturerList = ["Pipe", "sheet", "conduit","switches"];

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerPartURI = 'http://itemmanager.service/itemmanager/part';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      const results = [];
      subject.loadManufacturersList().subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(config.itemManagerPartURI + '/manufacturers');
      testRequest.flush(mockManufacturerList);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(mockManufacturerList);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.itemManagerPartURI + '/manufacturers');

    });
  });

  describe('checkUserPermission', () => {
    it('should call the web service and emit the whether the user has access to the folder', () =>{
      const folderId = 'folderId';

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.itemManagerFolderURI = 'http://itemmanager.service/itemmanager/folder';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      let result = null;

      subject.checkUserPermission(folderId).subscribe(res => { result = res;});

      const testRequest = httpTestingController.expectOne(config.itemManagerFolderURI + '/checkUserPermission/' + folderId);
      testRequest.flush("true");

      subject.checkUserPermission(folderId).subscribe(res => { result = res;});

      expect(testRequest.request.url).toEqual(config.itemManagerFolderURI + '/checkUserPermission/' + folderId);

      expect(result).toEqual("true");

    });
  });


  describe('Load Favorite', () => {
    it('should emit the Favorite when successfully fetched from the API endpoint', () => {
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.loadFavorite("fav_123").subscribe();

      const req = httpTestingController.expectOne(`http://itemmanager.service/fav_123`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Delete Favorite List', () => {
    it('should emit when the list is deleted', () => {
      const mockFavorite : ItemManagerObject = new ItemManagerObject("US");
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.deleteFavoriteList("123456").subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/123456');
      expect(req.request.method).toEqual('DELETE');
    });
  });

  describe('Save Favorite items', () => {
    it('should emit the added item', () =>{
      const mockFolder : ItemManagerObject = new ItemManagerObject("US");
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.saveFavoriteItems("123456",<any>{id: "listitem", sourceId: "test source"}).subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/123456/items');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('Save Seed Data', () => {
    it('should emit the added item', () =>{
      const mockSeedData = <any>[{id: "123456"}, {name: "test2"}];

      const returnedData = <any>[{id: "123456"}, {id: "97551", name: "test2"}];

      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service/favorites';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);
      const results = [];
      subject.saveSeedData(<any>mockSeedData).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(config.favoriteURI + "/seeddata");
      testRequest.flush(returnedData);

      expect(results[0].length).toEqual(2);
      expect(results[0]).toEqual(returnedData);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.favoriteURI + "/seeddata");
      expect(testRequest.request.body).toEqual(mockSeedData);
    });
  });

  describe('Delete Favorite Item', () => {
    it('should emit when the item is deleted', () => {
      const config: ItemManagerConfig = TestBed.inject(ItemManagerConfig);
      config.favoriteURI = 'http://itemmanager.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: ItemManagerService = TestBed.inject(ItemManagerService);

      subject.deleteFavoriteItem('fave42','faveItem123').subscribe();

      const req = httpTestingController.expectOne('http://itemmanager.service/fave42/items/faveItem123');
      expect(req.request.method).toEqual('DELETE');
    });
  });

});
