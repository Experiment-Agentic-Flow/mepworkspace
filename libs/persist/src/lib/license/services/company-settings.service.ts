import { LogsFacade } from './../../../../../logger/src/lib/+state/logs.facade';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings } from '../models/CompanySettings';
import { of, Observable, throwError } from 'rxjs';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { PersistConfig } from '../../config/models/PersistConfig';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CompanySettingsService {
  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  getCompanySettings(accountId: string): Observable<CompanySettings> {
    // return this.httpClient
    //   .get<CompanySettings>(this.env.companySettingsURI + '/companysettings/getsettings/' + accountId)
    //   .pipe(catchError(error => this.handleError('get Region Settings', error)));

    let settings: CompanySettings = {
      region: 'United States',
      tenant: 'fakeTenant',
      luckinsIdentifier: '000000000000000000'
    };
    return of(settings);
  }

  addCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    // return this.httpClient
    //   .post<CompanySettings>(this.env.companySettingsURI + '/companysettings/addSettings', settings)
    //   .pipe(catchError(error => this.handleError('save Company Settings', error)));

    let settings2: CompanySettings = {
      region: settings.region,
      tenant: settings.tenant,
      luckinsIdentifier: settings.luckinsIdentifier
    };
    return of(settings2);
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
