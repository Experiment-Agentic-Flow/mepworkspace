import { Observable } from "rxjs";
import { Inject, Injectable } from "@angular/core";
import { LuckinsDataAccessConfig } from "../config/luckins-data-access.config";
import { LuckinsHttpClientService } from "../http-client/luckins-http-client.service";

@Injectable({
  providedIn: 'root'
})
export class LuckinsSetupService {
  constructor(
    @Inject(LuckinsDataAccessConfig) private config: LuckinsDataAccessConfig,
    private luckinsHttpClient: LuckinsHttpClientService,
  ) {}

  createCustomer(customerName: string): Observable<string> {
    return this.luckinsHttpClient
      .post<string>(this.config.luckinsURI + '/luckins/customer', JSON.stringify(customerName), { responseType: 'text' as 'json' })
  }

  createContractManagementDb(): Observable<any> {
    return this.luckinsHttpClient
    .post<any>(this.config.contractManagementURI + '/createdatabase', null)
  }
}