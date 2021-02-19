import { AssembliesSearchService } from './../../../../../content-providers/assemblies/data-access/src/lib/services/assemblies-search.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { filter, map, take } from 'rxjs/operators';
import { EstimateLineItem, Catalog, ContentProvider, AssemblyItemDetails, ContentItem } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchService } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { LogsFacade } from '@hcworkspace/logger';
import { FilterOptions } from '../models/filter-options';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };
  private customItemSubmittedSource = new BehaviorSubject(false);
  private customItemSpinnerSource = new BehaviorSubject(false);

  isCustomItemSubmitted$: Observable<boolean>;
  isCustomItemSpinnerVisible$: Observable<boolean>;

  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private auditTrailLoadService: AuditTrailLoadService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private itemLibrarySearchService: ItemLibrarySearchService,
    private luckinsSearchService: LuckinsSearchService,
    private topazSearchService: TopazSearchService,
    private assembliesSearchService: AssembliesSearchService,
    private logsFacade: LogsFacade,
    private httpClient: HttpClient
  ) {
    this.isCustomItemSubmitted$ = this.customItemSubmittedSource.asObservable();
    this.isCustomItemSpinnerVisible$ = this.customItemSpinnerSource.asObservable();
  }

  createEstimateLineItem(estimateLineItem: EstimateLineItem) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(estimateLineItem));

    return this.httpClient.post(this.takeoffConfig.estimateLineItemURI, formData);
  }

  loadItems(datasource: DataSource, accessToken: string, filterOptions: FilterOptions) {
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, accessToken),
      loadUrl: `${this.takeoffConfig.estimateLineItemURI}/records`,
      deleteUrl: `${this.takeoffConfig.estimateLineItemURI}/records`,
      insertUrl: `${this.takeoffConfig.estimateLineItemURI}`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = AspNetData.createStore(options);
    const loadFunction = this.auditTrailLoadService.getLoadFunction();

    if (loadFunction !== undefined) {
      store.load = loadFunction;
    }

    datasource = new DataSource({
      store: store,
      filter: this.buildFilter(filterOptions),
      reshapeOnPush: true,
      postProcess: (data) => this.mapWbsTags(data),
    });

    return datasource;
  }

  updateCustomItemSubmittedSource(shouldClearForm: boolean) {
    this.customItemSubmittedSource.next(shouldClearForm);
  }

  updateCustomItemSpinnerSource(showSpinner: boolean) {
    this.customItemSpinnerSource.next(showSpinner);
  }

  createEstimateLineItemFromCatalog(
    itemId: string,
    estimateId: string,
    contentProvider: ContentProvider,
  ) {
    switch (contentProvider.providerKey) {
      case 'assemblies':
        this.createAssemblyItems(itemId, estimateId, contentProvider);
        break;
      case 'building-data':
        this.createBuildingDataItem(itemId, estimateId);
        break;
      case 'item-library':
        this.createItemLibraryItem(itemId, estimateId);
        break;
      case 'luckins-uk':
      case 'luckins-igh':
        this.createLuckinsItem(itemId, estimateId);
        break;
      case 'topaz-electrical-us':
      case 'topaz-electrical-ca':
        this.createTopazItem(itemId, estimateId);
        break;
      default:
        contentProvider
          .getContentDetails(itemId)
          .subscribe(contentItem => {
            const estimateLineItem: EstimateLineItem = {
              id: undefined,
              itemId: contentItem.itemId,
              itemDescription: contentItem.itemDescription,
              catalog: contentItem.catalog,
              discountMultiplier: 1,
              estimateId: estimateId,
              itemType: contentItem.itemType,
              labor: contentItem.laborHours,
              laborTotal: 0,
              manufacturer: contentItem.manufacturerName,
              unitPrice: contentItem.unitPrice,
              catalogNumber: undefined,
              material: contentItem.materialName,
              netPrice: 0,
              priceLaborUnit: contentItem.priceLaborUnit,
              priceLaborUnitDisplayValue: contentItem.priceLaborUnitMeasure,
              sizeString: contentItem.size,
              sizes: [],
              priceTotal: 0,
              quantity: 0,
              wbsMetadata: undefined,
            };

            this.estimateTakeoffFacade.setSelectedEstimateLineItem(estimateLineItem);
          });
        break;
    }
  }

  createAssemblyItems(assemblyId: string, estimateId: string, contentProvider: ContentProvider) {
    return this.assembliesSearchService.getAssemblyDetails(assemblyId).subscribe(assemblySectionData=> {
      const estimateLineItem: EstimateLineItem = {
        id: undefined,
        assemblyItems: assemblySectionData.items,
        itemId: assemblySectionData.assemblyId,
        itemDescription: '',
        catalog: Catalog.Assemblies,
        discountMultiplier: 1,
        estimateId: estimateId,
        itemType: null,
        labor: null,
        laborTotal: 0,
        manufacturer: null,
        unitPrice: null,
        catalogNumber: undefined,
        material: null,
        netPrice: 0,
        priceLaborUnit: null,
        priceLaborUnitDisplayValue: null,
        sizeString: null,
        sizes: [],
        priceTotal: 0,
        quantity: 0,
        wbsMetadata: undefined
      };
      this.estimateTakeoffFacade.setSelectedEstimateLineItem(estimateLineItem);
    });
  }

  createLuckinsItemWithPrice(item: EstimateLineItem): Observable<EstimateLineItem> {
    return this.luckinsSearchService.getItemPrice(item.itemType).pipe(
      map((priceViewModel) => {
        item.unitPrice = priceViewModel.price;

        return item;
      })
    );
  }

  //  Method added in order to get the value of datasource dynamic property and store it in another property, `mepWbsTags`.
  // `mepWbsTags` is used to diplay the data in the template as a keyvalue pair.
  private mapWbsTags(data: any) {
    data.map((item: any) => {
      const mepWbsTags: any = {};
      Object.keys(item).map((key) => {
        if (key.startsWith('mepwbsbase')) {
          mepWbsTags[key] = item[key];
        }
      });
      item.mepWbsTags = mepWbsTags;
    });
    return data;
  }

  private createBuildingDataItem(itemId: string, estimateId: string) {
    //TODO: HON-7145
    return undefined;
  }

  private createItemLibraryItem(itemId: string, estimateId: string) {
    this.itemLibrarySearchService
      .getItemDetails(itemId)
      .pipe(
        filter((details) => !!details),
        map((itemLibraryItem) => {
          const item = <EstimateLineItem>{
            id: null,
            catalog: Catalog.Custom,
            catalogNumber: itemLibraryItem.catalogNumber,
            discountMultiplier: 1,
            estimateId: estimateId,
            itemId: itemId,
            itemDescription: itemLibraryItem.description,
            itemType: itemLibraryItem.itemType,
            labor: itemLibraryItem.labor,
            laborTotal: 0,
            manufacturer: itemLibraryItem.manufacturer,
            material: itemLibraryItem.material,
            netPrice: 0,
            priceTotal: 0,
            priceLaborUnit: 0,
            priceLaborUnitDisplayValue: itemLibraryItem.pricePer,
            sizeString: itemLibraryItem.sizeString,
            sizes: [],
            unitPrice: itemLibraryItem.price,
            quantity: 0,
          };

          const numericPriceLaborUnit = parseFloat(itemLibraryItem.pricePer);
          if (numericPriceLaborUnit) {
            item.priceLaborUnit = numericPriceLaborUnit;
          }

          return item;
        })
      )
      .subscribe((item) => {
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(item);
      });
  }

  private createLuckinsItem(itemId: string, estimateId: string) {
    this.luckinsSearchService
      .getItemDetails(itemId)
      .pipe(
        filter((details) => !!details),
        map((luckinsFitting) => {
          const item = <EstimateLineItem>{
            id: null,
            catalog: Catalog.Luckins,
            catalogNumber: luckinsFitting.basicDetails.catalogueNumber,
            discountMultiplier: 1,
            estimateId: estimateId,
            itemId: itemId,
            itemDescription: luckinsFitting.basicDetails.shortDescription,
            itemType: luckinsFitting.tsiItemCode,
            labor: luckinsFitting.basicDetails.installationTime,
            laborTotal: 0,
            manufacturer: luckinsFitting.manufacturerName,
            material: luckinsFitting.materialName,
            netPrice: 0,
            priceTotal: 0,
            priceLaborUnit: luckinsFitting.sizes[0]?.priceQuantity,
            priceLaborUnitDisplayValue: `${luckinsFitting.sizes[0]?.priceQuantity} ${luckinsFitting.sizes[0]?.priceUnit}`,
            sizeString: luckinsFitting.sizesString[0],
            sizes: [],
            unitPrice: 0,
            quantity: 0,
          };

          return item;
        })
      )
      .subscribe((item) => {
        this.estimateTakeoffFacade.fetchLuckinsItemPrice(item);
      });
  }

  private createTopazItem(itemId: string, estimateId: string) {
    this.topazSearchService
      .getItemDetails(itemId)
      .pipe(
        filter((details) => !!details),
        map((topazFitting) => {
          const item = <EstimateLineItem>{
            id: null,
            catalog: Catalog.Topaz,
            catalogNumber: topazFitting.usCatalogueNumber,
            discountMultiplier: 1,
            estimateId: estimateId,
            itemId: itemId,
            itemDescription: topazFitting.longDescription,
            itemType: topazFitting.itemType,
            labor: 0,
            laborTotal: 0,
            manufacturer: topazFitting.manufacturerName,
            material: topazFitting.materialName,
            netPrice: 0,
            priceTotal: 0,
            priceLaborUnit: 0,
            priceLaborUnitDisplayValue: topazFitting.laborUnit,
            sizeString: topazFitting.size,
            sizes: [],
            unitPrice: topazFitting.usPrice,
            quantity: 0,
          };

          const numericPriceLaborUnit = parseFloat(topazFitting.pricePerUnit);
          if (numericPriceLaborUnit) {
            item.priceLaborUnit = numericPriceLaborUnit;
          }

          const numericLabor = parseFloat(topazFitting.trimbleLabor);
          if (numericLabor) {
            item.labor = numericLabor;
          }

          return item;
        })
      )
      .subscribe((item) => {
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(item);
      });
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
    this.updateCustomItemSubmittedSource(false);
    this.updateCustomItemSpinnerSource(false);
  }

  private onBeforeSend(method: any, options: any, accessToken: string): any {
    options.headers = {
      Authorization: accessToken,
    };
    return options;
  }

  private buildFilter(filterOptions: FilterOptions) {
    const filter = [['estimateId', '=', filterOptions.estimateId]];
    if (filterOptions.catalog) {
      filter.push(['catalog', '=', filterOptions.catalog]);
    }
    return filter;
  }
}
