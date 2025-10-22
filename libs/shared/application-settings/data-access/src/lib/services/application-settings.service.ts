import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsService {
  serviceURI: string;
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) {
    this.serviceURI = this.applicationSettingsBaseURI + '/companydata';
  }

  getApplicationSettings(): Observable<ApplicationSettings> {
    return this.httpClient
      .get<ApplicationSettings>(this.serviceURI)
      .pipe(catchError((error) => this.handleError(error)));
  }

  saveApplicationSettings(settings: ApplicationSettings): Observable<ApplicationSettings> {
    return this.httpClient
      .post<ApplicationSettings>(this.serviceURI, settings)
      .pipe(catchError((error) => this.handleError(error)));
  }

   getCompanyDetails(customerId :string): Observable<CompanyDetails> {
    return this.httpClient
      .get<CompanyDetails>(`${this.applicationSettingsBaseURI}/companydetails?customerId=${customerId}`);
  }

  saveCompanyDetails(companyDetails: CompanyDetails): Observable<CompanyDetails> {
    return this.httpClient
      .post<CompanyDetails>(this.applicationSettingsBaseURI + '/companydetails', companyDetails);

  }

  private handleError(error): Observable<any> {
    this.mepToastService.error('Something went wrong. Please try again later.');
    return throwError(() => error);
  }
}
