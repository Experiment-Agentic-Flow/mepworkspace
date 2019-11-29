/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyPipe } from './product-property.pipe';
import { using } from 'jasmine-test-cases';
import { TranslocoService } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';

describe('PropertyPipe', () => {
  let pipe: PropertyPipe;
  let translateService: TranslocoService;
  beforeEach(() => {
    translateService = TestBed.get(TranslocoService);
    pipe = new PropertyPipe(translateService);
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
