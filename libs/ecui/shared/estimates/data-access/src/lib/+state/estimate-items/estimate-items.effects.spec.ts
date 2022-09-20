//TODO: VJ Modified lots of methods. Need to write test cases
import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemService } from '../../services/estimate-items.service';
import { hot, cold } from '@nrwl/angular/testing';
import {
  SelectEstimateItems,
  EstimateItemsSelected,
  SelectEstimateItemsError,
  AddEstimateItem,
  EstimateItemAdded,
  AddEstimateItemError,
  DeleteEstimateItem,
  EstimateItemsActionTypes,
  EstimateItemDeleted,
  DeleteEstimateItemError,
  UpdateEstimateItem,
  EstimateItemUpdated,
  EstimateItemUpdateError
} from './estimate-items.actions';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

describe('EstimateItemsEffects', () => {
  let actions: Observable<any>;
  let effects: EstimateItemsEffects;
  const serviceStub: EstimateItemService = <any>{
    getById() {},
    add() {},
    update() {
      return of();
    },
    delete() {
      return of();
    },
    getByEstimateId() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        EstimateItemsEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: EstimateItemService, useFactory: () => serviceStub }
      ]
    });

    effects = TestBed.inject(EstimateItemsEffects);
  });

  describe('selectEstimateItems$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(EstimateItemService);
      spyOn(serviceStub, 'getByEstimateId').and.returnValue(of([]));

      actions = hot('-a-|', { a: new SelectEstimateItems('1') });
      expect(effects.selectEstimateItems$).toBeObservable(hot('-a-|', { a: new EstimateItemsSelected([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateItemService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getByEstimateId').and.returnValue(response);

      actions = hot('-a-|', { a: new SelectEstimateItems('1') });
      expect(effects.selectEstimateItems$).toBeObservable(
        hot('-a-|', { a: new SelectEstimateItemsError({ error: 'Error' }) })
      );
    });
  });

  describe('addEstimateIem$', () => {
    it('should work', () => {
      const data = new MEPAuditViewEstimateItemDto();
      const serviceStub = TestBed.inject(EstimateItemService);
      spyOn(serviceStub, 'add').and.returnValue(of([data]));
      actions = hot('-a-|', { a: new AddEstimateItem(data) });
      expect(effects.addEstimateIem$).toBeObservable(hot('-a-|', { a: new EstimateItemAdded([data]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(EstimateItemService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'add').and.returnValue(response);

      actions = hot('-a-|', { a: new AddEstimateItem(new MEPAuditViewEstimateItemDto()) });
      expect(effects.addEstimateIem$).toBeObservable(hot('-a-|', { a: new AddEstimateItemError({ error: 'Error' }) }));
    });
  });

  describe('deleteEstimateItem$', () => {
    it('should delete estimate item', () => {
      const data = new MEPAuditViewEstimateItemDto();
      data.itemId = '1';
      const data1 = { itemId: '1', estimateId: '' };
      spyOn(serviceStub, 'delete').and.returnValue(of(data1));
      actions = hot('-a-|', { a: new DeleteEstimateItem(data1) });
      expect(effects.deleteEstimateItem$).toBeObservable(hot('-a-|', { a: new EstimateItemDeleted(data1) }));
    });

    it('should emit an appropriate action error', () => {
      const data = new MEPAuditViewEstimateItemDto();
      data.itemId = '1';
      const data1 = { itemId: '1', estimateId: '' };
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'delete').and.returnValue(response);

      actions = hot('-a-|', { a: new DeleteEstimateItem(data1) });
      expect(effects.deleteEstimateItem$).toBeObservable(
        hot('-a-|', { a: new DeleteEstimateItemError({ error: 'Error' }) })
      );
    });
  });
  describe('updateCostLibrary$', () => {
    it('should work', () => {
      const data = new MEPAuditViewEstimateItemDto();
      data.itemId = '1';     
      const patch = new JsonPatch();
      const id = '2';
      spyOn(serviceStub, 'update').and.returnValue(of(data));

      actions = hot('-a-|', { a: new UpdateEstimateItem(id, patch) });
      expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new EstimateItemUpdated() }));
    });

    it('should emit an appropriate action error', () => {
      const data = new MEPAuditViewEstimateItemDto();
      data.itemId = '1';     
      const patch = new JsonPatch();
      const id = '2';
      const response = cold('#', null, 'Error');
      spyOn(serviceStub, 'update').and.returnValue(response);

      actions = hot('-a-|', { a: new UpdateEstimateItem(id, patch) });
      expect(effects.updateCostLibrary$).toBeObservable(hot('-a-|', { a: new EstimateItemUpdateError('Error') }));
    });
  });
});
