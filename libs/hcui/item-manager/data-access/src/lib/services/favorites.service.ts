import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { FavoriteItemViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ItemManagerFacade } from '../+state/item-manager.facade';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  constructor(private itemManagerFacade: ItemManagerFacade, private stateService: StateService) {}

  addFavoriteListItemFromContentSearch(favoriteId: string, searchItem: any, sortOrder: number) {
    this.createFavoriteListItemFromSearchItem(favoriteId, searchItem, sortOrder);
  }

  createFavoriteListItemFromSearchItem(favoriteId: string, searchItem: any, sortOrder: number) {
    switch (searchItem.providerKey) {
      case 'building-data':
        this.createBuildingDataFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'item-library':
        this.createItemLibraryFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'luckins-uk':
        this.createLuckinsUkFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'luckins-igh':
        this.createLuckinsIGHFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'topaz-electrical-us':
        this.createTopazUsFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'topaz-electrical-ca':
        this.createTopazCaFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'assemblies':
        this.createAssembliesFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'discovery-na-electrical':
        this.createDiscoveryNAElectricalFavoriteItem(favoriteId, searchItem.data, sortOrder);
        break;
      case 'assembly-library':
        this.createAssemblyLibraryFavoriteItem(favoriteId, searchItem.data, sortOrder);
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

  private createLuckinsUkFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    this.stateService.getLuckinsItemDetails(searchItemData.tsiItemCode).subscribe((luckinsFitting: any) => {
      const favoriteListItem: FavoriteItemViewModel = <any>{
        sourceId: searchItemData.tsiItemCode,
        source: Catalog.Luckins,
        sortOrder: sortOrder,
        description: searchItemData.description,
        manufacturer: searchItemData.manufacturer,
        catalogNumber: searchItemData.catalogueNumber,
        itemType: luckinsFitting.basicDetails.product,
        size: searchItemData.size,
      };
      this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
    });
  }

  private createLuckinsIGHFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.tsiItemCode,
      source: Catalog.LuckinsIGH,
      sortOrder: sortOrder,
      description: searchItemData.description,
      manufacturer: searchItemData.manufacturer,
      catalogNumber: searchItemData.catalogueNumber,
      itemType: '',
      size: searchItemData.size,
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createTopazUsFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.fittingEntryID,
      source: Catalog.TopazNaElectrical,
      sortOrder: sortOrder,
      description: searchItemData.longDescription,
      manufacturer: searchItemData.manufacturerName,
      catalogNumber: searchItemData.usCatalogueNumber,
      itemType: searchItemData.itemType,
      size: searchItemData.size,
    };

    this.itemManagerFacade.addFavoriteListItem(favoriteId, favoriteListItem);
  }

  private createTopazCaFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.fittingEntryID,
      source: Catalog.TopazNaElectrical,
      sortOrder: sortOrder,
      description: searchItemData.longDescription,
      manufacturer: searchItemData.manufacturerName,
      catalogNumber: searchItemData.canCatalogueNumber,
      itemType: searchItemData.itemType,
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

  private createDiscoveryNAElectricalFavoriteItem(favoriteId: string, searchItemData: any, sortOrder: number) {
    const favoriteListItem: FavoriteItemViewModel = <any>{
      sourceId: searchItemData.id,
      source: Catalog.TopazNaElectrical,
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
