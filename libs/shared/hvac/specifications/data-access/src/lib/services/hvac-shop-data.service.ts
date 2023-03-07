import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Metal, Shop, ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';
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

  getMockMetals(): Metal[] {
    const metals: Metal[] = [
      { "metalId": "0", "name": "Aluminum (Mock)"},
      { "metalId": "1", "name": "Galvanized Steel (Mock)"},
      { "metalId": "2", "name": "Stainless Steel (Mock)"},
      { "metalId": "3", "name": "Titanium (Mock)"},
    ];
    return metals;
  }

  // extracted logic for mocking purposes
  getMockShops(): Shop[] {
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    return [
      { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      { 'shopId': 'shop2Id', 'name': 'Shop 2' },
    ];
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

  getMockShopId(): string {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest); //TODO enable when the service is running

    return 'dummyShopId';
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
}
