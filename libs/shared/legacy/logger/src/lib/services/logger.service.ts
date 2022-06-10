import { Injectable, Inject } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Log } from '../+state/logs.reducer';
import { Observable, of } from 'rxjs';
import { LoggerConfig } from '../config/logger.config';
import { LoggerConfigService } from './logger-config.service';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LoggerService {
  constructor(
    @Inject(LoggerConfigService) private env: LoggerConfig,
    private httpClient: HttpClient,
    private toastService: ToastService
  ) {}

  getLogs() {
    //logic to get logs here
    return of(this.getMockLogs());
  }

  saveLog(type: string, message: string): Observable<Log> {
    let log: Log = {
      id: type + Date.now(),
      type: type,
      message: type + ': ' + message,
      occured: new Date(),
    };

    if (log.type === 'error' && this.env.showToasts) {
      this.toastService.createToast(log.message, type);
    }

    //does nothing but return log for now, redux adds 'new' log to state, replace with below when api is ready
    return of(log);
    //   return this.httpClient.post<Log>(this.env.loggerURI + '/logs',log).pipe(

    //    catchError(this.handleError('createLog', log))
    //  );
  }

  // put this one in to handle the 'remove from takeoff' which is different from what's happening in saveLog
  saveShowMessage(type: string, message: string): Observable<Log> {
    let log: Log = {
      id: type + Date.now(),
      type: type,
      message: type + ': ' + message,
      occured: new Date(),
    };

    if (message != null) {
      // Don't pop up a toast with "null" message
      this.toastService.createToast(log.message, type);
    }
    return of(log);
  }

  private getMockLogs() {
    const mockErrors: Array<Log> = [
      {
        id: 'mocklog1',
        type: 'error',
        message: 'Mock Error 1',
        occured: new Date(),
      },
      {
        id: 'mocklog2',
        type: 'success',
        message: 'Mock Success 1',
        occured: new Date(),
      },
    ];
    return mockErrors;
  }

  /*   /!**
 * Handle Http operation that failed.
 * Let the app continue.
 * @param operation - name of the operation that failed
 * @param result - optional value to return as the observable result
 *!/
private handleError<T> (operation = 'operation', result?: T) {
  return (error: any): Observable<T> => {

    // TODO: send the error to remote logging infrastructure
    console.error(error); // log to console instead

    // TODO: better job of transforming error for user consumption
    this.toastService.createToast('${operation} failed: ${error.message}', 'error');
    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}*/
}
