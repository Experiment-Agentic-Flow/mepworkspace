/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import { forkJoin, Observable, of } from 'rxjs';
import { concatMap, map, mergeMap, switchMap } from 'rxjs/operators';
import { ProductLine } from '../..';
import { Dimension } from '../dimension';
import { EType } from '../enums/eType';
import { ViewBodyFilter } from '../models/body-filter-property';
import { ComponentBodyFilter } from '../models/component-filter-property';
import { FileResponse } from '../models/file-response';
import { FilterResponse } from '../models/filters-response';
import { Manufacturer } from '../models/manufacturer';
import { PropertyConstants } from '../util/property-constants';
import { ServiceHelper } from '../util/service-helpers';
import { IContentService } from './content-service.interface';

@Injectable({
  providedIn: 'root',
})
export class ContentService implements IContentService {
  private static viewId: string;
  private readonly stringEmpty = '';
  private readonly noPropValue = '-';

  constructor(private helpers: ServiceHelper) {}

  // hardcoded data
  readonly listOFDimensions: Record<string, string[]> = {
    width1Description: ['100', '200', '300'],
    height1Description: ['100', '200', '300'],
  };
  // hardcoded data
  readonly listOFDimensionsConnectionTypes: Record<string, string> = {
    connectionType1: '0',
  };
  // hardcoded data
  readonly listOFDimensionCategroyData: Record<string, string>[] = [
    {
      type: 'Aluminium',
      material: 'Aluminium',
      subcategory: 'Standard',
    },
    {
      type: 'Galvanized Steel',
      material: 'Galvanized Steel',
      subcategory: 'Standard',
    },
  ];

  // hardcoded data
  readonly listOFDimensionsBend: Record<string, string[]> = {
    width1Description: ['100', '200', '300'],
    height1Description: ['100', '200', '300'],
    width2Description: ['100', '200', '300'],
    height2Description: ['100', '200', '300'],
  };
  // hardcoded data
  readonly listOFDimensionsBendConnectionTypes: Record<string, string> = {
    connectionType1: '0',
    connectionType2: '0',
  };
  // hardcoded data
  readonly listOFDimensionBendData: Record<string, string>[] = [
    {
      type: '15',
      angle: '15',
      subcategory: 'Flowing',
    },
    {
      type: '30',
      angle: '30',
      subcategory: 'Flowing',
    },
    {
      type: '15 InsideSharp',
      angle: '15',
      subcategory: 'SharpInside',
    },
    {
      type: '15 Sharp',
      angle: '15',
      subcategory: 'Sharp',
    },
  ];

  // hardcoded data
  readonly listOFDimensionsTee: Record<string, string[]> = {
    width1Description: ['100', '200', '300'],
    height1Description: ['100', '200', '300'],
    width2Description: ['100', '200', '300'],
    height2Description: ['100', '200', '300'],
    width3Description: ['100', '200', '300'],
    height3Description: ['100', '200', '300'],
  };
  // hardcoded data
  readonly listOFDimensionsTeeConnectionTypes: Record<string, string> = {
    connectionType1: '0',
    connectionType2: '0',
    connectionType3: '0',
  };
  // hardcoded data
  readonly listOFDimensionTeeData: Record<string, string>[] = [
    {
      type: 'T piece 45',
      angle: '45',
      subcategory: 'Sharp',
    },
    {
      type: 'T piece 90',
      angle: '90',
      subcategory: 'Sharp',
    },
  ];

  readonly listUnspecifiedElems: Dimension = {
    openings: this.listOFDimensions,
    categoryData: this.listOFDimensionCategroyData,
    connectionTypes: this.listOFDimensionsConnectionTypes,
  };

