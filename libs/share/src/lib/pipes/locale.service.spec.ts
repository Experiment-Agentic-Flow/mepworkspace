import { TestBed } from '@angular/core/testing';

import { LocaleService } from './locale.service';

describe('LocaleService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LocaleService = TestBed.get(LocaleService);
    expect(service).toBeTruthy();
  });

  it('should return a US country code', () => {
    const service: LocaleService = TestBed.get(LocaleService);
    expect(service.getCountryCode()).toBe('en-US');
  });

  it('should return a USD currency code', () => {
    const service: LocaleService = TestBed.get(LocaleService);
    expect(service.getCurrencyCode()).toBe('USD');
  });
});
