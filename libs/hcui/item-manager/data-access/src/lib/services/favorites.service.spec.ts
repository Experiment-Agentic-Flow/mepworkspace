import { TestBed } from '@angular/core/testing';
import { ItemManagerConfig } from '../config/item-manager.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { FavoritesService } from './favorites.service';
import { ItemManagerFacade } from '../+state/item-manager.facade';
import { of } from 'rxjs';

describe('FavoritesService', () => {
  beforeEach(() => {
    const itemManagerFacade = {
      addFavoriteListItem(favoriteId: string, favoriteListItem: any) { },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        FavoritesService,
        { provide: ItemManagerConfig, useValue: {} },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
      ],
    });
  });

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
        providerKey: Catalog.BuildingData,
        data: [{
          fittingEntryID: 'fit_45684',
          longDescription: 'Test long description',
          manufacturerName: 'test manufacturer name',
          catalogNumber: 'cat_78932',
          product: 'test product',
          size: 'test size',
        }],
      };

      const mappedFavoriteItem = {
        sourceId: 'fit_45684',
        source: Catalog.BuildingData,
        sortOrder: 1,
        description: 'Test long description',
        manufacturer: 'test manufacturer name',
        catalogNumber: 'cat_78932',
        itemType: 'test product',
        size: 'test size',
      };

      service.addFavoriteListItemFromContentSearch('123456', searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith(
        '123456',
        jasmine.objectContaining(mappedFavoriteItem)
      );
    });

    it('should create a Favorite item mapping the fields from a assembly search item when the providerkey is Assemblies and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: Catalog.Assemblies,
        data: [{
          assemblyId: 'Assem_45684',
          name: 'Assembly name',
          group: 'Assembly Group',
        }],
      };

      const mappedFavoriteItem = {
        sourceId: 'Assem_45684',
        source: Catalog.Assemblies,
        sortOrder: 1,
        description: 'Assembly name',
        manufacturer: '',
        catalogNumber: '',
        itemType: 'Assembly Group',
        size: '',
      };

      service.addFavoriteListItemFromContentSearch('123456', searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith(
        '123456',
        jasmine.objectContaining(mappedFavoriteItem)
      );
    });

    it('should create a Favorite item mapping the fields from a assembly library search item when the providerkey is Assembly Library and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: Catalog.AssemblyLibrary,
        data: [{
          assemblyId: 'Assem_45684',
          name: 'Assembly name',
          assemblyType: 'Assembly Group',
        }],
      };

      const mappedFavoriteItem = {
        sourceId: 'Assem_45684',
        source: Catalog.AssemblyLibrary,
        sortOrder: 1,
        description: 'Assembly name',
        manufacturer: '',
        catalogNumber: '',
        itemType: 'Assembly Group',
        size: '',
      };

      service.addFavoriteListItemFromContentSearch('123456', searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith(
        '123456',
        jasmine.objectContaining(mappedFavoriteItem)
      );
    });

    it('should create a Favorite item mapping the fields from an item-library search item when the providerkey is item-library and call the facade', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: Catalog.ItemLibrary,
        data: [{
          id: 'fit_45684',
          description: 'Test long description',
          manufacturer: 'test manufacturer name',
          catalogNumber: 'cat_78932',
          sizeString: 'test size',
          itemType: 'test itemType',
        }],
      };

      const mappedFavoriteItem = {
        sourceId: 'fit_45684',
        source: Catalog.ItemLibrary,
        sortOrder: 1,
        description: 'Test long description',
        manufacturer: 'test manufacturer name',
        catalogNumber: 'cat_78932',
        itemType: 'test itemType',
        size: 'test size',
      };

      service.addFavoriteListItemFromContentSearch('123456', searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith(
        '123456',
        jasmine.objectContaining(mappedFavoriteItem)
      );
    });

    it('should create a Favorite item mapping the fields from a discovery search item', () => {
      const service: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.addFavoriteListItem = jasmine.createSpy('addFavoriteListItem');

      const searchItem = {
        providerKey: Catalog.TopazComponent,
        data: [{
          id: 'fit_45684',
          itemDescription: 'Test long description',
          manufacturerName: 'test manufacturer name',
          catalogNumber: 'cat_78932',
          size: 'test size',
          itemType: 'test itemType',
        }],
      };

      const mappedFavoriteItem = {
        sourceId: 'fit_45684',
        source: Catalog.TopazComponent,
        sortOrder: 1,
        description: 'Test long description',
        manufacturer: 'test manufacturer name',
        catalogNumber: 'cat_78932',
        itemType: 'test itemType',
        size: 'test size',
      };

      service.addFavoriteListItemFromContentSearch('123456', searchItem, 1);

      expect(itemManagerFacade.addFavoriteListItem).toHaveBeenCalledWith(
        '123456',
        jasmine.objectContaining(mappedFavoriteItem)
      );
    });
  });
});
