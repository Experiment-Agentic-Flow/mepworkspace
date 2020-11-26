import { Observable } from "rxjs";
import { Inject, Injectable } from "@angular/core";
import { LuckinsConfig } from "../config/luckins.config";
import { LuckinsHttpClientService } from "@hcworkspace/shared/content-providers/luckins/data-access";
import { Region, RegionLanguage } from "../models/region";


@Injectable({
  providedIn: 'root'
})
export class LuckinsSetupService {
  constructor(
    @Inject(LuckinsConfig) private config: LuckinsConfig,
    private luckinsHttpClient: LuckinsHttpClientService,
  ) {}

  createCustomer(customerName: string, customerRegion: Region | RegionLanguage): Observable<string> {
    return this.luckinsHttpClient
      .post<string>(this.config.luckinsURIv2 + '/luckins/customer', JSON.stringify({ customerName, customerRegion }), { responseType: 'text' as 'json' })
  }

  createContractManagementDb(customerName: string, customerRegion: Region): Observable<any> { 
    //use 'name' for 'customerName' and 'format' for 'customerRegion' as in Jasper Infrastructure 
    //Jasper Infrastructure use 'GB' instead of 'UK'  
    let format: string = customerRegion;
    if (customerRegion === 'UK' ) {
      format = 'GB';
    }
    return this.luckinsHttpClient
      .post<any>(this.config.contractManagementURI + '/createdatabase', JSON.stringify({ name: customerName, format: format }))
  }
}