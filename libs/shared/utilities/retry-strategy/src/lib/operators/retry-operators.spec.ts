import { defer, EMPTY, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { retryRequestWithIncrementalDelay } from './retry-operators';

describe('retryRequestWithIncrementalDelay operator', () => {
  let requestCalledTimes: number;
  const requestSource = (successAt: number) => {
    return defer(() => {
      requestCalledTimes++;
      return requestCalledTimes < successAt ? throwError({ status: 500 }) : of(true);
    });
  };

  beforeEach(() => {
    requestCalledTimes = 0;
  });

  it('Request is retried 5 times and finally throws error', (done) => {
    const numberOfRetries = 2;
    const successRetryIndex = 10;
    const request = requestSource(successRetryIndex).pipe(
      retryRequestWithIncrementalDelay(numberOfRetries, 100),
      catchError(() => {
        expect(requestCalledTimes).toBe(numberOfRetries + 1);
        done();
        return EMPTY;
      })
    );

    request.subscribe(() => {});
  });

  it('Request is set to be retried 5 times and succeeds after 3 tries', (done) => {
    const numberOfRetries = 5;
    const successRetryIndex = 3;
    const request = requestSource(successRetryIndex).pipe(retryRequestWithIncrementalDelay(numberOfRetries, 100));

    request.subscribe(() => {
      expect(requestCalledTimes).toEqual(successRetryIndex);
      done();
    });
  });

  it('Request succeeds on first try and never retries', (done) => {
    const numberOfRetries = 5;
    const successRetryIndex = 0;
    const request = requestSource(successRetryIndex).pipe(retryRequestWithIncrementalDelay(numberOfRetries, 100));

    request.subscribe(() => {
      expect(requestCalledTimes).toEqual(1);
      done();
    });
  });
});
