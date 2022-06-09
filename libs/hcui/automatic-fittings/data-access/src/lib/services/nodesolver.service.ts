import { Injectable, Inject } from '@angular/core';
import { AutoFittingsConfig } from '../config/auto-fittings.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NodeSolverService {
  constructor(
    @Inject(AutoFittingsConfig) private autoFittingsConfig: AutoFittingsConfig,
    public httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
  });

  public getSolution(message: any): Observable<any> {
    const url = this.autoFittingsConfig.nodeSolverURI + `/api/v1/nodesolver/nodes`;

    return this.httpClient
      .post(url, message, { headers: this.headers })
      .pipe(catchError(this.handleError('get nodes', null)));
  }

  /**
   * Handle Http operation that failed.
   * Let the app continue.
   * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation: string, result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }
}
