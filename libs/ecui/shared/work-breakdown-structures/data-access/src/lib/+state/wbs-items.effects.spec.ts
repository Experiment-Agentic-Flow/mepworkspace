import { TestBed, async } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';

import { WbsItemsEffects } from './wbs-items.effects';
import {
  LoadWbsItems,
  WbsItemsLoaded,
  CreateWbsItem,
  WbsItemCreated,
  WbsItemDelete,
  WbsItemDeleted,
  WbsItemsLoadError,
  WbsItemDeleteError,
  WbsItemEdit,
  WbsItemEdited,
} from './wbs-items.actions';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsItem } from './wbs-items.reducer';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { WbsDto } from '../models/dto/wbs';
import { WbsService } from '../services/wbs.service';
import { hot, cold } from 'jasmine-marbles';

describe('WbsItemsEffects', () => {
  let actions: Observable<any>;
  let effects: WbsItemsEffects;

  beforeEach(() => {
    const mockWbsService = jasmine.createSpyObj('WbsService', ['getWbses']);
    mockWbsService.getWbses.and.returnValue(of([]) as any);

    const wbsServiceStub: WbsService = <any>{
      getWbses() {
        return of([]);
      },
      add: (wbsItem: WbsItem) => {},
      delete: () => {},
      update: (id: string, patch: JsonPatch) => {},
      getAllWbsEstimateIntersects: (estimateId: string) => of([]),
      getWbsEstimateIntersects: (estimateId: string, wbsTypeId: string) => of({}),
      addWbsEstimateIntersects: (items: object[]) => of([]),
      updateWbsEstimateIntersect: (items: object[]) => of([]),
      deleteWbsEstimateIntersect: (items: object[]) => of(true),
      deleteIntersectsByEstimate: (estimateId: string) => of(true),
      restoreIntersectsByEstimate: (estimateId: string) => of([]),
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule,
      ],
      providers: [
        WbsItemsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: TwinePersistConfigService, useValue: {} },
      ],
    });

    effects = TestBed.inject(WbsItemsEffects);
  });

  describe('loadWbsItems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadWbsItems() });
      expect(effects.loadWbsItems$).toBeObservable(hot('-a-|', { a: new WbsItemsLoaded([]) }));
    });
  });

  it('should emit actions for cost library created, with the payload of the created cost library', () => {
    // tslint:disable-next-line: deprecation
    const serviceStub = TestBed.get(WbsService);
    const createdWbsItemResponse = cold('a', { a: <any>{ id: 'wbsItem-id' } });
    spyOn(serviceStub, 'add').and.callFake((wbsItem) => {
      if (wbsItem.id === 'wbsItem-id') return createdWbsItemResponse as any;
    });
    actions = hot('-a', { a: new CreateWbsItem(<any>{ id: 'wbsItem-id' }) });
    expect(effects.createWbsItems$).toBeObservable(hot('-a', { a: new WbsItemCreated(<any>{ id: 'wbsItem-id' }) }));
  });

  it('should emit actions for cost library edit, with the payload of the edit cost library', () => {
    const serviceStub = TestBed.inject(WbsService);
    const editWbsItem = new WbsDto();
    editWbsItem.id = 'wbsItem-id';
    const editWbsItemResponse = cold('a', { a: editWbsItem });
    const editPatch = new JsonPatch();
    spyOn(serviceStub, 'update').and.callFake((id, patch) => {
      if (id === 'wbsItem-id' && patch === editPatch) return editWbsItemResponse as any;
    });
    actions = hot('-a', { a: new WbsItemEdit(editWbsItem, editPatch) });
    expect(effects.editWbsItems$).toBeObservable(hot('-a', { a: new WbsItemEdited(editWbsItem) }));
  });

  it('should emit actions for cost library delete, with the payload of the deleted cost library', () => {
    // tslint:disable-next-line: deprecation
    const serviceStub = TestBed.get(WbsService);
    const deletedWbsItemResponse = cold('a', { a: <any>{ id: 'wbsItem-id' } });
    spyOn(serviceStub, 'delete').and.callFake((wbsItem) => {
      if (wbsItem.id === 'wbsItem-id') return deletedWbsItemResponse as any;
    });
    actions = hot('-a', { a: new WbsItemDelete(<any>{ id: 'wbsItem-id' }) });
    expect(effects.deleteWbsItems$).toBeObservable(hot('-a', { a: new WbsItemDeleted(<any>{ id: 'wbsItem-id' }) }));
  });

  it('should emit an error action when there has been error loading wbs items', () => {
    const serviceStub = TestBed.inject(WbsService);
    const loadedWbsItemResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'getWbses').and.returnValue(loadedWbsItemResponse as any);
    actions = hot('-a', { a: new LoadWbsItems() });
    expect(effects.loadWbsItems$).toBeObservable(hot('-a', { a: new WbsItemsLoadError('error') }));
  });

  it('should emit an error action when there has been error creating an wbs item', () => {
    const serviceStub = TestBed.inject(WbsService);
    const createdWbsItemResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'add').and.returnValue(createdWbsItemResponse as any);
    actions = hot('-a', { a: new CreateWbsItem(<any>{ id: 'wbsItem-id' }) });
    expect(effects.createWbsItems$).toBeObservable(hot('-a', { a: new WbsItemsLoadError('error') }));
  });

  it('should emit an error action when there has been error deleting an wbs item', () => {
    const serviceStub = TestBed.inject(WbsService);
    const deletedWbsItemResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'delete').and.returnValue(deletedWbsItemResponse as any);
    actions = hot('-a', { a: new WbsItemDelete(<any>{ id: 'wbsItem-id' }) });
    expect(effects.deleteWbsItems$).toBeObservable(hot('-a', { a: new WbsItemDeleteError('error') }));
  });

  it('should emit an error action when there has been error creating an wbs item', () => {
    const serviceStub = TestBed.inject(WbsService);
    const patch = new JsonPatch();
    const editedWbsItemResponse = cold('#', null, 'error');
    spyOn(serviceStub, 'update').and.returnValue(editedWbsItemResponse as any);
    actions = hot('-a', { a: new WbsItemEdit(<any>{ id: 'wbsItem-id' }, patch) });
    expect(effects.editWbsItems$).toBeObservable(hot('-a', { a: new WbsItemsLoadError('error') }));
  });
});
