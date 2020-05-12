//TODO: VJ Modified lots of methods. Need to write test cases
import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/nx';

import { EstimateItemsEffects } from './estimate-items.effects';
import { EstimateItemService } from '../../estimate-items/services/estimate-items.service';
import { hot, cold } from '@nrwl/nx/testing';
import { SelectEstimateItems, EstimateItemsSelected, SelectEstimateItemsError, AddEstimateItem, EstimateItemAdded, AddEstimateItemError } from './estimate-items.actions';
import { MEPAuditViewEstimateItemDto } from '../../estimate-items/models/dto/estimate-item';

describe('EstimateItemsEffects', () => {
  let actions: Observable<any>;
  let effects: EstimateItemsEffects;
  const serviceStub: EstimateItemService = <any>{
    getById() { },
    add() { }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [EstimateItemsEffects, DataPersistence, provideMockActions(() => actions), { provide: EstimateItemService, useFactory: () => serviceStub }]
    });

    effects = TestBed.get(EstimateItemsEffects);
  });

  describe('selectEstimateItems$', () => {
    it('should work', () => {
      const serviceStub = TestBed.get(EstimateItemService);
      spyOn(serviceStub, 'getById').and.returnValue(of([]));

      actions = hot('-a-|', { a: new SelectEstimateItems('1') });
      expect(effects.selectEstimateItems$).toBeObservable(hot('-a-|', { a: new EstimateItemsSelected([]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(EstimateItemService);
      const response = cold("#", null, { error: 'Error' })
      spyOn(serviceStub, 'getById').and.returnValue(response);

      actions = hot('-a-|', { a: new SelectEstimateItems('1') });
      expect(effects.selectEstimateItems$).toBeObservable(hot('-a-|', { a: new SelectEstimateItemsError({ error: 'Error' }) }));
    });
  });

  describe('addEstimateIem$', () => {
    it('should work', () => {
      const data = new MEPAuditViewEstimateItemDto();
      const serviceStub = TestBed.get(EstimateItemService);
      spyOn(serviceStub, 'add').and.returnValue(of([data]));
      actions = hot('-a-|', { a: new AddEstimateItem(data) });
      expect(effects.addEstimateIem$).toBeObservable(hot('-a-|', { a: new EstimateItemAdded([data]) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.get(EstimateItemService);
      const response = cold("#", null, { error: 'Error' })
      spyOn(serviceStub, 'add').and.returnValue(response);

      actions = hot('-a-|', { a: new AddEstimateItem(new MEPAuditViewEstimateItemDto) });
      expect(effects.addEstimateIem$).toBeObservable(hot('-a-|', { a: new AddEstimateItemError({ error: 'Error' }) }));
    });
  });
});
