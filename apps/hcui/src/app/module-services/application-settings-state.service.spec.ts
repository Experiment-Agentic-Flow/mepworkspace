import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ApplicationSettingsApiService } from './application-settings-state.service';

describe('ApplicationSettingsApiService', () => {
  const customerFacadeStub = <any>{
    selectedCustomer$: of(),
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
