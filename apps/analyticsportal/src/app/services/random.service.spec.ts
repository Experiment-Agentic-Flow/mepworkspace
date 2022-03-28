import { TestBed } from '@angular/core/testing';

import { RandomService } from './random.service';

describe('RandomService', () => {
  let service: RandomService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RandomService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should produce a string from a call to getRandomFirstName', () => {
    const actualOutput = service.getRandomFirstName();
    expect(actualOutput).toBeTruthy();
  });

  it('should produce a string from a call to getRandomFullName', () => {
    const actualOutput = service.getRandomFullName();
    expect(actualOutput).toBeTruthy();
  });

  it('should produce a string from a call to getRandomLastName', () => {
    const actualOutput = service.getRandomLastName();
    expect(actualOutput).toBeTruthy();
  });

  it('should produce a string from a call to getRandomPhrase', () => {
    const actualOutput = service.getRandomPhrase();
    expect(actualOutput).toBeTruthy();
  });
});
