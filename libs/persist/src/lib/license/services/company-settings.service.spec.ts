import { TestBed } from '@angular/core/testing';

import { CompanySettingsService } from './company-settings.service';

describe('CompanySettingsService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: CompanySettingsService = TestBed.get(CompanySettingsService);
    expect(service).toBeTruthy();
  });
});
