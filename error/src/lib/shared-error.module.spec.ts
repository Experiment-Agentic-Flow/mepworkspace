// /*!
//  * Copyright (c) Trimble Inc. All rights reserved.
//  */
// import { TestBed, inject } from '@angular/core/testing';
// import { SharedErrorModule, HttpLoaderFactory } from './shared-error.module';
// import {
//   TranslateService,
//   TranslateModule,
//   TranslateLoader
// } from '@ngx-translate/core';
// import { HttpClient } from '@angular/common/http';
// import { HttpClientTestingModule } from '@angular/common/http/testing';

// describe('SharedErrorModule', () => {
//   let translateService: TranslateService;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [
//         SharedErrorModule,
//         HttpClientTestingModule,
//         TranslateModule.forRoot({
//           loader: {
//             provide: TranslateLoader,
//             useFactory: HttpLoaderFactory,
//             deps: [HttpClient]
//           }
//         })
//       ]
//     }).compileComponents();
//   });

//   beforeEach(inject([TranslateService], (service: TranslateService) => {
//     translateService = service;
//     translateService.setDefaultLang('en');
//   }));

//   afterEach(() => {
//     TestBed.resetTestingModule();
//   });

//   it('should create module', () => {
//     expect(SharedErrorModule).toBeDefined();
//   });
// });
