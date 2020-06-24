import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { SystemwbsesEffects } from './systemwbses.effects';
import { LoadSystemwbses, SystemwbsesLoaded, SystemwbsesLoadError, CreateWbsType, WbsTypesSelected, WbsTypeCreateError, DeleteWbsType, WbsTypeDeleteError, UpdateWbsType, WbsTypeUpdateError, SelectWbsTypes, WbsTypeUpdated } from './systemwbses.actions';
import { HttpClientModule } from '@angular/common/http';
import { WbsService } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsTypeService } from '../../wbses/services/wbstype.service';
import { JsonPatch } from '../../CrudService';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';

describe('  ', () => {
  let actions: Observable<any>;
  let effects: SystemwbsesEffects;

  beforeEach(() => {
    const serviceStub: WbsTypeService = <any>{
      getWbsTypes() {
      },
      addHierarchy() {
        return of([]);
      },
      getWbsTypesByRootWorkBreakDownTypeId(id: string) {
      },
      delete: () => { },
      update: () => { },
    }

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        SystemwbsesEffects,
        DataPersistence,
        { provide: WbsTypeService, useFactory: () => serviceStub },
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(SystemwbsesEffects);
  });

  it('should work', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    let wbsType = new WbsTypeDto();
    wbsType.parentWorkBreakDownTypeId = '1';
    let wbsType1 = new WbsTypeDto();
    spyOn(serviceStub, 'getWbsTypes').and.returnValue(of([wbsType, wbsType1]));
    actions = hot('-a-|', { a: new LoadSystemwbses() });
    expect(effects.loadSystemwbses$).toBeObservable(hot('-a-|', { a: new SystemwbsesLoaded([wbsType1]) }));
  });

  it('updateWbsType$', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const systemWbses = new WbsTypeDto();
    const patch = new JsonPatch();
    spyOn(serviceStub, 'update').and.returnValue(of(systemWbses));

    actions = hot('-a-|', { a: new UpdateWbsType(systemWbses.id, patch) });
    expect(effects.updateWbsType$).toBeObservable(hot('-a-|', { a: new WbsTypeUpdated(systemWbses) }));
  });

  it('should emit an error action when there has been error loading system wbses', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const loadedSystemWbsesResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'getWbsTypes').and.returnValue(loadedSystemWbsesResponse);
    actions = hot('-a', { a: new LoadSystemwbses() });
    expect(effects.loadSystemwbses$).toBeObservable(hot('-a', { a: new SystemwbsesLoadError('error') }));
  });

  it('should emit actions for cost WbsTypeService created, with the payload of the created cost library', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const createdSystemWbsesResponse = cold('a', { a: <any>{ id: 'wbsType-id' } });
    spyOn(serviceStub, 'addHierarchy').and.callFake((wbsType) => {
      if (wbsType.id === 'wbsType-id') return createdSystemWbsesResponse;
    });
    actions = hot('-a', { a: new CreateWbsType(<any>{ id: 'wbsType-id' }) });
    expect(effects.createWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypesSelected(<any>{ id: 'wbsType-id' }) }));
  });

  it('should emit actions for cost WbsTypeService getWbsTypesByRootWorkBreakDownTypeId, with the payload of the selectWbsTypes', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const systemwbses = [new WbsTypeDto()];
    spyOn(serviceStub, 'getWbsTypesByRootWorkBreakDownTypeId').and.callFake((id) => {
      if (id === 'wbsType-id') return of(systemwbses);
    });
    actions = hot('-a', { a: new SelectWbsTypes('wbsType-id') });
    expect(effects.selectWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypesSelected(systemwbses) }));
  });

  it('should emit an error action when there has been error while loading created system wbses', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const createWbsTypeResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'addHierarchy').and.returnValue(createWbsTypeResponse);
    actions = hot('-a', { a: new CreateWbsType(<any>{ id: 'wbsType-id' }) });
    expect(effects.createWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypeCreateError('error') }));
  });
  
  it('should emit an error action when there has been error while loading selected system wbses', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const selectedWbsTypeResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'getWbsTypesByRootWorkBreakDownTypeId').and.returnValue(selectedWbsTypeResponse);
    actions = hot('-a', { a: new SelectWbsTypes(<any>{ id: 'wbsType-id' }) });
    expect(effects.selectWbsTypes$).toBeObservable(hot('-a', { a: new WbsTypeCreateError('error') }));
  });

  it('should emit an error action when there has been error while deleting system wbses', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const deletedWbsTypeResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'delete').and.returnValue(deletedWbsTypeResponse);
    actions = hot('-a', { a: new DeleteWbsType(<any>{ id: 'wbsType-id' }) });
    expect(effects.deleteWbsType$).toBeObservable(hot('-a', { a: new WbsTypeDeleteError('error') }));
  });

  it('should emit an error action when there has been error while updating system wbs', () => {
    const serviceStub = TestBed.get(WbsTypeService);
    const patch = new JsonPatch();
    const editedSystemWbsesResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'update').and.returnValue(editedSystemWbsesResponse);
    actions = hot('-a', { a: new UpdateWbsType(<any>{ id: 'wbsType-id' }, patch) });
    expect(effects.updateWbsType$).toBeObservable(hot('-a', { a: new WbsTypeUpdateError('error') }));
  });
});
