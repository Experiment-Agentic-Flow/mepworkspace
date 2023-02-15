import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsStateService } from './application-settings-state.service';

describe('ApplicationSettingsStateService', () => {
  const customerFacadeStub = <any>{
    selectedCustomer$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsStateService);
    expect(subject).toBeTruthy();
  });
});
