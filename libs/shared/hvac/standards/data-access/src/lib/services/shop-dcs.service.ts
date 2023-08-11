import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import {
  Gauge, Material, UpdateMaterialRequest, Shop, CreateShopRequest,
  Standard, UpdateStandardRequest, CreateStandardRequest, PressureClass,
  Dimension, Shape, UpdateDimensionRequest, CreatePressureClassRequest,
  UpdatePressureClassRequest, CreateDimensionRequest, PageResponse
} from '@hcworkspace/shared/hvac/standards/model';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { delay, concatMap, map, mergeMap, switchMap } from 'rxjs/operators';
import mockData from './mock-data.json';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash/cloneDeep';

@Injectable({ providedIn: 'root' })
export class ShopDcsService {
  standards: Standard[];
  materials: Material[];
  gauges: Gauge[];
  pressureClasses: PressureClass[];
  dimensions: Dimension[];

  constructor(
    @Inject(HvacStandardsConfig) private readonly config: HvacStandardsConfig,
    private readonly httpClient: HttpClient
  ) {
    this.debugLogger('constructor');
    this.standards = mockData.standards as Standard[];
    this.gauges = mockData.gauges as Gauge[];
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

  // extracted logic for mocking purposes
  getMockGauges(materialId: string): Gauge[] {
    return this.gauges.filter(gauge => gauge.materialId === materialId);
  }

  getMockStandards(): Standard[] {
    return cloneDeep(this.standards);
  }

  getMockStandard(standardId: string): Standard {
    return this.getMockStandards().find(standard => standard.standardId === standardId);
  }

  getMockDimensions(pressureClassId): Dimension[] {
    return this.dimensions.filter(dimension => dimension.pressureClassId === pressureClassId);
  }

  getMockPressureClass(pressureClassId): PressureClass {
    return this.pressureClasses.find(pressureClass => pressureClass.pressureClassId === pressureClassId);
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<string> {
    return this.httpClient.post<string>(this.config.shopDcsURI + '/shops', shopCreateRequest);

  }

  createStandard(createRequest: CreateStandardRequest): Observable<string> {
    //return this.httpClient.post<CreateStandardRequest>(`${this.config.hvacShopDataURI}/standards/`);

    const newStandard = {
      ...createRequest,
      standardId: `New Standard ${Math.floor((Math.random() * 1000) + 1)}`,
      pressureClasses: []
    } as Standard;

    this.standards.push(newStandard);

    return of(newStandard.standardId).pipe(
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

    // temporary fix till will be made the update request 
    const material = { id: materialId, name: request.name };
    return of(cloneDeep(material)).pipe(
      delay(1500),
      concatMap(material => {
        this.debugLogger('Material edited:', material);
        return of(material);
      })
    );
  }

  editStandard(standardId: string, request: UpdateStandardRequest): Observable<Standard> {
    this.debugLogger('editStandard start', arguments);
    //return this.httpClient.put<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`, request);

    const standard = this.standards.find(standard => standard.standardId === standardId);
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
    // call getShops for first page to get the total pages number
    return this.getMaterials(shopId, pageNumber).pipe(
      mergeMap((firsMaterialsPage) => {

        if (!firsMaterialsPage || firsMaterialsPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firsMaterialsPage.totalPages === 1) {
          return of([firsMaterialsPage]);
        }

        const materialsRequests = [];

        for (let page = 2; page <= firsMaterialsPage.totalPages; page++) {
          materialsRequests.push(this.getMaterials(shopId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firsMaterialsPage), ...materialsRequests])
      }),
      map((materialsPages: PageResponse<Material>[]) => {
        let materialsList: Material[] = [];

        materialsPages.forEach((materialsPage: PageResponse<Material>) => {

          if (materialsPage.items && materialsPage.itemCount > 0) {

            //check if are duplicates in responses
            // we can have duplicates if other materials are added, updated or deleted in the same time, that will influence the page items resulted.
            // For example if we have pageSize=2 and items: Material1, Material2 and Material3 and someone will add Material0 while we try get the second page material, Material2 will be duplicated. 
            materialsPage.items.forEach((currentMaterial: Shop) => {
              let duplicateIndex = materialsList.findIndex(material =>
                material.id === currentMaterial.id || material.name === currentMaterial.name);
              if (duplicateIndex != -1) {
                materialsList[duplicateIndex] = currentMaterial;
              } else {
                materialsList.push(currentMaterial);
              }
            })
          }
        });
        return materialsList;
      })
    );
  }

  getAllShops(): Observable<Shop[]> {
    const pageNumber = 1;

    // call getShops for first page to get the total pages number
    return this.getShops(pageNumber).pipe(
      mergeMap((firsShopPage) => {

        if (!firsShopPage || firsShopPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firsShopPage.totalPages === 1) {
          return of([firsShopPage]);
        }

        const requests = [];

        for (let page = 2; page <= firsShopPage.totalPages; page++) {
          requests.push(this.getShops(page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firsShopPage), ...requests])
      }),
      map((shopPages: PageResponse<Shop>[]) => {
        let shopsList: Shop[] = [];

        shopPages.forEach((shopPage: PageResponse<Shop>) => {

          if (shopPage.items && shopPage.itemCount > 0) {

            //check if are duplicates in responses
            // we can have duplicates if other shops are added, updated or deleted in the same time, that will influence the page items resulted.
            // For example if we have pageSize=2 and items: Shop1, Shop2 and Shop3 and someone will add Shop0 while we try get the second page shop, shop 2 will be duplicated. 
            shopPage.items.forEach((currentShop: Shop) => {
              let duplicateIndex = shopsList.findIndex(shop =>
                shop.id === currentShop.id || shop.name === currentShop.name);
              if (duplicateIndex != -1) {
                shopsList[duplicateIndex] = currentShop;
              } else {
                shopsList.push(currentShop);
              }
            })
          }
        });
        return shopsList;
      })
    );
  }

  getStandards(shopId: string, projectId: string = null): Observable<Standard[]> {
    this.debugLogger('getStandards start', arguments);
    //return this.httpClient.get<Standard[]>(`${this.config.hvacShopDataURI}/standards/${shopId}`);

    let mockStandards = this.getMockStandards();
    if (projectId) {
      mockStandards = mockStandards.filter(standard => standard.projectId === projectId || standard.projectId === 'mockProject');
    }
    else {
      mockStandards = mockStandards.filter(standard => !standard.projectId || standard.projectId === 'mockProject');
    }

    return of(mockStandards).pipe(
      delay(1500),
      concatMap(standards => {
        this.debugLogger('Standards loaded:', mockStandards);
        return of(standards);
      })
    );
  }

  getStandard(standardId: string): Observable<Standard> {
    this.debugLogger('getStandard start', arguments);
    //return this.httpClient.get<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    const mockStandard = this.getMockStandard(standardId);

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

    this.standards = this.standards.filter(standard => standard.standardId !== standardId);

    return of(standardId).pipe(
      delay(1500),
      concatMap(standard => {
        this.debugLogger('Standard deleted:', standard);
        return of(standard);
      })
    );
  }

  getGauges(materialId: string): Observable<Gauge[]> {
    this.debugLogger('getGauges start', arguments);
    //return this.httpClient.get<Gauge[]>(`${this.config.hvacShopDataURI}/gauges/${materialId}`);

    const availableGauges: Gauge[] = this.getMockGauges(materialId);

    return of(availableGauges).pipe(
      delay(1500),
      concatMap(item => {
        this.debugLogger('Gauges retrieved:', availableGauges);
        return of(item);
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
    this.standards.find(standard => standard.standardId === request.standardId).pressureClasses.push(
      // we need to remove the standardId because the tree breaks if there are duplicate ids
      {
        pressureClassId: newPressureClass.pressureClassId,
        name: newPressureClass.name,
      }
    );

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
    this.standards.forEach(standard => {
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

    this.standards.find(standard => standard.standardId === pressureClass.standardId).pressureClasses.find(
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

  private getMaterials(shopId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<Material>> {
    return this.httpClient.get<PageResponse<Material>>(this.config.shopDcsURI + `/materials?shopId=${shopId}&pageable.pageNumber=${pageNumber}&pageable.pageSize=${pageSize}`);
  }

  private getShops(pageNumber: number, pageSize: number = 100): Observable<PageResponse<Shop>> {
    return this.httpClient.get<PageResponse<Shop>>(this.config.shopDcsURI + `/shops?pageable.pageNumber=${pageNumber}&pageable.pageSize=${pageSize}`);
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
