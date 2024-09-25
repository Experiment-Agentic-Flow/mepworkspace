import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MaterialSchedule } from '../../../../model/src/lib/models/schedule.model';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IMAGES_FOLDER, USER_KEY, STG_API_KEY, DEV_API_KEY, PROD_API_KEY } from './constants';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor(
    private httpClient: HttpClient,
    @Inject(BUILDING_DATA_BASE_URI) private baseUri: string,
    @Inject(ENVIRONMENT_TYPE) private environmentType: string
  ) {}

  getTree(): Observable<TreeNode[]> {
    return this.httpClient
      .get<TreeNode>(`${this.baseUri}/v1/tree/fab-2020`, { headers: this.createHeaders() })
      .pipe(map((tree) => tree.folders));
  }

  getScheduleDataById(id: string): Observable<MaterialSchedule> {
    return this.httpClient.get<MaterialSchedule>(`${this.baseUri}/v2/schedules/${id}`, {
      headers: this.createHeaders(IMAGES_FOLDER.SYSQUE),
    });
  }

  private createHeaders(imagesFolder: string = ''): HttpHeaders {
    return new HttpHeaders()
      .append('Content-Type', 'application/json')
      .append('accept', 'application/json')
      .append('user-Key', USER_KEY)
      .append('api-key', this.getApiKey())
      .append('imagesFolder', imagesFolder);
  }

  private getApiKey(): string {
    switch (this.environmentType) {
      case 'dev':
        return DEV_API_KEY;
      case 'stg':
        return STG_API_KEY;
      case 'prod':
        return PROD_API_KEY;
    }
  }

  getItems(searchWords: string, startIndex: number, recordCount: number) {
    const url = `${this.baseUri}/v1/fittingdata/query`;
    const payload = { searchWords: searchWords, startIndex: startIndex, recordCount: recordCount };

    return this.httpClient.post<any>(url, payload, { headers: this.createHeaders(IMAGES_FOLDER.SYSQUE) });
  }
}
