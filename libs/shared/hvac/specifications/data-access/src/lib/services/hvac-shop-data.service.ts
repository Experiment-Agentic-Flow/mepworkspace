import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Gauge, Metal, UpdateMetalRequest, Shop, CreateShopRequest } from '@hcworkspace/shared/hvac/specifications/model';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { delay } from 'rxjs/internal/operators';
import { concatMap } from 'rxjs/internal/operators';
//import { LogsFacade } from '@hcworkspace/shared/legacy/logger'; // TODO - add later, see feature flags

@Injectable({ providedIn: 'root' })
export class HvacShopDataService {
  constructor(
    @Inject(HvacSpecificationsConfig) private readonly config: HvacSpecificationsConfig,
    private readonly httpClient: HttpClient
  ) {}

  editMockMetal(metalId: string, request: UpdateMetalRequest): Metal {
    return {metalId: metalId, name: request.name} as Metal;
  }

  getMockMetals(): Metal[] {
    const metals: Metal[] = [
      { "metalId": "Aluminum", "name": "Aluminum (Mock)"},
      { "metalId": "GalvanizedSteel", "name": "Galvanized Steel (Mock)"},
      { "metalId": "StainlessSteel", "name": "Stainless Steel (Mock)"},
      { "metalId": "Titanium", "name": "Titanium (Mock)"},
    ];
    return metals;
  }

  getMockShopId(): string {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest); //TODO enable when the service is running

    return 'dummyShopId';
  }

  // extracted logic for mocking purposes
  getMockShops(): Shop[] {
    return [
      { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      { 'shopId': 'shop2Id', 'name': 'Shop 2' },
    ];
  }

  // extracted logic for mocking purposes
  getMockGauges(metalId: string): Gauge[] {
    const mockGauges : Gauge[] = [
      { 'gaugeId': 'gauge1Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
      { 'gaugeId': 'gauge2Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      { 'gaugeId': 'gauge3Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber3', 'cost': 3.00, 'weight': 3.00, },
      { 'gaugeId': 'gauge4Id', 'metalId': 'Aluminum', 'gaugeNumber': 'gaugeNumber4', 'cost': 4.00, 'weight': 4.00, },
      { 'gaugeId': 'gauge5Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': 'gaugeNumber5', 'cost': 5.00, 'weight': 5.00, },
      { 'gaugeId': 'gauge6Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': 'gaugeNumber6', 'cost': 6.00, 'weight': 6.00, },
      { 'gaugeId': 'gauge7Id', 'metalId': 'GalvanizedSteel', 'gaugeNumber': 'gaugeNumber7', 'cost': 7.00, 'weight': 7.00, },
      { 'gaugeId': 'gauge8Id', 'metalId': 'StainlessSteel', 'gaugeNumber': 'gaugeNumber8', 'cost': 8.00, 'weight': 8.00, },
      { 'gaugeId': 'gauge9Id', 'metalId': 'StainlessSteel', 'gaugeNumber': 'gaugeNumber9', 'cost': 9.00, 'weight': 9.00, },
      { 'gaugeId': 'gauge10Id', 'metalId': 'StainlessSteel', 'gaugeNumber': 'gaugeNumber10', 'cost': 10.00, 'weight': 10.00, },
      { 'gaugeId': 'gauge11Id', 'metalId': 'StainlessSteel','gaugeNumber': 'gaugeNumber11', 'cost': 11.00, 'weight': 11.00, },
      { 'gaugeId': 'gauge12Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber12', 'cost': 12.00, 'weight': 12.00, },
      { 'gaugeId': 'gauge13Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber13', 'cost': 13.00, 'weight': 13.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
      { 'gaugeId': 'gauge14Id', 'metalId': 'Titanium', 'gaugeNumber': 'gaugeNumber14', 'cost': 14.00, 'weight': 14.00, },
    ];
    return mockGauges.filter(gauge => gauge.metalId == metalId);
  }

  createShop(shopCreateRequest: CreateShopRequest): Observable<string> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'createShop start'); // TODO remove logging

    const shopId = this.getMockShopId();

    return of(shopId).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shop created with id: ', shopId);
        return of(item);
      })
    );
  }

  editMetal(metalId: string, request: UpdateMetalRequest): Observable<Metal> {
    //return this.httpClient.put<Metal>(`${this.config.hvacShopDataURI}/metals/${metal.metalId}`, metal);

    const mockMetal = this.editMockMetal(metalId, request);

    return of(mockMetal).pipe(
      delay(1500),
      concatMap( metal => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Metal edited:', mockMetal); // TODO remove logging
        return of(metal);
      })
    );
  }

  getAllMetals(shopId: string): Observable<Metal[]> {
    //return this.httpClient.get<Metal[]>(`${this.config.hvacShopDataURI}/metals/${shopId}`); //TODO

    const mockMetals = this.getMockMetals();

    return of(mockMetals).pipe(
      delay(1500),
      concatMap( metals => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Metals loaded:', mockMetals); // TODO remove logging
        return of(metals);
      })
    );
  }

  getShops(): Observable<Shop[]> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'getShops start'); // TODO remove logging
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    const availableShops : Shop[] = this.getMockShops();

    return of(availableShops).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shops retrieved:', availableShops); // TODO remove logging
        return of(item);
      })
    );
  }

  getGauges(metalId: string): Observable<Gauge[]> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'getGauges start'); // TODO remove logging
    //return this.httpClient.get<Gauge[]>(`${this.config.hvacShopDataURI}/gauges/${metalId}`); //TODO enable when the service is running

    const availableGauges : Gauge[] = this.getMockGauges(metalId);

    return of(availableGauges).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Gauges retrieved:', availableGauges); // TODO remove logging
        return of(item);
      })
    );
  }
}
