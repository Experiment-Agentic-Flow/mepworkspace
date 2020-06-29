import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";
import { Inject, Injectable } from "@angular/core";
import { LogsFacade } from "@hcworkspace/logger";
import { LuckinsDataAccessConfig } from "../config/luckins-data-access.config";
import { LuckinsHttpClientService } from "../http-client/luckins-http-client.service";

@Injectable({
  providedIn: 'root'
})
export class LuckinsSetupService {
  constructor(
    @Inject(LuckinsDataAccessConfig) private config: LuckinsDataAccessConfig,
    private luckinsHttpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade
  ) {}

  createCustomer(customerName: string): Observable<string> {
    const headers = {
      responseType: 'text' as 'json'
    };
    return this.luckinsHttpClient
      .post<string>(this.config.luckinsURI + '/luckins/customer', JSON.stringify(customerName), headers)
      .pipe(catchError(error => this.handleError('Luckins createCustomer', error)));
  }

  createContractManagementDb(): Observable<boolean> {
    return this.luckinsHttpClient
    .post<string>(this.config.contractManagementURI + '/createdatabase', null)
    .pipe(catchError(error => this.handleError('create Contract Management database', error)));
  }

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}