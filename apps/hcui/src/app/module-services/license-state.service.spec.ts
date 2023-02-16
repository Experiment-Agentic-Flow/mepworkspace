import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

import { LicenseStateService } from './license-state.service';

describe('LicenseStateService', () => {
  let service: LicenseStateService;
  let licenseFacade: LicenseFacade; 

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade);
    licenseFacade.license$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [{ provide: LicenseFacade, useValue: licenseFacade }],
    });
    service = TestBed.inject(LicenseStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
