import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SitesConfig } from './config/sitesConfig';
import { Observable } from 'rxjs';
import { Site } from '@hcworkspace/data-models/contract-management-models';

@Injectable()
export class SitesService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(@Inject(SitesConfig) private env: SitesConfig, private httpClient: HttpClient) {}

  getSites(): Observable<Site[]> {
    return this.httpClient.get<Site[]>(this.env.sitesURI, this.headers);
  }

  saveSite(site: Site): Observable<Site> {
    return this.httpClient.put<Site>(this.env.sitesURI, site, this.headers);
  }

  deleteSite(siteId: string) {
    return this.httpClient.delete(`${this.env.sitesURI}/${siteId}`, this.headers);
  }
}
