import { TestBed } from '@angular/core/testing';
import { ItemManagerService } from './item-manager.service';
import { ItemManagerConfig } from '../config/item-manager.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Discriminator, ItemManagerObject, Origin } from '../models/item-manager.model';
import { DiscriminatorIndustry, FavoriteSource } from '@hcworkspace/data-models/estimate-models';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';
import { FavoritesService } from './favorites.service';
import { ItemManagerFacade } from '../+state/item-manager.facade';
import { itemManagerReducer } from '../+state/item-manager.reducer';

describe('FavoritesService', () => {
  const itemManagerFacade = {
    addFavoriteListItem(favoriteId: string, favoriteListItem: any) {}
  };

  beforeEach(() => TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule
    ],
    providers: [
      FavoritesService,
      { provide: ItemManagerConfig, useValue: {} },
      { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
    ]
  }));

  it('should be created', () => {
    const service: FavoritesService = TestBed.inject(FavoritesService);
    expect(service).toBeTruthy();
  });

  describe('addFavoriteListItemFromContentSearch', () => {
    it('should create a Favorite item mapping the fields from a building data search item when the providerkey is building data and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "building-data",
        data: {
          fittingEntryID: "fit_45684",      
          longDescription: "Test long description",
          manufacturerName: "test manufacturer name",
          catalogNumber: "cat_78932",
          product: "test product",
          size: "test size"
        }
      }

      const mappedFavoriteItem = {
        sourceId: "fit_45684",   
        source: FavoriteSource.BuildingData,
        sortOrder: 1,
        description: "Test long description",
        manufacturer: "test manufacturer name",
        catalogNumber:"cat_78932",
        itemType: "test product",
        size: "test size"
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });

    it('should create a Favorite item mapping the fields from a luckins search item when the providerkey is luckins-uk and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "luckins-uk",
        data: {
          tsiItemCode: "fit_45684",
          description: "Test long description",
          manufacturer: "test manufacturer name",
          catalogueNumber: "cat_78932",
          size: "test size"
        }
      }

      const mappedFavoriteItem = {
        sourceId: "fit_45684",   
        source: FavoriteSource.Luckins,
        sortOrder: 1,
        description: "Test long description",
        manufacturer: "test manufacturer name",
        catalogNumber:"cat_78932",
        itemType: "",
        size: "test size"
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });

    it('should create a Favorite item mapping the fields from a luckins search item when the providerkey is luckins-igh and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "luckins-igh",
        data: {
          tsiItemCode: "fit_45684",
          description: "Test long description",
          manufacturer: "test manufacturer name",
          catalogueNumber: "cat_78932",
          size: "test size"
        }
      }

      const mappedFavoriteItem = {
        sourceId: "fit_45684",   
        source: FavoriteSource.Luckins,
        sortOrder: 1,
        description: "Test long description",
        manufacturer: "test manufacturer name",
        catalogNumber:"cat_78932",
        itemType: "",
        size: "test size"
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });

    it('should create a Favorite item mapping the fields from a topaz search item when the providerkey is topaz-electrical-us and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "topaz-electrical-us",
        data: {
          fittingEntryID: "fit_45684",
          longDescription: "Test long description",
          manufacturerName: "test manufacturer name",
          usCatalogueNumber: "cat_78932",
          size: "test size",
          itemType: "test itemType",
        }
      }

      const mappedFavoriteItem = {
        sourceId: "fit_45684",   
        source: FavoriteSource.Topaz,
        sortOrder: 1,
        description: "Test long description",
        manufacturer: "test manufacturer name",
        catalogNumber:"cat_78932",
        itemType: "test itemType",
        size: "test size"
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });

    it('should create a Favorite item mapping the fields from a assembly search item when the providerkey is Assemblies and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "assemblies",
        data: {
          assemblyId: "Assem_45684",
          name: "Assembly name", 
          group: "Assembly Group"                   
        }
      }

      const mappedFavoriteItem = {
        sourceId: "Assem_45684",   
        source: FavoriteSource.Assemblies,
        sortOrder: 1,
        description: "Assembly name",
        manufacturer: "",
        catalogNumber:"",
        itemType: "Assembly Group",
        size: ""
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });

    it('should create a Favorite item mapping the fields from a topaz search item when the providerkey is topaz-electrical-ca and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "topaz-electrical-ca",
        data: {
          fittingEntryID: "fit_45684",
          longDescription: "Test long description",
          manufacturerName: "test manufacturer name",
          canCatalogueNumber: "cat_78932",
          size: "test size",
          itemType: "test itemType",
        }
      }

      const mappedFavoriteItem = {
        sourceId: "fit_45684",   
        source: FavoriteSource.Topaz,
        sortOrder: 1,
        description: "Test long description",
        manufacturer: "test manufacturer name",
        catalogNumber:"cat_78932",
        itemType: "test itemType",
        size: "test size"
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });

    it('should create a Favorite item mapping the fields from an item-library search item when the providerkey is item-library and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: "item-library",
        data: {
          id: "fit_45684",
          description: "Test long description",
          manufacturer: "test manufacturer name",
          catalogNumber: "cat_78932",
          sizeString: "test size",
          itemType: "test itemType",
        }
      }

      const mappedFavoriteItem = {
        sourceId: "fit_45684",   
        source: FavoriteSource.MyContent,
        sortOrder: 1,
        description: "Test long description",
        manufacturer: "test manufacturer name",
        catalogNumber:"cat_78932",
        itemType: "test itemType",
        size: "test size"
      }

      service.addFavoriteListItemFromContentSearch("123456",searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith("123456",  jasmine.objectContaining(mappedFavoriteItem));
    });
  });
});
