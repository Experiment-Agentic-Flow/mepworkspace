import { TestBed, inject } from '@angular/core/testing';

import { RestLicenseService } from './rest-license.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';

describe('RestLicenseService', () => {
  beforeEach(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade},
        RestLicenseService,
        { provide: PersistConfigService, useValue: { }}]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));
});
