import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Shop, ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { from } from 'rxjs';
import { delay, skip } from 'rxjs/internal/operators';
import { concatMap } from 'rxjs/internal/operators';
//import { LogsFacade } from '@hcworkspace/shared/legacy/logger'; // TODO - add later, see feature flags

@Injectable({ providedIn: 'root' })
export class HvacShopDataService {
  constructor(
    @Inject(HvacSpecificationsConfig) private readonly config: HvacSpecificationsConfig,
    private readonly httpClient: HttpClient
  ) {}

  getAllShops(): Observable<Shop[]> {
    //return this.httpClient.get<Shop[]>(this.config.hvacShopDataURI + '/shops'); //TODO
    console.log('HvacShopDataService: ', 'getAllShops start');
    
    let availableShops: Shop[] = [
      { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      { 'shopId': 'shop2Id', 'name': 'Shop 2' },
    ];

    const myArray : Shop[][] = [
      availableShops, availableShops
    ];
    // TODO - how should this should actually be implemented?
    return from(myArray).pipe(
      skip(1),
      concatMap( item => {
        console.log("Getting shops; before delay");
        return of(item).pipe(delay(5000))
      })
    );
  }

  createShop(shopCreateRequest: ShopCreateRequest): Observable<string> {
    //return this.httpClient.post<string>(this.config.hvacShopDataURI + '/shops', shopCreateRequest); //TODO
    console.log('HvacShopDataService: ', 'createShop start');
    
    const myArray : string[] = [
      'shop3Id', 'shop4Id'
    ];
    // TODO - how should this should actually be implemented?
    return from(myArray).pipe(
      skip(1),
      concatMap( item => {
        console.log("Creating shop; before delay");
        return of(item).pipe(delay(5000))
      })
    );
  }
}
