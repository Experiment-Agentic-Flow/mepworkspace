import { Injectable, Inject } from '@angular/core';
import { GraphicalTakeoffConfigService } from '../config/GraphicalTakeoffConfigService';
import { GraphicalTakeoffConfig } from '../config/GraphicalTakeoffConfig';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NodesolverService {
  constructor(
    @Inject(GraphicalTakeoffConfigService) private env: GraphicalTakeoffConfig,
    public http: HttpClient,
    private logsFacade: LogsFacade,) {}

  public getNode( message: string): Observable<any> {

    const url = this.env.nodesolverURI + `/api/v1/nodesolver/nodes`;

    return this.http.post(url, message).pipe(catchError(this.handleError('get nodes', null)))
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
}
