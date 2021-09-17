import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DistributorManagementConfig } from './config/distributorManagementConfig';
import { Distributor } from './models/distributor';

@Injectable({
  providedIn: 'root',
})
export class DistributorManagementService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(
    @Inject(DistributorManagementConfig) private env: DistributorManagementConfig,
    private httpClient: HttpClient
  ) {}

  getMyDistributors(): Observable<Distributor[]> {
    return this.httpClient.get<Distributor[]>(this.env.distributorManagementURI, this.headers);
  }
}
