import { TestBed } from '@angular/core/testing';

import { StringService } from './string.service';

describe('StringService', () => {
  let service: StringService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StringService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should produce clamped output from clampStringToLength', () => {
    const input = 'three word test';
    const expectedOutput = 'three...';
    const actualOutput = service.clampStringToLength(input, 6);
    expect(actualOutput).toEqual(expectedOutput);
  });

  it('should not produce clamped output from clampStringToLength with a long enough characterCount', () => {
    const input = 'three word test';
    const expectedOutput = input;
    const actualOutput = service.clampStringToLength(input, 15);
    expect(actualOutput).toEqual(expectedOutput);
  });

  it('should produce clamped output from clampStringToLength with a custom endingString', () => {
    const input = 'three word test';
    const expectedOutput = 'three<<<';
    const actualOutput = service.clampStringToLength(input, 6, '<<<');
    expect(actualOutput).toEqual(expectedOutput);
  });
});
