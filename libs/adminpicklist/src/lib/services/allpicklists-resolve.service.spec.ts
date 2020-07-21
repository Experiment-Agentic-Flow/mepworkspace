import { TestBed, inject } from '@angular/core/testing';

import { AllpicklistsResolveService  } from './allpicklists-resolve.service';
import { PersistConfigService, ItemService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { MepFeatureConfigService } from 'libs/mepfeature/src/lib/config/MepFeatureConfigService';
let allpicklistsResolveService: AllpicklistsResolveService;
let storeStub: Store<any>;
describe('AllpicklistsService', () => {
  beforeEach(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }


    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        AllpicklistsResolveService,
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade},
        {provide: PersistConfigService, useValue: {}},
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: ItemService, useValue: {} }
      ]
    });
    allpicklistsResolveService = TestBed.get(AllpicklistsResolveService);
  });

  it('should be created', inject([AllpicklistsResolveService], (service: AllpicklistsResolveService) => {
    expect(service).toBeTruthy();
  }));
});
