// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { TestBed } from '@angular/core/testing';
// import { UserConfig } from './user-config';
// import { Params } from '@angular/router';
// import { using } from 'jasmine-test-cases';

// let userConfig: any;

// describe('UserConfig', () => {
//   beforeEach(() => {
//     userConfig = TestBed.configureTestingModule({
//       providers: [UserConfig]
//     }).get(UserConfig);
//   });

//   afterEach(() => {
//     TestBed.resetTestingModule();
//   });

//   it('Create provider', () => {
//     expect(userConfig).toBeDefined();
//   });

//   using
//     .cases(
//       [
//         {
//           accessToken: 'testToken',
//           region: 'testRegion',
//           resultBoundObjectName: 'testBoundObject',
//           uILanguage: 'testLanguage',
//           trimbleID: 'testTrimbleID',
//           systemTypes: 'systemTypes'
//         },
//         'testToken',
//         'testRegion',
//         'testBoundObject',
//         'testLanguage',
//         'testTrimbleID',
//         'systemTypes',
//         'inputObject'
//       ],
//       [
//         null,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         'inputObject'
//       ],
//       [
//         {},
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         'inputObject'
//       ],
//       [
//         {},
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         undefined,
//         'wrongInputObjectName'
//       ]
//     )
//     .it(
//       'Set parameters',
//       (
//         inputObject,
//         accessToken,
//         region,
//         resultObject,
//         language,
//         trimbleId,
//         systemTypes,
//         inputObjectName
//       ) => {
//         const params = new URL('http://test.com/');
//         window[inputObjectName] = inputObject;
//         if (inputObjectName !== 'wrongInputObjectName') {
//           params.searchParams.set('input_object_name', inputObjectName);
//         }
//         const resultObjectName = UserConfig.setBoundObject(params);

//         expect(UserConfig.accessToken).toBe(accessToken);
//         expect(UserConfig.region).toBe(region);
//         expect(UserConfig.resultBoundObjectName).toBe(resultObject);
//         expect(UserConfig.language).toBe(language);
//         expect(UserConfig.trimbleId).toBe(trimbleId);
//         expect(UserConfig.systemTypes).toBe(systemTypes);
//         expect(resultObjectName).toBe(resultObject);
//       }
//     );
// });
