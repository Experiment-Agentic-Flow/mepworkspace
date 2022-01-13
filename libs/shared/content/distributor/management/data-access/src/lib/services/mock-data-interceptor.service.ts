import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { delay, filter, map } from 'rxjs/operators';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable({
  providedIn: 'root',
})
export class MockDataInterceptService implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    // const distributorUrl = 'cloud.dev.api.trimblecloud.com/topaz/distributor-relationship/v3';
    // const searchDistributorsIndex = request.url.indexOf(`${distributorUrl}/locations`);
    // const index = request.url.indexOf(distributorUrl);

    // if (searchDistributorsIndex === -1 && index >= 0) {
    //   const replaceUrl = 'api/distributors';
    //   const queryString = request.url.slice(index + distributorUrl.length);
    //   if (queryString !== '') {
    //     if (finalRequest.method === 'POST') {
    //       const newBody = { ...request.body };
    //       newBody.id = Guid.create().toString();
    //       finalRequest = request.clone({ url: replaceUrl, body: newBody });
    //       return next.handle(finalRequest).pipe(
    //         filter((event) => event instanceof HttpResponse),
    //         delay(1000), // Simulate real-world delay
    //         map((event: HttpResponse<any>) => {
    //           if (event.body.distributorMessage === 'ERROR') {
    //             throw new Error('Mock submit error');
    //           }
    //           return event;
    //         })
    //       );
    //     }
    //   } else {
    //     if (finalRequest.method === 'GET') {
    //       finalRequest = request.clone({ url: replaceUrl });
    //       return next.handle(finalRequest).pipe(
    //         filter((event) => event instanceof HttpResponse),
    //         map((event: HttpResponse<any>) => event.clone({ body: { items: event.body } }))
    //       );
    //     }
    //   }
    //   finalRequest = request.clone({ url: replaceUrl + queryString });
    // }

    return next.handle(finalRequest);
  }
}
