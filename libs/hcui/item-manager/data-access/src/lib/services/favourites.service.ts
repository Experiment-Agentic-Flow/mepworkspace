import { Injectable } from '@angular/core';
import { FavoriteItemViewModel } from '../models/favorite.model';
import { Guid } from 'guid-typescript';
import { ItemManagerFacade } from '../+state/item-manager.facade';
import { FavoriteSource } from '../models/item-manager.model';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  constructor(
    private itemManagerFacade: ItemManagerFacade,
  ) {
  }

  addFavoriteListItemFromContentSearch(favoriteId: string,  searchItem: any, sortOrder: number ) {
    const favoriteListItem = this.createFavoriteListItemFromSearchItem(favoriteId, searchItem, sortOrder)
  }

  createFavoriteListItemFromSearchItem(favoriteId: string, searchItem: any, sortOrder: number ) {
    switch (searchItem.providerKey) {
      case 'building-data':
        this.createBuildingDataFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'item-library':
        this.createItemLibraryFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'luckins-uk':
      case 'luckins-igh':
        this.createLuckinsFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'topaz-electrical-us':
        this.createTopazUsFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'topaz-electrical-ca':
        this.createTopazCaFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
    }
  }

  private createBuildingDataFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number ) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
        id: Guid.create().toString(),
        sourceId: searchItemData.fittingEntryID,
        favoriteSource: FavoriteSource.BuildingData,
        sortOrder: sortOrder,
        description: searchItemData.longDescription,
        manufacturer: searchItemData.manufacturerName,
        catalogNumber: searchItemData.catalogNumber,
        itemType: searchItemData.product,
        size: searchItemData.size,
      }
  
      this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createLuckinsFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
        id: Guid.create().toString(),
        sourceId: searchItemData.tsiItemCode,
        favoriteSource: FavoriteSource.Luckins,
        sortOrder: sortOrder,
        description: searchItemData.description,
        manufacturer: searchItemData.manufacturer,
        catalogNumber: searchItemData.catalogueNumber,
        itemType: "",
        size: searchItemData.size,
      }
  
      this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createTopazUsFavoriteItem(favoriteId: string, searchItemData: any,sortOrder: number ) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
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
  
      this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createTopazCaFavoriteItem(favoriteId: string, searchItemData: any,sortOrder: number ) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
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
  
      this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
   
  }

  private createItemLibraryFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number ) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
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

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }
}