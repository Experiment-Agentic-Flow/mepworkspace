import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import {
  Gauge, Material, UpdateMaterialRequest, Shop, CreateShopRequest,
  ShopStandard, UpdateStandardRequest, CreateStandardRequest, PressureClass,
  Dimension, Shape, UpdateDimensionRequest, CreatePressureClassRequest,
  UpdatePressureClassRequest, CreateDimensionRequest, PageResponse, CreateShopResponse
} from '@hcworkspace/shared/hvac/standards/model';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { delay, concatMap, map, mergeMap } from 'rxjs/operators';
import mockData from './mock-data.json';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash/cloneDeep';

@Injectable({ providedIn: 'root' })
export class ShopDcsService {
  shopStandards: ShopStandard[];
  materials: Material[];
  gauges: Gauge[];
  pressureClasses: PressureClass[];
  dimensions: Dimension[];

  constructor(
    @Inject(HvacStandardsConfig) private readonly config: HvacStandardsConfig,
    private readonly httpClient: HttpClient
  ) {
    this.debugLogger('constructor');
    this.pressureClasses = mockData.pressureClasses as PressureClass[];
    this.dimensions = this.createMockDimensions() as Dimension[];
  }

  createMockDimensions(): Dimension[] {
    const dims = [8, 12, 14, 18, 20, 24, 28, 30, 35, 42, 48, 54, 60, 72, 84, 96, 108, 120];
    const dimensions: Dimension[] = [];
    this.pressureClasses.forEach(pressureClass => {
      dims.forEach(dimension => {
        for (const shape of Object.values(Shape)) {
          dimensions.push({
            dimensionId: this.getUuid(),
            pressureClassId: pressureClass.pressureClassId,
            dimension: dimension,
            gauge: 16,
            shape: shape as Shape
          });
        };
      });
    });
    return dimensions;
  }

  getUuid() {
    return uuidv4();
  }

  getMockDimensions(pressureClassId): Dimension[] {
    return this.dimensions.filter(dimension => dimension.pressureClassId === pressureClassId);
  }

