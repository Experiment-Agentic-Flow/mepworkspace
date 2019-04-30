import * as request from 'request';
import { bindCallback, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export class SeedDataUtils
{
  login(username: string, password: string, customerId: string): Observable<string> {
    return this.post<{ accessToken: string }>(
      'https://dev-services.trimbleplatform.ninja/authentications/authentication',
      { userName: username, password: password }).pipe(
        map(response => response.accessToken)
      );
  }

  post<T>(url: string, requestBody: any): Observable<T> {
    const func = bindCallback(request.post);
    return func({ url, body: requestBody, json: true }).pipe(
      map(([error, response, responseBody]) => responseBody)
    );
  }
}