  /**
   *
   * Gets filtered manufacturers by discipline and fitting with their coresponding productlines
   * @param discipline:string
   * @param fittings:string
   * @returns manufacturers
   */
  getManufacturersAndProductLines(
    discipline: string,
    fitting: string,
    isBatchChanges: boolean
  ): Observable<Manufacturer[]> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };
    const fittingsFilter: ViewBodyFilter = {
      property:
        fitting.toLocaleLowerCase() === 'saddle' || isBatchChanges
          ? PropertyConstants.ProductType
          : PropertyConstants.ProductClass,
      // values: [fitting],
      values: this.helpers.isNotProdutionFF && fitting == 'pipe' ? ['pipe', 'Duct Round'] : [fitting],
    };
    let manufacturersList = [];
    return this.getProductClassifications(
      PropertyConstants.ManufacturerName,
      this.helpers.isNotProdutionFF ? [/*disciplineFilter,*/ fittingsFilter] : [disciplineFilter, fittingsFilter]
    ).pipe(
      map((data) => (data as any)?.classifications.items),
      mergeMap((manufacturers) => {
        if (!manufacturers) {
          return of([]);
        }
        const requests = [];
        manufacturersList = manufacturers;
        manufacturers.forEach((manufacturer) => {
          requests.push(
            this.getProductClassifications(
              PropertyConstants.ProductLine,
              this.helpers.isNotProdutionFF
                ? [
                    // disciplineFilter,
                    fittingsFilter,
                    { property: PropertyConstants.ManufacturerName, values: [manufacturer] },
                  ]
                : [
                    disciplineFilter,
                    fittingsFilter,
                    { property: PropertyConstants.ManufacturerName, values: [manufacturer] },
                  ]
            )
          );
        });
        return forkJoin(requests);
      }),
      map((productLines): Manufacturer[] => {
        const list: Manufacturer[] = [];
        productLines.forEach((productLine, index) => {
          const productLineNames = (productLine as any).classifications.items;
          list.push({
            id: manufacturersList[index],
            name: manufacturersList[index],
            categories: new Set<string>(),
            disabled: false,
            productLineList: productLineNames.map(
              (name): ProductLine => ({ id: name + '-id', name, manufacturerId: manufacturersList[index] })
              //the id should include the name but shouldn't be the same as the name
            ),
          });
        });
        return list;
      })
    );
  }

  /**
   * Get the components for Es based on the filters
   * @param fitting
   * @param discipline
   * @param shape
   * @param productLine
   */
  getCollectionList(
    fitting: string,
    discipline: string,
    shape: string,
    productLine: string,
    isBatchChanges: boolean
  ): Observable<any> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };
    const fittingsFilter: ViewBodyFilter = {
      property:
        fitting.toLocaleLowerCase() === 'saddle' || isBatchChanges
          ? PropertyConstants.ProductType
          : PropertyConstants.ProductClass,
      // values: [fitting],
      values: this.helpers.isNotProdutionFF && fitting == 'pipe' ? ['pipe', 'Duct Round'] : [fitting],
    };
    const productLineFilter: ViewBodyFilter = {
      property: PropertyConstants.ProductLine,
      values: [productLine],
    };
    let bodyFilters = this.helpers.isNotProdutionFF
      ? [/*disciplineFilter,*/ fittingsFilter, productLineFilter]
      : [disciplineFilter, fittingsFilter, productLineFilter];
    return this.getAllComponents(bodyFilters).pipe(
      map((data) => {
        if (fitting.toLocaleUpperCase() === 'TEE') {
          return data.filter((item) => !item.product.type.toLocaleLowerCase().includes('saddle'));
        }
        return data;
      })
    );
  }

  /**
   * Get the component based on trimble id
   * @param id component id
   * @returns
   */
  getProductById(id: string): Observable<any> {
    return this.helpers.httpGet(this.helpers.getComponentUrl(id));
  }

  getProductLineById(id: string): Observable<any> {
    return of(id);
  }

  getManufacturerById(id: string): Observable<any> {
    return of(id);
  }

  /**
   * Get all components based on the viewFilters
   * @param viewBodyFilters
   */
  getAllComponents(viewBodyFilters: ViewBodyFilter[]) {
    return this.getView(viewBodyFilters).pipe(
      concatMap((result) => {
        ContentService.viewId = result.viewId;
        const requests: Observable<any>[] = [];
        const numberOfRequests = Math.ceil(result.itemCount / 100);
        for (let i = 1; i <= numberOfRequests; i++) {
          requests.push(this.helpers.httpGet(this.helpers.getComponentsUrl(result.viewId, i)));
        }
        const numberOfConcurrentRequests = 10;
        return this.helpers.getBatchData(this.helpers.batchGetJoinedRequests(requests, numberOfConcurrentRequests));
      })
    );
  }

  /**
   * Get all components based on the viewFilters
   * @param viewBodyFilters
   */
  getAllSearchComponents(searchValue: string, viewBodyFilters: ViewBodyFilter[]): Observable<any> {
    const providerBodyFilter: ViewBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };
    const componentGroupFilter: ViewBodyFilter = {
      property: PropertyConstants.ComponentGroup,
      values: ['Accessories', 'Electrical Equipment', 'Hangers', 'Mechanical Equipment', 'Valves'],
    };
    const bodyParameters = this.helpers.createSearchBodyParameters(searchValue, [
      ...viewBodyFilters,
      providerBodyFilter,
      componentGroupFilter,
    ]);
    return this.helpers.httpPost(this.helpers.getComponentsSearchUrl(), bodyParameters).pipe(
      switchMap((result: any) => {
        if (!result) {
          return of([]);
        }
        if (result.totalPages === 1 || result.totalPages > 30) {
          return of(result.items);
        }
        const requests: Observable<any>[] = [];
        const numberOfRequests = result.totalPages;
        for (let i = 2; i <= numberOfRequests; i++) {
          requests.push(this.helpers.httpPost(this.helpers.getComponentsSearchUrl(i), bodyParameters));
        }
        const numberOfConcurrentRequests = 10;
        return this.helpers.getBatchData(this.helpers.batchGetJoinedRequests(requests, numberOfConcurrentRequests));
      })
    );
  }

  /**
   * Get an unique set of classification property based on body filters
   * @param classifyBy Property to get
   * @param bodyFilters additional filters
   */
  getProductClassifications(classifyBy: string, bodyFilters: ViewBodyFilter[] = []): Observable<any> {
    const providerBodyFilter: ViewBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };
    const bodyParameters = this.helpers.createViewBodyParameters([...bodyFilters, providerBodyFilter]);
    return this.helpers.httpPost(this.helpers.getProductClassificationUrl(classifyBy), bodyParameters);
  }

  /**
   * Get components paginatated based on filters
   * @param viewBodyFilters
   * @param componentBodyFilers
   * @param pageIndex
   * @param numberOfItemsOnPage
   */
  getPaginatedDataByFilters(
    viewBodyFilters: ViewBodyFilter[],
    componentBodyFilers: ComponentBodyFilter[],
    pageIndex: number,
    numberOfItemsOnPage: number
  ): Observable<any> {
    return this.getView(viewBodyFilters).pipe(
      mergeMap((result) => {
        ContentService.viewId = result.viewId;
        const bodyParameters = this.helpers.createComponentsBodyParameters(componentBodyFilers);
        return this.helpers.httpPost(
          this.helpers.getComponentsUrl(result.viewId, pageIndex, numberOfItemsOnPage),
          bodyParameters
        );
      })
    );
  }

  /**
   * Get the file data from topaz file service
   * @param fileIds Id of the file
   */
  getFiles(fileIds: string[]): Observable<FileResponse> {
    const filesUrl = this.helpers.getFilesUrl(fileIds);
    return this.helpers.httpGet<FileResponse>(filesUrl);
  }

  /**
   * Get the view based on the filters
   * @param viewBodyFilters viewBodyFilters
   */
  getView(viewBodyFilters: ViewBodyFilter[]): Observable<any> {
    if (!viewBodyFilters || !viewBodyFilters.length) {
      return;
    }
    const stabiViewFilter: ViewBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };
    viewBodyFilters.push(stabiViewFilter);
    const viewBodyParameters = this.helpers.createViewBodyParameters(viewBodyFilters);
    const viewName = `view${this.helpers.composeViewName(viewBodyFilters)}`;
    return this.helpers.httpPost<any>(this.helpers.getViewCreationUrl(viewName), viewBodyParameters);
  }

  /**
   * Delete the current view
   */
  deleteView() {
    this.helpers.httpDelete(this.helpers.getViewDeletionUrl(ContentService.viewId));
  }

  /**
   * Get the distinct values of the specified filters from the view
   * @param filterFields filters
   */
  getViewFilters(viewBodyFilters: ViewBodyFilter[], requestedFields: string[]): Observable<FilterResponse> {
    return this.getView(viewBodyFilters).pipe(
      concatMap((result) => {
        ContentService.viewId = result.viewId;
        return this.helpers.httpGet<FilterResponse>(this.helpers.getViewFiltersUrl(result.viewId, requestedFields));
      })
    );
  }

  /**
   * Get specified contributor from the source
   * @param source
   * @param contributorName
   * @returns
   */
  getComponentContributors(source: any, contributorName: string) {
    return source?.contributors?.find((contributor) => contributor.provider === contributorName);
  }

  /**
   * Get dimensions data for unspecified PLS
   * @param category
   * @returns
   */
  getDimensionsForUnspecifiedPLs(category: string): Observable<Dimension> {
    if (category.toLowerCase().includes('elbow')) {
      return of({
        categoryData: this.listOFDimensionBendData,
        openings: this.listOFDimensionsBend,
        connectionTypes: this.listOFDimensionsBendConnectionTypes,
      });
    }
    if (category.toLowerCase().includes('tee')) {
      return of({
        categoryData: this.listOFDimensionTeeData,
        openings: this.listOFDimensionsTee,
        connectionTypes: this.listOFDimensionsTeeConnectionTypes,
      });
    }
    return of(this.listUnspecifiedElems);
  }
  /**
   * Gets json property
   * @param source any
   * @param element any
   * @param [type] default EType.String
   * @returns propertyValue or NaN or -
   */
  getJsonProperty(source: any, element: any, type: EType = EType.String) {
    if (!source || !element) {
      return this.getNoPropertyValue(type);
    }

    element = element.replace(/\[(\w+)\]/g, '.$1'); // convert indexes to properties
    element = element.replace(/^\./, this.stringEmpty); // strip a leading dot
    const chunks = element.split('.');
    for (const chunk of chunks) {
      if (source && chunk in source) {
        source = source[chunk];
      } else {
        return this.getNoPropertyValue(type);
      }
    }

    if (source !== undefined && source !== null && source !== this.stringEmpty) {
      return source;
    } else {
      return this.getNoPropertyValue(type);
    }
  }

  /* Returns default property value based on eType
   */
  private getNoPropertyValue(type: EType): string | number {
    if (type === EType.Number) {
      return NaN;
    }
    return this.noPropValue;
  }
}
