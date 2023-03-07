import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Metal, MetalReplaceRequest, Shop, ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';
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

  editMockMetal(metalId: string, request: MetalReplaceRequest): Metal {
    request.name += " Edited";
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
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    return [
      { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      { 'shopId': 'shop2Id', 'name': 'Shop 2' },
    ];
  }

  createShop(shopCreateRequest: ShopCreateRequest): Observable<string> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'createShop start');

    const shopId = this.getMockShopId();

    return of(shopId).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shop created with id: ', shopId);
        return of(item);
      })
    );
  }

  editMetal(metalId: string, request: MetalReplaceRequest): Observable<Metal> {
    //return this.httpClient.put<Metal>(`${this.config.hvacShopDataURI}/metals/${metal.metalId}`, metal);

    const mockMetal = this.editMockMetal(metalId, request);

    return of(mockMetal).pipe(
      delay(1500),
      concatMap( metal => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Metal edited:', mockMetal);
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
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Metals loaded:', mockMetals);
        return of(metals);
      })
    );
  }

  getShops(): Observable<Shop[]> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'getShops start');

    const availableShops : Shop[] = this.getMockShops();

    return of(availableShops).pipe(
      delay(1500),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shops retrieved:', availableShops);
        return of(item);
      })
    );
  }
}
