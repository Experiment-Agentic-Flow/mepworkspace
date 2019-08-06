// import { TestBed, inject } from '@angular/core/testing';
// import { LuckinsHttpInterceptorHandler, LuckinsHttpHandlerService } from './luckinshttphandlerservice';
// import { HttpHandler, HttpBackend, HttpInterceptor } from '@angular/common/http';
// import { HttpluckinsinterceptService } from '../interceptors/httpluckinsintercept.service';
// import { Injector, InjectionToken } from '@angular/core';
// import { HttpClientTestingModule } from '@angular/common/http/testing';

// describe('LuckinsHttpInterceptorHandler', () => {
//   beforeEach(() =>
//     TestBed.configureTestingModule({
//       imports: [],
//       providers: [
//         LuckinsHttpInterceptorHandler,
//         {
//           provide: HttpHandler,
//           useFactory: () => ({})
//         },
//         {
//           provide: HttpluckinsinterceptService,
//           useFactory: () => ({})
//         }
//       ]
//     }));

//   it('should be created', inject([LuckinsHttpInterceptorHandler], (service: LuckinsHttpInterceptorHandler) => {
//     expect(service).toBeTruthy();
//   }));
// });

// describe('LuckinsHttpHandlerService', () => {
//   beforeEach(() =>
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [
//         LuckinsHttpHandlerService,
//         {
//           provide: HttpBackend,
//           useFactory: () => ({})
//         },
//         {
//           provide: Injector,
//           useFactory: () => ({})
//         },
//         {
//           provide: new InjectionToken<HttpInterceptor[]>(''),
//           useFactory: () => ({})
//         }
//       ]
//     }));

//   it('should be created', inject([LuckinsHttpHandlerService], (service: LuckinsHttpHandlerService) => {
//     expect(service).toBeTruthy();
//   }));
//});
