import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { FavoriteItemViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ItemManagerFacade } from '../+state/item-manager.facade';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {

  constructor(private itemManagerFacade: ItemManagerFacade) {

  }

  addFavoriteListItemFromContentSearch(favoriteId: string, searchItem: any, sortOrder: number) {
    this.createFavoriteListItemFromSearchItem(favoriteId, searchItem, sortOrder);
  }

  createFavoriteListItemFromSearchItem(favoriteId: string, searchItem: any, sortOrder: number) {
    switch (searchItem.providerKey) {
      case Catalog.BuildingData:
        this.createBuildingDataFavoriteItem(favoriteId, searchItem.data[0], sortOrder);
        break;
      case Catalog.ItemLibrary:
        this.createItemLibraryFavoriteItem(favoriteId, searchItem.data[0], sortOrder);
        break;
      case Catalog.Assemblies:
        this.createAssembliesFavoriteItem(favoriteId, searchItem.data[0], sortOrder);
        break;
      case Catalog.TopazComponent:
        this.createDiscoveryFavoriteItem(favoriteId, searchItem.data[0], sortOrder);
        break;
      case Catalog.AssemblyLibrary:
        this.createAssemblyLibraryFavoriteItem(favoriteId, searchItem.data[0], sortOrder);
        break;
    }
  }

  private createBuildingDataFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.fittingEntryID,
      source: Catalog.BuildingData,
      sortOrder: sortOrder,
      description: searchItemData.longDescription,
      manufacturer: searchItemData.manufacturerName,
      catalogNumber: searchItemData.catalogNumber,
      itemType: searchItemData.product,
      size: searchItemData.size,
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createItemLibraryFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.id,
      source: Catalog.ItemLibrary,
      sortOrder: sortOrder,
      description: searchItemData.description,
      manufacturer: searchItemData.manufacturer,
      catalogNumber: searchItemData.catalogNumber,
      itemType: searchItemData.itemType,
      size: searchItemData.sizeString,
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createAssembliesFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.assemblyId,
      source: Catalog.Assemblies,
      sortOrder: sortOrder,
      description: searchItemData.name,
      manufacturer: '',
      catalogNumber: '',
      itemType: searchItemData.group,
      size: '',
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createAssemblyLibraryFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.assemblyId,
      source: Catalog.AssemblyLibrary,
      sortOrder: sortOrder,
      description: searchItemData.name,
      manufacturer: '',
      catalogNumber: '',
      itemType: searchItemData.assemblyType,
      size: '',
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createDiscoveryFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.id,
      source: Catalog.TopazComponent,
      sortOrder: sortOrder,
      description: searchItemData.itemDescription,
      manufacturer: searchItemData.manufacturerName,
      catalogNumber: searchItemData.catalogNumber,
      itemType: searchItemData.itemType,
      size: searchItemData.size,
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }
}
