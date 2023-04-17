import { throwError, timer } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';
import { mergeMap, retryWhen } from 'rxjs/operators';

/**
 * Each request is retried for a given number of attempts, having a delay of given duration times the number of the attempt.
 * @param numberOfAttempts
 * @param scaledDuration
 */
export function retryRequestWithIncrementalDelay<T>(
  numberOfAttempts: number,
  scaledDuration: number
): (request: Observable<T>) => Observable<T> {
  return (request: Observable<T>) => {
    return request.pipe(
      retryWhen(
        mergeMap((error, i) => {
          const retryAttemptNumber = ++i;
          // if maximum number of retries have been met
          // or response is a status code we don't wish to retry, throw error
          if (retryAttemptNumber > numberOfAttempts) {
            return throwError(error);
          }

          return timer(scaledDuration * i);
        })
      )
    );
  };
}
