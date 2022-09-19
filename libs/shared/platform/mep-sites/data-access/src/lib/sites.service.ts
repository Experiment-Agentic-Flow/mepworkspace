import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SitesConfig } from './config/sitesConfig';
import { Observable } from 'rxjs';
import { Site } from '@hcworkspace/shared/platform/mep-sites/model';

@Injectable()
export class SitesService {
  constructor(@Inject(SitesConfig) private env: SitesConfig, private httpClient: HttpClient) {}

  getSites(): Observable<Site[]> {
    return this.httpClient.get<Site[]>(this.env.sitesURI);
  }

  saveSite(site: Site): Observable<Site> {
    return this.httpClient.put<Site>(this.env.sitesURI, site);
  }

  deleteSite(siteId: string) {
    return this.httpClient.delete(`${this.env.sitesURI}/${siteId}`);
  }
}
