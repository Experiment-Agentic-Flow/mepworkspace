import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { delay, filter, map } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

@Injectable({
  providedIn: 'root',
})
export class MockDataInterceptService implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    const distributorUrl = 'dev-topaz.mepdevelopment.net/distributor-relationship/v3';
    const index = request.url.indexOf(distributorUrl);
    if (index >= 0) {
      const replaceUrl = 'api/distributors';
      const queryString = request.url.slice(index + distributorUrl.length);
      if (queryString !== '') {
        if (finalRequest.method === 'GET') {
          finalRequest = request.clone({ url: replaceUrl });
          return next.handle(finalRequest).pipe(
            filter((event) => event instanceof HttpResponse),
            delay(2000), // Simulate real-world delay
            map((event: HttpResponse<any>) => event.clone({ body: this.applySearchQuery(event.body, queryString) }))
          );
        }

        if (finalRequest.method === 'POST') {
          finalRequest = request.clone({ url: replaceUrl + queryString });
          return next.handle(finalRequest).pipe(
            filter((event) => event instanceof HttpResponse),
            delay(1000), // Simulate real-world delay
            map((event: HttpResponse<any>) => {
              if (event.body.accountNumber === 'ERROR') {
                return throwError({ message: 'Mock submit error' });
              }
              return event;
            }),
            map((event: HttpResponse<any>) => event.clone({ body: this.mockSuccessfulConnectionRequest(event.body) }))
          );
        }
      }

      finalRequest = request.clone({ url: replaceUrl + queryString });
    }

    return next.handle(finalRequest);
  }

  private applySearchQuery(responseBody: any[], queryString: string) {
    const searchParams = new URLSearchParams(queryString);
    const zipCode = searchParams.get('zipCode');
    const distance = Number.parseInt(searchParams.get('distance'), 10);
    const industry = searchParams.get('industry');

    return responseBody
      .filter((distributor) => {
        return (
          (distance === -1 ||
            distributor.zipCodeDistances?.filter(
              (zipCodeDistance) => zipCodeDistance.zipCode === zipCode && zipCodeDistance.distance <= distance
            ).length > 0) &&
          distributor.industry === industry
        );
      })
      .map((distributor) => {
        return {
          ...distributor,
          distance: distributor.zipCodeDistances?.find((zipCodeDistance) => zipCodeDistance.zipCode === zipCode)
            ?.distance,
        };
      })
      .map((distributor) => {
        return {
          ...distributor,
          status: DistributorStatus.Available,
          distance: distributor.distance
            ? distributor.distance + (distributor.distance === 1 ? ' mile' : ' miles')
            : undefined,
        };
      });
  }

  mockSuccessfulConnectionRequest(responseBody: any): Distributor {
    const id = Guid.create().toString();
    return <any>{
      id: id,
      distributorId: id,
      distributorName: 'NEW',
      status: DistributorStatus.Submitted,
    };
  }
}
