import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsApiService } from './application-settings-state.service';

describe('ApplicationSettingsApiService', () => {
  const customerFacadeStub = <any>{
    selectedCustomer$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApplicationSettingsApiService, { provide: CustomerFacade, useFactory: () => customerFacadeStub }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsApiService);
    expect(subject).toBeTruthy();
  });
});
