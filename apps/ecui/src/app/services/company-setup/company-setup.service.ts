import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Service responsible for handling company setup operations
 */
@Injectable({
  providedIn: 'root',
})
export class CompanySetupService {
  constructor(private httpClient: HttpClient) {}

  /**
   * Calls the backend API endpoint that both initiates and checks the import process
   * 
   * @returns Observable<string> with the current status from the backend
   */
  public importCostLibraryCompanyDataAndCheckStatus(): Observable<string> {
    return this.httpClient.post<string>(`${environment.costLibraryURI}/companysetup`, {});
  }


   /**
   * Calls the backend API endpoint that both initiates and checks the import process
   * 
   * @returns Observable<string> with the current status from the backend
   */
  public importUnitsCompanyDataAndCheckStatus(): Observable<string> {
    return this.httpClient.post<string>(`${environment.unitURI}/companysetup`, {});
  }
}