  getMockPressureClass(pressureClassId): PressureClass {
    return this.pressureClasses.find(pressureClass => pressureClass.pressureClassId === pressureClassId);
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<CreateShopResponse> {
    return this.httpClient.post<CreateShopResponse>(this.config.shopDcsURI + '/shops', shopCreateRequest);
  }

  createStandard(createRequest: CreateStandardRequest): Observable<string> {
    //return this.httpClient.post<CreateStandardRequest>(`${this.config.hvacShopDataURI}/standards/`);

    const newStandard = {
      ...createRequest,
      id: `New Standard ${Math.floor((Math.random() * 1000) + 1)}`,
      pressureClasses: []
    } as ShopStandard;

    this.shopStandards.push(newStandard);

    return of(newStandard.id).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard added:', newStandard);
        return of(standard);
      })
    );
  }

  editMaterial(materialId: string, request: UpdateMaterialRequest): Observable<Material> {
    this.debugLogger('editMaterial start', arguments);
    //return this.httpClient.put<Material>(`${this.config.hvacShopDataURI}/materials/${materialId}`, request);

    // temporary fix until the update request will be implemented 
    const material = { id: materialId, name: request.name };
    return of(cloneDeep(material)).pipe(
      delay(1500),
      concatMap(material => {
        this.debugLogger('Material edited:', material);
        return of(material);
      })
    );
  }

  editStandard(standardId: string, request: UpdateStandardRequest): Observable<ShopStandard> {
    this.debugLogger('editStandard start', arguments);
    //return this.httpClient.put<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`, request);

    const standard = this.shopStandards.find(standard => standard.id === standardId);
    standard.name = request.name;
    standard.pressureClasses = request.pressureClasses;

    return of(cloneDeep(standard)).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard edited:', standard);
        return of(standard);
      })
    );
  }

  getAllMaterials(shopId: string): Observable<Material[]> {
    const pageNumber = 1;
    // call getMaterials for first page to get the total pages number
    return this.getMaterials(shopId, pageNumber).pipe(
      mergeMap((firstMaterialsPage) => {

        if (!firstMaterialsPage || firstMaterialsPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstMaterialsPage.totalPages === 1) {
          return of([firstMaterialsPage]);
        }

        const materialsRequests = [];

        for (let page = 2; page <= firstMaterialsPage.totalPages; page++) {
          materialsRequests.push(this.getMaterials(shopId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstMaterialsPage), ...materialsRequests])
      }),

      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other materials are added, updated or deleted in the same time, that will influence the page items resulted.
      // For example if we have pageSize=2 and items: Material1, Material2 and Material3 and someone will add Material0 while we try get the second page material, Material2 will be duplicated. 
      map((materialsPages: PageResponse<Material>[]) => {
        const duplicateValidationMethod = (material1: Material, material2: Material) => {
          return material1.id === material2.id || material1.name === material2.name;
        }
        return this.extractItemsFromPages(materialsPages, duplicateValidationMethod)
      })
    );
  }

  getAllShops(): Observable<Shop[]> {
    const pageNumber = 1;

    // call getShops for first page to get the total pages number
    return this.getShops(pageNumber).pipe(
      mergeMap((firstShopPage) => {

        if (!firstShopPage || firstShopPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstShopPage.totalPages === 1) {
          return of([firstShopPage]);
        }

        const shopRequests = [];

        for (let page = 2; page <= firstShopPage.totalPages; page++) {
          shopRequests.push(this.getShops(page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstShopPage), ...shopRequests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other shops are added, updated or deleted in the same time, that will influence the page items resulted.
      // For example if we have pageSize=2 and items: Shop1, Shop2 and Shop3 and someone will add Shop0 while we try get the second page shop, shop 2 will be duplicated. 
      map((shopPages: PageResponse<Shop>[]) => {
        const duplicateValidation = (shop1: Shop, shop2: Shop) => {
          return shop1.id === shop2.id || shop1.name === shop2.name;
        }
        return this.extractItemsFromPages(shopPages, duplicateValidation)
      })
    );
  }

  getAllGauges(materialId: string): Observable<Gauge[]> {
    const pageNumber = 1;

    // call getGauges for first page to get the total pages number
    return this.getGauges(materialId, pageNumber).pipe(
      mergeMap((firstGaugePage) => {

        if (!firstGaugePage || firstGaugePage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstGaugePage.totalPages === 1) {
          return of([firstGaugePage]);
        }

        const gaugeRequests = [];

        for (let page = 2; page <= firstGaugePage.totalPages; page++) {
          gaugeRequests.push(this.getGauges(materialId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstGaugePage), ...gaugeRequests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other gauges are added, updated or deleted in the same time, that will influence the page items resulted
      //For example if we have pageSize=2 and 3 gauges with labels: 22, 24 and 26 and someone will add a gauge with label 18  while we try get the second page gauges, the gauge with label 24 will be duplicated. 
      map((gaugePages: PageResponse<Gauge>[]) => {

        const duplicateValidation = (gauge1: Gauge, gauge2: Gauge) => {
          return gauge1.id === gauge2.id || gauge1.label === gauge2.label;
        }
        return this.extractItemsFromPages(gaugePages, duplicateValidation)
      })
    );
  }

  getAllShopStandards(shopId: string): Observable<ShopStandard[]> {
    const pageNumber = 1;

    // call getShopStandards for first page to get the total pages number
    return this.getShopStandards(shopId, pageNumber).pipe(
      mergeMap((firstShopStandardPage) => {

        if (!firstShopStandardPage || firstShopStandardPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstShopStandardPage.totalPages === 1) {
          return of([firstShopStandardPage]);
        }

        const standardRequests = [];

        for (let page = 2; page <= firstShopStandardPage.totalPages; page++) {
          standardRequests.push(this.getShopStandards(shopId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstShopStandardPage), ...standardRequests])
      }),
      //extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other shopstandards are added, updated or deleted in the same time, that will influence the page items resulted
      // For example if we have pageSize=2 and items: ShopStandard1, ShopStandard2 and ShopStandard3 and someone will add ShopStandard0 while we try get the second page ShopStandard, ShopStandard2 will be duplicated. 
      map((shopStandardPages: PageResponse<ShopStandard>[]) => {

        const duplicateValidation = (shopStandard1: ShopStandard, shopStandard2: ShopStandard) => {
          return shopStandard1.id === shopStandard2.id || shopStandard1.name === shopStandard2.name;
        }

        this.shopStandards = this.extractItemsFromPages(shopStandardPages, duplicateValidation);
        
        //Temporary fix until the pressure class endpoint integration will be done
        this.shopStandards.forEach((standard) => standard.pressureClasses = []);
       
        return this.shopStandards;
      })
    );
  }

  getStandard(standardId: string): Observable<ShopStandard> {
    const mockStandard = this.shopStandards.find(standard => standard.id === standardId);

    return of(mockStandard).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard loaded:', mockStandard);
        return of(standard);
      })
    );
  }

  deleteStandard(standardId: string): Observable<string> {
    this.debugLogger('deleteStandard start', arguments);
    //return this.httpClient.delete<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    this.shopStandards = this.shopStandards.filter(standard => standard.id !== standardId);

    return of(standardId).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard deleted:', standard);
        return of(standard);
      })
    );
  }

  getDimensions(pressureClassId: string): Observable<Dimension[]> {
    this.debugLogger('getDimensions start', arguments);
    // TODO - should we use a request object to do it this way?
    //return this.httpClient.get<Dimension[]>(`${this.config.hvacShopDataURI}/dimensions/${pressureClassId}`);

    const availableDimensions: Dimension[] = this.getMockDimensions(pressureClassId);

    return of(availableDimensions).pipe(
      delay(1500),
      concatMap(item => {
        this.debugLogger('Dimensions retrieved:', availableDimensions);
        return of(item);
      })
    );
  }

  getPressureClass(pressureClassId: string): Observable<PressureClass> {
    this.debugLogger('getPressureClass start', arguments);
    //return this.httpClient.get<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`);

    const availablePressureClass: PressureClass = this.getMockPressureClass(pressureClassId);

    return of(availablePressureClass).pipe(
      delay(1500),
      concatMap(item => {
        this.debugLogger('Pressure Class retrieved:', availablePressureClass);
        return of(item);
      })
    );
  }

  editDimension(dimensionId: string, request: UpdateDimensionRequest): Observable<Dimension> {
    this.debugLogger('editDimension start', arguments);
    //return this.httpClient.put<Dimension>(`${this.config.hvacShopDataURI}/dimensions/${dimensionId}`, request);

    const dimension = this.dimensions.find(dimension => dimension.dimensionId === dimensionId);
    dimension.dimension = request.dimension;
    dimension.gauge = request.gauge;

    return of(cloneDeep(dimension)).pipe(
      delay(1500),
      concatMap(dimension => {
        this.debugLogger('Dimension edited:', dimension);
        return of(dimension);
      })
    );
  }

  createPressureClass(request: CreatePressureClassRequest): Observable<PressureClass> {
    this.debugLogger('createPressureClass start', arguments);
    //return this.httpClient.post<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses`, request);

    const newPressureClass = {
      ...request,
      pressureClassId: this.getUuid(),
    } as PressureClass;

    this.pressureClasses.push(newPressureClass);

    //Disable until the pressure class endpoint integration will be done
    // this.shopStandards.find(standard => standard.id === request.standardId).pressureClasses.push(
    //   // we need to remove the standardId because the tree breaks if there are duplicate ids
    //   {
    //     pressureClassId: newPressureClass.pressureClassId,
    //     name: newPressureClass.name,
    //   }
    // );

    return of(newPressureClass).pipe(
      delay(1500),
      concatMap(pressureClass => {
        this.debugLogger('PressureClass added:', newPressureClass);
        return of(pressureClass);
      })
    );
  }

  deletePressureClass(pressureClassId: string): Observable<string> {
    this.debugLogger('deletePressureClass start', arguments);
    //return this.httpClient.delete<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`);

    this.pressureClasses = this.pressureClasses.filter(pressure => pressure.pressureClassId !== pressureClassId);
    this.shopStandards.forEach(standard => {
      standard.pressureClasses = standard.pressureClasses.filter(pressure => pressure.pressureClassId !== pressureClassId);
    });

    return of(pressureClassId).pipe(
      delay(1500),
      concatMap(pressureClass => {
        this.debugLogger('PressureClass deleted:', pressureClass);
        return of(pressureClass);
      })
    );
  }

  editPressureClass(pressureClassId: string, request: UpdatePressureClassRequest): Observable<PressureClass> {
    this.debugLogger('editPressureClass start', arguments);
    //return this.httpClient.put<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`, request);

    const pressureClass = this.pressureClasses.find(pressure => pressure.pressureClassId === pressureClassId);
    pressureClass.name = request.name;

    this.shopStandards.find(standard => standard.id === pressureClass.standardId).pressureClasses.find(
      pressure => pressure.pressureClassId === pressureClassId
    ).name = request.name;

    return of(cloneDeep(pressureClass)).pipe(
      delay(1500),
      concatMap(pressureClass => {
        this.debugLogger('PressureClass edited:', pressureClass);
        return of(pressureClass);
      })
    );
  }

  deleteDimension(dimensionId: string): Observable<string> {
    this.debugLogger('deleteDimension start', arguments);
    //return this.httpClient.delete<Dimension>(`${this.config.hvacShopDataURI}/dimensions/${dimensionId}`);

    this.dimensions = this.dimensions.filter(dimension => dimension.dimensionId !== dimensionId);

    return of(dimensionId).pipe(
      delay(1500),
      concatMap(dimension => {
        this.debugLogger('Dimension deleted:', dimension);
        return of(dimension);
      })
    );
  }

  createDimension(request: CreateDimensionRequest): Observable<Dimension> {
    this.debugLogger('addDimension start', arguments);
    //return this.httpClient.post<Dimension>(`${this.config.hvacShopDataURI}/dimensions`, request);

    const newDimension = {
      ...request,
      dimensionId: this.getUuid(),
    } as Dimension;

    this.dimensions.push(newDimension);

    return of(newDimension).pipe(
      delay(1500),
      concatMap(dimension => {
        this.debugLogger('Dimension added:', dimension);
        return of(dimension);
      })
    );
  }

  private extractItemsFromPages<T extends Material | Shop | Gauge | ShopStandard>(pageResponses: PageResponse<T>[], duplicateValidation: (item1: T, item2: T) => boolean): T[] {
    let itemsList: T[] = [];
    pageResponses.forEach((itemsPage: PageResponse<T>) => {
      if (itemsPage.items && itemsPage.itemCount > 0) {
        itemsPage.items.forEach((currentItem: T) => {
          let duplicateIndex = itemsList.findIndex(item =>
            duplicateValidation(item, currentItem))
          if (duplicateIndex != -1) {
            itemsList[duplicateIndex] = currentItem;
          } else {
            itemsList.push(currentItem);
          }
        })
      }
    });
    return itemsList;
  }

  private getGauges(materialId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<Gauge>> {
    return this.httpClient.get<PageResponse<Gauge>>(this.config.shopDcsURI + `/gauges?materialId=${materialId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getShopStandards(shopId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<ShopStandard>> {
    return this.httpClient.get<PageResponse<ShopStandard>>(this.config.shopDcsURI + `/shopstandards?shopId=${shopId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getMaterials(shopId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<Material>> {
    return this.httpClient.get<PageResponse<Material>>(this.config.shopDcsURI + `/materials?shopId=${shopId}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private getShops(pageNumber: number, pageSize: number = 100): Observable<PageResponse<Shop>> {
    return this.httpClient.get<PageResponse<Shop>>(this.config.shopDcsURI + `/shops?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  // adding this so that it can be deleted and all logging will fail, making cleanup easier
  private debugLogger(action: string, params?): void {
    // TODO remove logging
    if (!params || params.length === 0) {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action}`);
    }
    else if (typeof params !== 'object' && typeof params !== 'function') {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action} with parameter `, params);
    }
    else if (typeof params[Symbol.iterator] === 'function' && params.length > 1) {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action} with parameters `, { ...params });
    }
    else {
      console.log(new Date().toLocaleTimeString(), `ShopDcsService: ${action} with parameter `, params);
    }
  }
}
