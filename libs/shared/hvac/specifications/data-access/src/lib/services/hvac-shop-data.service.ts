import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Shop, ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';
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

  getAllShops(): Observable<Shop[]> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'getAllShops start'); //TODO remove
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO enable when the service is running

    let availableShops: Shop[] = [
      { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      { 'shopId': 'shop2Id', 'name': 'Shop 2' },
    ];

    return of(availableShops).pipe(
      delay(5000),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shops retrieved:', availableShops); //TODO remove
        return of(item);
      })
    );
  }

  createShop(shopCreateRequest: ShopCreateRequest): Observable<string> {
    console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'createShop start');
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest); //TODO enable when the service is running
    
    let shopId: string = 'shop3Id';
    return of(shopId).pipe(
      delay(5000),
      concatMap( item => {
        console.log(new Date().toLocaleTimeString(), 'HvacShopDataService:', 'Shop created with id: ', shopId); //TODO remove
        return of(item);
      })
    );
  }
}
