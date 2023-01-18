/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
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
  private readonly saddleFitting = 'saddle';
  private readonly teeFitting = 'tee';
  private readonly pipingDiscipline = 'piping';
  private readonly providerBodyFilter: ViewBodyFilter = {
    property: 'provider',
    values: ['stabi'],
  };
  constructor(private helpers: ServiceHelper) {}

  /**
   *
   * Gets filtered manufacturers by discipline and fitting with their coresponding productlines
   * @param discipline:string
   * @param fittings:string
   * @returns manufacturers
   */
  getManufacturersAndProductLines(
    discipline: string,
    fitting: string | string[],
    shape: string
  ): Observable<Manufacturer[]> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };

    const fittingsFilter: ViewBodyFilter =
    discipline.toLocaleLowerCase() !== this.pipingDiscipline && UserConfig.OpenMode === OpenMode.ForFlowpaths && shape.toLocaleLowerCase()=== 'round'
        ? this.getFittingsFilter(fitting as string[])
        : this.getFittingFilter(fitting as string, discipline);
    let manufacturersList = [];
    return this.getComponentClassifications(PropertyConstants.ManufacturerName, [
      disciplineFilter,
      fittingsFilter,
      //shapeFilter, - TO_DO_TOPAZ: till the shape property will be set correct in Topaz
    ]).pipe(
      map((data) => {
        return (data as any)?.classifications?.items;
      }),
      mergeMap((manufacturers) => {
        if (!manufacturers || manufacturers.length === 0) {
          return of([]);
        }
        const requests = [];
        manufacturersList = manufacturers;
        manufacturers.forEach((manufacturer) => {
          requests.push(
            this.getComponentClassifications(PropertyConstants.ProductLine, [
              disciplineFilter,
              fittingsFilter,
              { property: PropertyConstants.ManufacturerName, values: [manufacturer] },
            ])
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
              (name: string): ProductLine => ({ id: name + '-id', name, manufacturerId: manufacturersList[index] })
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
  getCollectionList(fitting: string, discipline: string, stabiCatgeory: string, productLine: string): Observable<any> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };
    const productLineFilter: ViewBodyFilter = {
      property: PropertyConstants.ProductLine,
      values: [productLine],
    };

    const fittingsFilter: ViewBodyFilter = this.getFittingFilter(fitting, discipline);

    let bodyFilters = [disciplineFilter, fittingsFilter, productLineFilter];
    return this.getAllComponents(bodyFilters).pipe(
      map((data) => {
        switch (fitting.toLocaleLowerCase()) {
          case this.teeFitting:
            return data.filter(
              (item) =>
                !item.product.type.toLocaleLowerCase().includes(this.saddleFitting) &&
                this.getComponentContributors(item, 'stabi').data.templateAttributes.category.toLocaleLowerCase() ===
                  stabiCatgeory?.toLocaleLowerCase() // TO_DO_TOPAZ: temporary validation for shape based on stabi category
            );
          case this.saddleFitting:
            return data.filter(
              (item) =>
                item.product.type.toLocaleLowerCase().includes(this.saddleFitting) &&
                this.getComponentContributors(item, 'stabi').data.templateAttributes.category.toLocaleLowerCase() ===
                  stabiCatgeory?.toLocaleLowerCase() // TO_DO_TOPAZ: temporary validation for shape based on stabi category
            );
          default:
            return data.filter(
              (item) =>
                this.getComponentContributors(item, 'stabi').data.templateAttributes.category.toLocaleLowerCase() ===
                stabiCatgeory?.toLocaleLowerCase() // TO_DO_TOPAZ: temporary validation for shape based on stabi category
            );
        }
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
    const componentGroupFilter: ViewBodyFilter = {
      property: PropertyConstants.ComponentGroup,
      values: ['Accessories', 'Electrical Equipment', 'Hangers', 'Mechanical Equipment', 'Valves'],
    };
    const bodyParameters = this.helpers.createSearchBodyParameters(searchValue, [
      ...viewBodyFilters,
      this.providerBodyFilter,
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
    const bodyParameters = this.helpers.createViewBodyParameters([...bodyFilters, this.providerBodyFilter]);
    return this.helpers.httpPost(this.helpers.getProductClassificationUrl(classifyBy), bodyParameters);
  }

  /**
   * Get an unique set of classification property based on body filters
   * @param classifyBy Property to get
   * @param bodyFilters additional filters
   */
  getComponentClassifications(classifyBy: string, bodyFilters: ViewBodyFilter[] = []): Observable<any> {
   // alert(bodyFilters[1].values)
    const bodyParameters = this.helpers.createViewBodyParameters([...bodyFilters, this.providerBodyFilter]);
    return this.getView(bodyFilters).pipe(
      mergeMap((result) => {
        if (!result) {
          return of([]);
        }
      //alert(bodyParameters);
        ContentService.viewId = result.viewId;
        return this.helpers.httpPost(
          this.helpers.getComponentClassificationUrl(result.viewId, classifyBy),
          bodyParameters
        );
      })
    );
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
    viewBodyFilters.push(this.providerBodyFilter);
    const viewBodyParameters = this.helpers.createViewBodyParameters(viewBodyFilters);
    const viewName = `view${this.helpers.composeViewName(viewBodyFilters)}`;
   // alert(viewBodyParameters)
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
    return this.helpers.httpGet<Dimension>(this.helpers.getPredefinedServiceUrl(category));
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

  /*Return a fitting view body filter based on fitting and Discipline
   */
  private getFittingFilter(fitting: string, discipline: string): ViewBodyFilter {
    return {
      property:
        discipline.toLocaleLowerCase() === this.pipingDiscipline && fitting.toLocaleLowerCase() === this.saddleFitting
          ? PropertyConstants.ProductType
          : PropertyConstants.ProductClass,
      values: [
        discipline.toLocaleLowerCase() !== this.pipingDiscipline && fitting.toLocaleLowerCase() === this.saddleFitting
          ? this.teeFitting
          : fitting,
      ],
    };
  }

  /*Return a fitting view body filter based on fitting and Discipline
   */
  private getFittingsFilter(fittings: string[]): ViewBodyFilter {
    return {
      property: PropertyConstants.ProductClass,
      values: fittings,
    };
  }
}
