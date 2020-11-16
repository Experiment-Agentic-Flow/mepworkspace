import { TestBed, inject } from '@angular/core/testing';

import { SystemsResolverService } from './picklisteditor-resolve.service';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { PersistConfigService } from '@hcworkspace/persist';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { ActivatedRouteSnapshot } from '@angular/router';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

describe('PicklistEditorService', () => {
  let picklistEditorService: SystemsResolverService;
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

    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() {},
      pipe() {}
    };
    picklistServiceStub = <any>{ getSystems() {} };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SystemsResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: PicklistService, useFactory: () => picklistServiceStub }
      ]
    });
    picklistEditorService = TestBed.inject(SystemsResolverService);
  });

  it('should be created', inject([SystemsResolverService], (service: SystemsResolverService) => {
    expect(service).toBeTruthy();
  }));

  it('should get context from route.data', () => {
    const snapshot = new ActivatedRouteSnapshot();
    snapshot.data = { context: 'test' };
    const contextSpy = spyOn(picklistServiceStub, 'getSystems');

    picklistEditorService.resolve(snapshot);

    expect(contextSpy).toHaveBeenCalledWith('test');
  });
});
