import { Injectable } from '@angular/core';
import { FavoriteItemViewModel } from '../models/favorite.model';
import { Guid } from 'guid-typescript';
import { ItemManagerFacade } from '../+state/item-manager.facade';
import { FavoriteSource } from '../models/item-manager.model';

@Injectable({
  providedIn: 'root'
})
export class FavouritesService {
  constructor(
    private itemManagerFacade: ItemManagerFacade,
  ) {
  }

  addFavouriteListItemFromContentSearch(favouriteId: string,  searchItem: any, sortOrder: number ) {
    const favouriteListItem = this.createFavouriteListItemFromSearchItem(favouriteId, searchItem, sortOrder)
  }

  createFavouriteListItemFromSearchItem(favouriteId: string, searchItem: any, sortOrder: number ) {
    switch (searchItem.providerKey) {
      case 'building-data':
        this.createBuildingDataFavouriteItem(favouriteId, searchItem.data, sortOrder);
        break;
      case 'item-library':
        this.createItemLibraryFavouriteItem(favouriteId, searchItem.data, sortOrder);
        break;
      case 'luckins-uk':
      case 'luckins-igh':
        this.createLuckinsFavouriteItem(favouriteId, searchItem.data, sortOrder);
        break;
      case 'topaz-electrical-us':
        this.createTopazUsFavouriteItem(favouriteId, searchItem.data, sortOrder);
        break;
      case 'topaz-electrical-ca':
        this.createTopazCaFavouriteItem(favouriteId, searchItem.data, sortOrder);
        break;
    }
  }

  private createBuildingDataFavouriteItem(favouriteId: string, searchItemData: any, sortOrder: number ) {
    const favouriteListItem: FavoriteItemViewModel = <any>{
        id: Guid.create().toString(),
        sourceId: searchItemData.fittingEntryID,
        favoriteSource: FavoriteSource.Topaz,
        sortOrder: sortOrder,
        description: searchItemData.longDescription,
        manufacturer: searchItemData.manufacturer,
        catalogNumber: searchItemData.catalogNumber,
        itemType: searchItemData.itemType,
        size: searchItemData.sizeString,
      }
  
      this.itemManagerFacade.addFavouriteListItem(favouriteId, favouriteListItem);
  }

  private createLuckinsFavouriteItem(favouriteId: string, searchItemData: any, sortOrder: number) {
    const favouriteListItem: FavoriteItemViewModel = <any>{
        id: Guid.create().toString(),
        sourceId: searchItemData.id,
        favoriteSource: FavoriteSource.MyContent,
        sortOrder: sortOrder,
        description: searchItemData.description,
        manufacturer: searchItemData.manufacturer,
        catalogNumber: searchItemData.catalogNumber,
        itemType: searchItemData.itemType,
        size: searchItemData.sizeString,
      }
  
      this.itemManagerFacade.addFavouriteListItem(favouriteId, favouriteListItem);
  }

  private createTopazUsFavouriteItem(favouriteId: string, searchItemData: any,sortOrder: number ) {
    const favouriteListItem: FavoriteItemViewModel = <any>{
        id: Guid.create().toString(),
        sourceId: searchItemData.fittingEntryID,
        favoriteSource: FavoriteSource.Topaz,
        sortOrder: sortOrder,
        description: searchItemData.longDescription,
        manufacturer: searchItemData.manufacturerName,
        catalogNumber: searchItemData.usCatalogueNumber,
        itemType: searchItemData.itemType,
        size: searchItemData.size,
      }
  
      this.itemManagerFacade.addFavouriteListItem(favouriteId, favouriteListItem);
  }

  private createTopazCaFavouriteItem(favouriteId: string, searchItemData: any,sortOrder: number ) {
    const favouriteListItem: FavoriteItemViewModel = <any>{
        id: Guid.create().toString(),
        sourceId: searchItemData.fittingEntryID,
        favoriteSource: FavoriteSource.Topaz,
        sortOrder: sortOrder,
        description: searchItemData.longDescription,
        manufacturer: searchItemData.manufacturerName,
        catalogNumber: searchItemData.canCatalogueNumber,
        itemType: searchItemData.itemType,
        size: searchItemData.size,
      }
  
      this.itemManagerFacade.addFavouriteListItem(favouriteId, favouriteListItem);
   
  }

  private createItemLibraryFavouriteItem(favouriteId: string, searchItemData: any, sortOrder: number ) {
    const favouriteListItem: FavoriteItemViewModel = <any>{
      id: Guid.create().toString(),
      sourceId: searchItemData.id,
      favoriteSource: FavoriteSource.MyContent,
      sortOrder: sortOrder,
      description: searchItemData.description,
      manufacturer: searchItemData.manufacturer,
      catalogNumber: searchItemData.catalogNumber,
      itemType: searchItemData.itemType,
      size: searchItemData.sizeString,
    }

    this.itemManagerFacade.addFavouriteListItem(favouriteId, favouriteListItem);
  }
}