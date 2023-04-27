import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Gauge, Metal, UpdateMetalRequest, Shop, CreateShopRequest, Standard, UpdateStandardRequest, PressureClass, Dimension, Shape } from '@hcworkspace/shared/hvac/standards/model';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { delay, concatMap } from 'rxjs/operators';
import mockData from './mock-data.json';
import { v4 as uuidv4 } from 'uuid';
//import { LogsFacade } from '@hcworkspace/shared/legacy/logger'; // TODO - add later, see feature flags

@Injectable({ providedIn: 'root' })
export class HvacShopDataService {
  constructor(
    @Inject(HvacStandardsConfig) private readonly config: HvacStandardsConfig,
    private readonly httpClient: HttpClient
  ) {}

  editMockMetal(metalId: string, request: UpdateMetalRequest): Metal {
    return {metalId: metalId, name: request.name} as Metal;
  }

  editMockStandard(standardId: string, request: UpdateStandardRequest): Standard {
    return {standardId: standardId, name: request.name, metalId: request.metalId, metalName: request.metalName, pressureClasses: request.pressureClasses} as Standard;
  }

  getMockMetals(): Metal[] {
    const metals: Metal[] = mockData.metals;
    return metals;
  }

  getMockShopId(): string {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest);

    return 'dummyShopId';
  }

  // extracted logic for mocking purposes
  getMockShops(): Shop[] {
    const shops: Shop[] = mockData.shops;
    return shops;
  }

  // extracted logic for mocking purposes
  getMockGauges(metalId: string): Gauge[] {
    const mockGauges : Gauge[] = mockData.gauges;
    return mockGauges.filter(gauge => gauge.metalId == metalId);
  }

  getMockStandards(): Standard[] {
    const standards: Standard[] = mockData.standards;
    return standards;
  }

  getMockStandard(standardId: string): Standard {
    return this.getMockStandards().find(s => s.standardId == standardId);
  }

  // getMockPressureClasses(standardId): PressureClass[] {
  //   const pressureClasses: PressureClass[] = mockData.pressureClasses;
  //   return pressureClasses.filter(pressureClass => pressureClass.standardId == standardId);
  // }

  getMockDimensions(pressureClassId): Dimension[] {
    const dims = [8, 12, 14, 18, 20, 24, 28, 30, 35, 42, 48, 54, 60, 72, 84, 96, 108, 120];
    const dimensions = [];
    dims.forEach(d => {
        dimensions.push({
          dimensionId: uuidv4(),
          pressureClassId: pressureClassId,
          dimension: d,
          gauge: 16,
          shape: Shape.Rectangular
        });
    });
    return dimensions;
  }

  getMockPressureClass(pressureClassId): PressureClass {
    const pressureClasses: PressureClass[] = mockData.pressureClasses;
    return pressureClasses.find(pressureClass => pressureClass.pressureClassId == pressureClassId);
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<string> {
    this.debugLogger('createShop start', arguments);

    const shopId = this.getMockShopId();

    return of(shopId).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Shop created with id: ', shopId);
        return of(item);
      })
    );
  }

  editMetal(metalId: string, request: UpdateMetalRequest): Observable<Metal> {
    this.debugLogger('editMetal start', arguments);
    //return this.httpClient.put<Metal>(`${this.config.hvacShopDataURI}/metals/${metalId}`, request);

    const mockMetal = this.editMockMetal(metalId, request);

    return of(mockMetal).pipe(
      delay(1500),
      concatMap( metal => {
        this.debugLogger('Metal edited:', mockMetal);
        return of(metal);
      })
    );
  }

  editStandard(standardId: string, request: UpdateStandardRequest): Observable<Standard> {
    this.debugLogger('editStandard start', arguments);
    //return this.httpClient.put<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`, request);

    const mockStandard = this.editMockStandard(standardId, request);

    return of(mockStandard).pipe(
      delay(1500),
      concatMap( standard => {
        this.debugLogger('Standard edited:', mockStandard);
        return of(standard);
      })
    );
  }

  getAllMetals(shopId: string): Observable<Metal[]> {
    this.debugLogger('getAllMetals start', arguments);
    //return this.httpClient.get<Metal[]>(`${this.config.hvacShopDataURI}/metals/${shopId}`);

    const mockMetals = this.getMockMetals();

    return of(mockMetals).pipe(
      delay(1500),
      concatMap( metals => {
        this.debugLogger('Metals loaded:', mockMetals);
        return of(metals);
      })
    );
  }

  getShops(): Observable<Shop[]> {
    this.debugLogger('getShops start', arguments);
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    const availableShops : Shop[] = this.getMockShops();

    return of(availableShops).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Shops retrieved:', availableShops);
        return of(item);
      })
    );
  }

  getStandards(shopId: string): Observable<Standard[]> {
    this.debugLogger('getStandards start', arguments);
    //return this.httpClient.get<Standard[]>(`${this.config.hvacShopDataURI}/standards/${shopId}`);

    const mockStandards = this.getMockStandards();

    return of(mockStandards).pipe(
      delay(1500),
      concatMap( standards => {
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
      concatMap( standard => {
        this.debugLogger('Standard loaded:', mockStandard);
        return of(standard);
      })
    );
  }

  deleteStandard(standardId: string): Observable<string> {
    this.debugLogger('deleteStandard start', arguments);
    //return this.httpClient.delete<Standard>(`${this.config.hvacShopDataURI}/standards/${standardId}`);

    return of(standardId).pipe(
      delay(1500),
      concatMap( standard => {
        this.debugLogger('Standard deleted:', standard);
        return of(standard);
      })
    );
  }

  getGauges(metalId: string): Observable<Gauge[]> {
    this.debugLogger('getGauges start', arguments);
    //return this.httpClient.get<Gauge[]>(`${this.config.hvacShopDataURI}/gauges/${metalId}`);

    const availableGauges : Gauge[] = this.getMockGauges(metalId);

    return of(availableGauges).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Gauges retrieved:', availableGauges);
        return of(item);
      })
    );
  }

  // getPressureClasses(standardId: string): Observable<PressureClass[]> {
  //   this.debugLogger('getPressureClasses start', arguments);
  //   //return this.httpClient.get<PressureClass[]>(`${this.config.hvacShopDataURI}/pressureClasses/${standardId}`);

  //   const availablePressureClasses : PressureClass[] = this.getMockPressureClasses(standardId);

  //   return of(availablePressureClasses).pipe(
  //     delay(1500),
  //     concatMap( item => {
  //       this.debugLogger('Pressure Classes retrieved:', availablePressureClasses);
  //       return of(item);
  //     })
  //   );
  // }

  getDimensionsByPressureClassId(pressureClassId: string): Observable<Dimension[]> {
    this.debugLogger('getDimensions start', arguments);
    //return this.httpClient.get<Dimension[]>(`${this.config.hvacShopDataURI}/dimensions/${pressureClassId}`);

    const availableDimensions : Dimension[] = this.getMockDimensions(pressureClassId);

    return of(availableDimensions).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Dimensions retrieved:', availableDimensions);
        return of(item);
      })
    );
  }

  getPressureClass(pressureClassId: string): Observable<PressureClass> {
    this.debugLogger('getPressureClass start', arguments);
    //return this.httpClient.get<PressureClass>(`${this.config.hvacShopDataURI}/pressureClasses/${pressureClassId}`);

    const availablePressureClass : PressureClass = this.getMockPressureClass(pressureClassId);

    return of(availablePressureClass).pipe(
      delay(1500),
      concatMap( item => {
        this.debugLogger('Pressure Class retrieved:', availablePressureClass);
        return of(item);
      })
    );
  }

  // adding this so that it can be deleted and all logging will fail, making cleanup easier
  private debugLogger(action: string, params): void {
     // TODO remove logging
     if(!params) {
      console.log(new Date().toLocaleTimeString(), `HvacShopDataService: ${action}`);
     }
     else if(typeof params[Symbol.iterator] === 'function' && params.length > 1) {
      console.log(new Date().toLocaleTimeString(), `HvacShopDataService: ${action} with parameters `, ...params);
     }
     else {
      console.log(new Date().toLocaleTimeString(), `HvacShopDataService: ${action} with parameter `, params);
     }
  }
}
