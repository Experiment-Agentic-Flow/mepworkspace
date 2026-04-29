import { HttpClientModule } from '@angular/common/http';
import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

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
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { WbsItemDto } from '../models/dto/wbsitem';
import { WbsService } from '../services/wbs.service';
import { hot, cold } from 'jasmine-marbles';
import { TestBed } from '@angular/core/testing';

describe('WbsItemsEffects', () => {
  let actions: Observable<any>;
  let effects: WbsItemsEffects;

  beforeEach(() => {
    const wbsServiceStub: WbsService = <any>{
      getWbsItems() {
        return of([]);
      },
      add: (wbsItem: WbsItemDto) => {},
      delete: () => {},
      update: (id: string, patch: JsonPatch) => {},
      getAllWbsEstimateIntersects: (estimateId: string) => of([]),
      getWbsEstimateIntersects: (estimateId: string, wbsTypeId: string) => of({}),
      addOrUpdateWbsEstimateIntersects: (items: object[]) => of([]),
      //updateWbsEstimateIntersect: (items: object[]) => of([]),
      deleteWbsEstimateIntersect: (items: object[]) => of(true),
      deleteIntersectsByEstimate: (estimateId: string) => of(true),
      restoreIntersectsByEstimate: (estimateId: string) => of([]),
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule,
      ],
      providers: [
        WbsItemsEffects,
        provideMockActions(() => actions),
        { provide: WbsService, useFactory: () => wbsServiceStub },
      ],
    });

    effects = TestBed.inject(WbsItemsEffects);
  });

  describe('loadWbsItems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadWbsItems() });
      expect(effects.loadWbsItems$).toBeObservable(hot('-a-|', { a: new WbsItemsLoaded([]) }));
    });

    it('should emit an error action when there has been error loading wbs items', () => {
      const serviceStub = TestBed.inject(WbsService);
      const loadedWbsItemResponse = cold('#', null, 'error');
      jest.spyOn(serviceStub, 'getWbsItems').mockReturnValue(loadedWbsItemResponse as any);
      actions = hot('-a', { a: new LoadWbsItems() });
      expect(effects.loadWbsItems$).toBeObservable(hot('-a', { a: new WbsItemsLoadError('error') }));
    });
  });

  describe('createWbsItems$', () => {
    it('should emit actions for cost library created, with the payload of the created cost library', () => {
      const serviceStub = TestBed.inject(WbsService);
      const createdWbsItemResponse = cold('a', { a: <any>{ id: 'wbsItem-id' } });
      jest.spyOn(serviceStub, 'add').mockImplementation((wbsItem: any) => {
        if (wbsItem.id === 'wbsItem-id') {
          return createdWbsItemResponse as any;
        }
        return createdWbsItemResponse as any;
      });
      actions = hot('-a', { a: new CreateWbsItem(<any>{ id: 'wbsItem-id' }) });
      expect(effects.createWbsItems$).toBeObservable(hot('-a', { a: new WbsItemCreated(<any>{ id: 'wbsItem-id' }) }));
    });

    it('should emit an error action when there has been error creating an wbs item', () => {
      const serviceStub = TestBed.inject(WbsService);
      const createdWbsItemResponse = cold('#', null, 'error');
      jest.spyOn(serviceStub, 'add').mockReturnValue(createdWbsItemResponse as any);
      actions = hot('-a', { a: new CreateWbsItem(<any>{ id: 'wbsItem-id' }) });
      expect(effects.createWbsItems$).toBeObservable(hot('-a', { a: new WbsItemsLoadError('error') }));
    });
  });

  describe('editWbsItems$', () => {
    it('should emit actions for cost library edit, with the payload of the edit cost library', () => {
      const serviceStub = TestBed.inject(WbsService);
      const editWbsItem = new WbsItemDto();
      editWbsItem.id = 'wbsItem-id';
      const editWbsItemResponse = cold('a', { a: editWbsItem });
      const editPatch = new JsonPatch();
      jest.spyOn(serviceStub, 'update').mockImplementation((id, patch) => {
        if (id === 'wbsItem-id' && patch === editPatch) {
          return editWbsItemResponse as any;
        }
        return editWbsItemResponse as any;
      });
      actions = hot('-a', { a: new WbsItemEdit(editWbsItem, editPatch) });
      expect(effects.editWbsItems$).toBeObservable(hot('-a', { a: new WbsItemEdited(editWbsItem) }));
    });

    it('should emit an error action when there has been error creating an wbs item', () => {
      const serviceStub = TestBed.inject(WbsService);
      const patch = new JsonPatch();
      const editedWbsItemResponse = cold('#', null, 'error');
      jest.spyOn(serviceStub, 'update').mockReturnValue(editedWbsItemResponse as any);
      actions = hot('-a', { a: new WbsItemEdit(<any>{ id: 'wbsItem-id' }, patch) });
      expect(effects.editWbsItems$).toBeObservable(hot('-a', { a: new WbsItemsLoadError('error') }));
    });
  });

  describe('deleteWbsItems$', () => {
    it('should emit actions for cost library delete, with the payload of the deleted cost library', () => {
      const serviceStub = TestBed.inject(WbsService);
      const deletedWbsItemResponse = cold('a', { a: <any>{ id: 'wbsItem-id' } });
      jest.spyOn(serviceStub, 'delete').mockImplementation((wbsItemId) => {
        if (wbsItemId === 'wbsItem-id') {
          return deletedWbsItemResponse as any;
        }
        return deletedWbsItemResponse as any;
      });
      actions = hot('-a', { a: new WbsItemDelete('wbsItem-id') });
      expect(effects.deleteWbsItems$).toBeObservable(hot('-a', { a: new WbsItemDeleted('wbsItem-id') }));
    });

    it('should emit an error action when there has been error deleting an wbs item', () => {
      const serviceStub = TestBed.inject(WbsService);
      const deletedWbsItemResponse = cold('#', null, 'error');
      jest.spyOn(serviceStub, 'delete').mockReturnValue(deletedWbsItemResponse as any);
      actions = hot('-a', { a: new WbsItemDelete(<any>{ id: 'wbsItem-id' }) });
      expect(effects.deleteWbsItems$).toBeObservable(hot('-a', { a: new WbsItemDeleteError('error') }));
    });
  });
});
