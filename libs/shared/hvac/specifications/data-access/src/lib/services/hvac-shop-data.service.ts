import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Metal, Shop, ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
//import { LogsFacade } from '@hcworkspace/shared/legacy/logger'; // TODO - add later, see feature flags

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

@Injectable({ providedIn: 'root' })
export class HvacShopDataService {
  constructor(
    @Inject(HvacSpecificationsConfig) private readonly config: HvacSpecificationsConfig,
    private readonly httpClient: HttpClient
  ) {}

  getMetals(): Metal[] {
    const metals: Metal[] = [
      { "metalId": "0", "name": "Aluminum (Mock)"},
      { "metalId": "1", "name": "Galvanized Steel (Mock)"},
      { "metalId": "2", "name": "Stainless Steel (Mock)"},
      { "metalId": "3", "name": "Titanium (Mock)"},
    ];
    return metals;
  }

  getAllShops(): Observable<Shop[]> {
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO
    console.log("Before sleep getAllShops");
    sleep(500);
    console.log("After sleep getAllShops");
    let availableShops: Shop[] = [
        { "shopId": "shop1Id", "name": "Shop 1" },
        { "shopId": "shop2Id", "name": "Shop 2" },
    ];
    return of(availableShops);
  }

  createShop(shopCreateRequest: ShopCreateRequest): Observable<string> {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest); //TODO
    console.log("Before sleep createShop");
    sleep(500);
    console.log("After sleep createShop");
    return of("shop3Id");
  }

  getAllMetals(shopId: string): Observable<Metal[]> {
    //return this.httpClient.get<Metal[]>(`${this.config.hvacShopDataURI}/metals/${shopId}`); //TODO

    sleep(500);
    return of(this.getMetals());
  }
}
