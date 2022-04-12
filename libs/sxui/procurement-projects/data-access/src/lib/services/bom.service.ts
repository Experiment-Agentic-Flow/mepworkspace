import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

import { BomConfig } from '../config/bomConfig';

@Injectable({
  providedIn: 'root',
})
export class BomService {
  constructor(@Inject(BomConfig) private config: BomConfig, private httpClient: HttpClient) {}

  getBoms(projectId: string) {
    return this.httpClient.get<BomModel[]>(`${this.config.contentProcurementManagerURI}/${projectId}`);
  }

  getBomsCount(projectId: string) {
    return this.httpClient.get<number>(`${this.config.contentProcurementManagerURI}/count/${projectId}`);
  }
}
