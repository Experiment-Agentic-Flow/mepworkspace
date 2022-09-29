import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';

import { SystemwbsesEffects } from './systemwbses.effects';
import {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError,
  CreateWbsType,
  WbsTypesSelected,
  WbsTypeCreateError,
  DeleteWbsType,
  WbsTypeDeleteError,
  UpdateWbsType,
  WbsTypeUpdateError,
  SelectWbsTypes,
  WbsTypeUpdated,
  ImportItems,
  ItemsImported,
  ItemsImportError,
} from './systemwbses.actions';
import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsTypeService, WorkBreakdownStructuresConfig } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsTypeServiceStub } from "libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbstype.service.spec";
import { cold, hot } from 'jasmine-marbles';

describe('systemWbses.effects', () => {
  let actions: Observable<any>;
  let effects: SystemwbsesEffects;

  beforeEach(() => {
    // const serviceStub: WbsTypeService = <any>{
    //   getWbsTypes() {
    //   },
    //   addHierarchy() {
    //     return of([]);
    //   },
    //   getWbsTypesByRootWorkBreakDownTypeId(id: string) {
    //   },
    //   delete(id: string) { return of({});
    //   },
    //   update(id: string, patch: any) { return of({});},
    //   importItems: (rootWorkBreakDownTypeId : string ,formData: FormData) => true
    // }

    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule,
      ],
      providers: [
        SystemwbsesEffects,
        DataPersistence,
        WbsTypeServiceStub.provide(),
        {
          provide: WorkBreakdownStructuresConfig,
          useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' },
        },
        provideMockActions(() => actions),
      ],
    });

    effects = TestBed.inject(SystemwbsesEffects);
  });

  it('should work', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const wbsType = new WbsTypeDto();
    wbsType.parentWorkBreakDownTypeId = '1';
    wbsType.rootWorkBreakDownTypeId = 'xyz';

    const wbsType1 = new WbsTypeDto();
    wbsType1.id = '2';
    wbsType1.rootWorkBreakDownTypeId = '2';

    spyOn(serviceStub, 'getWbsTypes').and.returnValue(of([wbsType, wbsType1]) as any);
    actions = hot('-a-|', { a: new LoadSystemwbses() });
    expect(effects.loadSystemwbses$).toBeObservable(hot('-a-|', { a: new SystemwbsesLoaded([wbsType1]) }));
  });

  it('updateWbsType$', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const systemWbses = new WbsTypeDto();
    const patch = new JsonPatch();
    spyOn(serviceStub, 'update').and.returnValue(of(systemWbses) as any);

    actions = hot('-a-|', { a: new UpdateWbsType(systemWbses.id, patch) });
    expect(effects.updateWbsType$).toBeObservable(hot('-a-|', { a: new WbsTypeUpdated(systemWbses) }));
  });

  it('should emit an error action when there has been error loading system wbses', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const loadedSystemWbsesResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'getWbsTypes').and.returnValue(loadedSystemWbsesResponse as any);
    actions = hot('-a', { a: new LoadSystemwbses() });
    expect(effects.loadSystemwbses$).toBeObservable(hot('-a', { a: new SystemwbsesLoadError('error') }));
  });

  it('should emit actions for cost WbsTypeService created, with the payload of the created cost library', () => {
    // tslint:disable-next-line: deprecation
    const serviceStub = TestBed.get(WbsTypeService);
    const createdSystemWbsesResponse = cold('a', { a: <any>{ id: 'wbsType-id' } });
    spyOn(serviceStub, 'addHierarchy').and.callFake((wbsType) => {
      if (wbsType.id === 'wbsType-id') return createdSystemWbsesResponse;
    });
    actions = hot('-a', { a: new CreateWbsType(<any>{ id: 'wbsType-id' }) });
    expect(effects.createWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypesSelected(<any>{ id: 'wbsType-id' }) }));
  });

  it('should emit actions for cost WbsTypeService getWbsTypesByRootWorkBreakDownTypeId, with the payload of the selectWbsTypes', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const systemwbses = [new WbsTypeDto()];
    spyOn(serviceStub, 'getWbsTypesByRootWorkBreakDownTypeId').and.callFake((id) => {
      if (id === 'wbsType-id') return of(systemwbses);
    });
    actions = hot('-a', { a: new SelectWbsTypes('wbsType-id') });
    expect(effects.selectWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypesSelected(systemwbses) }));
  });

  it('should emit an error action when there has been error while loading created system wbses', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const createWbsTypeResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'addHierarchy').and.returnValue(createWbsTypeResponse as any);
    actions = hot('-a', { a: new CreateWbsType(<any>{ id: 'wbsType-id' }) });
    expect(effects.createWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypeCreateError('error') }));
  });

  it('should emit an error action when there has been error while loading selected system wbses', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const selectedWbsTypeResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'getWbsTypesByRootWorkBreakDownTypeId').and.returnValue(selectedWbsTypeResponse as any);
    actions = hot('-a', { a: new SelectWbsTypes(<any>{ id: 'wbsType-id' }) });
    expect(effects.selectWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypeCreateError('error') }));
  });

  it('should emit an error action when there has been error while deleting system wbses', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const deletedWbsTypeResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'delete').and.returnValue(deletedWbsTypeResponse as any);
    actions = hot('-a', { a: new DeleteWbsType(<any>{ id: 'wbsType-id' }) });
    expect(effects.deleteWbsType$).toBeObservable(hot('-a', { a: new WbsTypeDeleteError('error') }));
  });

  it('should emit an error action when there has been error while updating system wbs', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const patch = new JsonPatch();
    const editedSystemWbsesResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'update').and.returnValue(editedSystemWbsesResponse as any);
    actions = hot('-a', { a: new UpdateWbsType(<any>{ id: 'wbsType-id' }, patch) });
    expect(effects.updateWbsType$).toBeObservable(hot('-a', { a: new WbsTypeUpdateError('error') }));
  });

  it('importItems$', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const systemWbses = new WbsTypeDto();

    spyOn(serviceStub, 'importItems').and.returnValue(of(true) as any);

    actions = hot('-a-|', { a: new ImportItems(systemWbses.id, new FormData()) });
    expect(effects.importItems$).toBeObservable(hot('-a-|', { a: new ItemsImported(true) }));
  });

  it('should emit an error action when there has been error importing items', () => {
    const serviceStub = TestBed.inject(WbsTypeService);
    const response = cold('#', null, 'error');
    const systemWbses = new WbsTypeDto();
    spyOn(serviceStub, 'importItems').and.returnValue(response as any);
    actions = hot('-a', { a: new ImportItems(systemWbses.id, new FormData()) });
    expect(effects.importItems$).toBeObservable(hot('-a', { a: new ItemsImportError('error') }));
  });
});
