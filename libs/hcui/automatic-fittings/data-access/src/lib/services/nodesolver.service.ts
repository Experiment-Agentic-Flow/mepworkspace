import { Injectable, Inject } from '@angular/core';
import { AutoFittingsConfig } from '../config/auto-fittings.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NodeSolverService {
  constructor(
    @Inject(AutoFittingsConfig) private autoFittingsConfig: AutoFittingsConfig,
    public httpClient: HttpClient
  ) {}

  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
  });

  public getSolution(message: any): Observable<any> {
    const url = this.autoFittingsConfig.nodeSolverURI + `/api/v1/nodesolver/nodes`;

    return this.httpClient
      .post(url, message, { headers: this.headers });
  }
}
