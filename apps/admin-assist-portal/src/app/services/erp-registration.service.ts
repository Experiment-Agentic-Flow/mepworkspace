import { Inject, Injectable } from '@angular/core';
import { ERP_REGISTRATION_BASE_URI } from './token';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DistributorErpRegistration } from '../models/erp-registration-service/responses/distributor-erp-registration.model';

@Injectable({
  providedIn: 'root',
})
export class ErpRegistrationService {
  constructor(
    @Inject(ERP_REGISTRATION_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getDistributorErpRegistration(distributorId: string): Observable<DistributorErpRegistration> {
    return this.httpClient.get<DistributorErpRegistration>(
      `${this.baseUri}/DistributorErpRegistrations/${distributorId}`
    );
  }
}
