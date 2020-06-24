// import { LuckinsHttpClientService, HTTP_LUCKINS_INTERCEPTORS } from './luckins-http-client.service';
// import { of } from 'rxjs';
// import { TestBed, inject } from '@angular/core/testing';
// import { LuckinsHttpInterceptService } from '../interceptors/luckins-http-intercept.service';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { IpAddressFacade } from '@hcworkspace/ipaddress';
// import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

// describe('LuckinshttpclientService', () => {
//   let service: LuckinsHttpClientService;

//   const httpbackend = <any>{
//     handle() {
//       return of();
//     }
//   };
//   const injector = <any>{
//     get() {
//       return of();
//     }
//   };

//   const ipAddressFacade: IpAddressFacade = <any>{
//     get userIpAddress$() {
//       return of('10.0.75.1');
//     }
//   };

//   const applicationSettingsFacade: ApplicationSettingsFacade = <any>{
//     get companySettings$() {
//       return of(<any>{});
//     }
//   };

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [
//         LuckinsHttpInterceptService,
//         {
//           provide: HTTP_LUCKINS_INTERCEPTORS,
//           useClass: LuckinsHttpInterceptService,
//           multi: true
//         },
//         {
//           provide: IpAddressFacade,
//           useFactory: () => ipAddressFacade
//         },
//         {
//           provide: ApplicationSettingsFacade,
//           useFactory: () => applicationSettingsFacade
//         }
//       ]
//     });
//     service = new LuckinsHttpClientService(httpbackend, injector);
//   });

//   it('should be defined', () => {
//     expect(service).toBeDefined();
//   });

//   it('should remove luckins interceptor on disableLuckinsInterceptor', inject(
//     [LuckinsHttpClientService, HttpTestingController],
//     (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
//       http
//         .disableLuckinsInterceptor()
//         .get('/data')
//         .subscribe(response => {
//           expect(response).toBeTruthy();
//         });

//       const req = httpMock.expectOne('/data');
//       expect(req.request.headers.has('Luckins')).toEqual(false);
//       expect(req.request.method).toEqual('GET');

//       req.flush({});
//       httpMock.verify();
//     }
//   ));
// });
