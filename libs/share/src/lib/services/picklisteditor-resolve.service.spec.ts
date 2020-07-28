import { TestBed, inject } from '@angular/core/testing';

import { SystemsResolverService } from './picklisteditor-resolve.service';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { PersistConfigService, ItemService } from '@hcworkspace/persist';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { ActivatedRouteSnapshot } from '@angular/router';
let picklistEditorService: SystemsResolverService;
let storeStub: Store<any>;
let itemServiceStub: ItemService;
describe('PicklistEditorService', () => {
  beforeEach(() => {
    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }


    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    itemServiceStub = <any>{ getSystems() {} };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        SystemsResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: PersistConfigService, useValue: {}},
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: ItemService, useFactory: () => itemServiceStub }
      ]
    });
    picklistEditorService = TestBed.get(SystemsResolverService);
  });

  it('should be created', inject([SystemsResolverService], (service: SystemsResolverService) => {
    expect(service).toBeTruthy();
  }));

  it('should get context from route.data', () => {
    let snapshot = new ActivatedRouteSnapshot();
    snapshot.data = {'context': 'test'};
    let contextSpy = spyOn(itemServiceStub, 'getSystems');

    picklistEditorService.resolve(snapshot);

    expect(contextSpy).toHaveBeenCalledWith('test');
  })
});
