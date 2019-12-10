/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyPipe } from './product-property.pipe';
import { using } from 'jasmine-test-cases';
import { TestBed, getTestBed } from '@angular/core/testing';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

describe('PropertyPipe', () => {
  let injector: TestBed;
  let service: TranslateService;
  let pipe: PropertyPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot({})]
    }).compileComponents();

    injector = getTestBed();
    service = injector.get(TranslateService);

    pipe = new PropertyPipe(service);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(pipe).toBeTruthy();
  });

  using
    .cases(
      [NaN, 'unknown', null],
      [null, 'unknown', null],
      [undefined, 'unknown', null],
      ['-', 'unknown', null],
      ['Value', 'Value', null],
      [10, '10', null],
      ['Value', 'Value bar', ' bar'],
      [NaN, 'unknown', ' bar'],
      ['-', 'unknown', ' bar'],
      [10, '10 bar', ' bar']
    )
    .it('transform', (value, expectedValue, additionalValue) => {
      const resultValue = pipe.transform(value, additionalValue);

      expect(resultValue).toBe(expectedValue);
    });

  using
    .cases(
      ['Value', 'bar Value', 'bar '],
      [NaN, 'unknown', ' bar'],
      ['-', 'unknown', ' bar'],
      [10, 'bar 10', 'bar ']
    )
    .it('transform front value', (value, expectedValue, additionalValue) => {
      const resultValue = pipe.transform(value, additionalValue, true);

      expect(resultValue).toBe(expectedValue);
    });
});
