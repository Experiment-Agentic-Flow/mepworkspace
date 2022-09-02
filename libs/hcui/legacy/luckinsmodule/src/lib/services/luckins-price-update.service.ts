import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { LuckinsConfig } from '../config/luckins.config';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';
import { LuckinsHttpClientService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({
  providedIn: 'root',
})
export class LuckinsPriceUpdateService {
  constructor(
    @Inject(LuckinsConfig) private config: LuckinsConfig,
    private httpClient: HttpClient,
    private luckinsHttpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade
  ) {}

  checkForPriceUpdate(pricedItems: LuckinsItemPriceUpdate[]): Observable<LuckinsItemPriceUpdate[]> {
    return this.luckinsHttpClient
      .post(this.config.luckinsURI + '/luckins/checkForPriceUpdate', pricedItems)
      .pipe(catchError((error) => this.handleError('get Luckins checkForPriceUpdate', error)));
  }

  applyPriceUpdate(estimateId: string, priceUpdates: LuckinsItemPriceUpdate[]): Observable<boolean> {
    return this.httpClient
      .post<boolean>(this.config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId, priceUpdates)
      .pipe(catchError((error) => this.handleError('apply price updates for Luckins items', error)));
  }

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
