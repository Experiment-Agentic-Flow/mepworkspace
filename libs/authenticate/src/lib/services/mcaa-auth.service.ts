import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { AuthState } from '@hcworkspace/persist';
import { catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable()
export class McaaAuthService {
  private webLemUrl = 'http://localhost:49792/v1/members/';  // TODO!!!: URL & endpoints TBC, then move into environment.ts

  constructor(private httpClient: HttpClient, private store: Store<{ auth: AuthState }>, private logsFacade: LogsFacade) { }

  isTokenValid(token: string) {
    return this.httpClient.get(this.webLemUrl + '/ValidateToken?membertoken=' + token).pipe(
      catchError(this.handleError('McaaAuthService.isTokenValid', false)
      ));
  }

  hasTokenExpired(token: string) {
    return this.httpClient.get(this.webLemUrl + '/HasTokenExpired?membertoken=' + token).pipe(
      catchError(this.handleError('McaaAuthService.hasTokenExpired', false)
      ));
  }

  /**
  * Handle failed HTTP operation.
  * Let the app continue.
  * @param operation - Name of the operation that failed
  * @param result - Optional value to return as the observable result
  **/
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // TODO: Send the error to remote logging infrastructure
      console.error(error); // Log to console instead

      // TODO: Better job of transforming error for user consumption
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');

      // Let the app keep running by returning an empty result
      return of(result as T);
    };
  }
}