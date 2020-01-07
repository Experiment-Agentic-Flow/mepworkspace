import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings } from '../models/company-settings.model';
import { Observable, throwError, of } from 'rxjs';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { PersistConfig } from '../../config/models/PersistConfig';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { region } from '../../+state/license/customer.reducer';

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
    return this.httpClient.get<CompanySettings>(this.env.companySettingsURI + '/companysettings/' + accountId).pipe(
      catchError((error: Response) => {
        if (error.status === 404) {
          return of(<CompanySettings>{ region: '' as region });
        } else {
          return this.handleError('get Company Settings', error);
        }
      })
    );
  }

  addCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    return this.httpClient
      .post<CompanySettings>(this.env.companySettingsURI + '/companysettings/', settings)
      .pipe(catchError(error => this.handleError('save Company Settings', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
