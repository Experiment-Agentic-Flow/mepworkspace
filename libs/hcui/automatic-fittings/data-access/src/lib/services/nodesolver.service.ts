import { Injectable, Inject } from '@angular/core';
import { GraphicalTakeoffConfig } from '../config/graphical-takeoff-config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NodeSolverService {
  constructor(
    @Inject(GraphicalTakeoffConfig) private env: GraphicalTakeoffConfig,
    public http: HttpClient,
    private logsFacade: LogsFacade
  ) {}
  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
  });

  public getSolution(message: any): Observable<any> {
    const url = this.env.nodesolverURI + `/api/v1/nodesolver/nodes`;

    return this.http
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
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // TODO: better job of transforming error for user consumption
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
}
