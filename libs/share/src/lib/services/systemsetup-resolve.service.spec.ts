import { TestBed, inject } from '@angular/core/testing';

import { SystemsetupResolveService } from './systemsetup-resolve.service';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '@hcworkspace/persist';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

describe('SystemsetupResolveService', () => {
  let storeStub: Store<any>;
  let picklistServiceStub: PicklistService;
  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() {},
      saveLog(op, msg) {}
    };

    picklistServiceStub = <any>{ getEstimateSystemSetup() {} };
    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() {},
      pipe() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SystemsetupResolveService,
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: PicklistService, useFactory: () => picklistServiceStub }
      ]
    });
  });

  it('should be created', inject([SystemsetupResolveService], (service: SystemsetupResolveService) => {
    expect(service).toBeTruthy();
  }));

  it('should call getEstimateSystemSetup', () => {
    const service = TestBed.inject(SystemsetupResolveService);
    const setupSpy = spyOn(picklistServiceStub, 'getEstimateSystemSetup');

    service.resolve();

    expect(setupSpy).toHaveBeenCalled();
  });
});
