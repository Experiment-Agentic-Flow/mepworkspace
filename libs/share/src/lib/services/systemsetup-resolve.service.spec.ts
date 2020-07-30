import { TestBed, inject } from '@angular/core/testing';

import { SystemsetupResolveService } from './systemsetup-resolve.service';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService, ItemService } from '@hcworkspace/persist';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
let picklistSetupEstimateService: SystemsetupResolveService;
let storeStub: Store<any>;
let itemServiceStub: ItemService;
describe('SystemsetupResolveService', () => {
  beforeEach(() => {
    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    itemServiceStub = <any>{ getEstimateSystemSetup() {} };
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        SystemsetupResolveService,
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {}},
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: ItemService, useFactory: () => itemServiceStub }
      ]
    });
  });

  it('should be created', inject([SystemsetupResolveService], (service: SystemsetupResolveService) => {
    expect(service).toBeTruthy();
  }));

  it('should call getEstimateSystemSetup', () => {
    const service = TestBed.get(SystemsetupResolveService);
    let setupSpy = spyOn(itemServiceStub, 'getEstimateSystemSetup');

    service.resolve();

    expect(setupSpy).toHaveBeenCalled();
  })
});
