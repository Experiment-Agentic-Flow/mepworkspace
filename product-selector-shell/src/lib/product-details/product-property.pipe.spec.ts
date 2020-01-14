/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// TO_DO_RAI check uncomment them

// import { PropertyPipe } from './product-property.pipe';
// import { using } from 'jasmine-test-cases';
// import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
// import { TestBed, getTestBed } from '@angular/core/testing';

// describe('PropertyPipe', () => {
//   let injector: TestBed;
//   let pipe: PropertyPipe;
//   let service: TranslocoService;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [TranslocoTestingModule]
//     }).compileComponents();

//     injector = getTestBed();
//     service = injector.get(TranslocoService);

//     pipe = new PropertyPipe(service);
//   });

//   afterEach(() => {
//     TestBed.resetTestingModule();
//   });

//   it('should create', () => {
//     expect(pipe).toBeTruthy();
//   });

//   using
//     .cases(
//       [NaN, 'unknown', null],
//       [null, 'unknown', null],
//       [undefined, 'unknown', null],
//       ['-', 'unknown', null],
//       ['Value', 'Value', null],
//       [10, '10', null],
//       ['Value', 'Value bar', ' bar'],
//       [NaN, 'unknown', ' bar'],
//       ['-', 'unknown', ' bar'],
//       [10, '10 bar', ' bar']
//     )
//     .it('transform', (value, expectedValue, additionalValue) => {
//       const resultValue = pipe.transform(value, additionalValue);

//       expect(resultValue).toBe(expectedValue);
//     });

//   using
//     .cases(
//       ['Value', 'bar Value', 'bar '],
//       [NaN, 'unknown', ' bar'],
//       ['-', 'unknown', ' bar'],
//       [10, 'bar 10', 'bar ']
//     )
//     .it('transform front value', (value, expectedValue, additionalValue) => {
//       const resultValue = pipe.transform(value, additionalValue, true);

//       expect(resultValue).toBe(expectedValue);
//     });
// });
