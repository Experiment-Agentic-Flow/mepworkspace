//TODO: VJ Modified lots of methods. Need to write test cases
import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';

import { cold, hot } from 'jasmine-marbles';
import { EstimateItemService } from '../../services/estimate-items.service';
import {
  EstimateItemsSelected,
  SelectEstimateItems,
  SelectEstimateItemsError,
} from './estimate-items.actions';
import { EstimateItemsEffects } from './estimate-items.effects';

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
    addEstimateItems() {
      return of();
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        EstimateItemsEffects,
        provideMockActions(() => actions),
        { provide: EstimateItemService, useFactory: () => serviceStub },
      ],
    });

    effects = TestBed.inject(EstimateItemsEffects);
  });

  describe('selectEstimateItems$', () => {
    it('should emit EstimateItemsSelected when getByEstimateId succeeds', () => {
      const serviceStub = TestBed.inject(EstimateItemService);
      spyOn(serviceStub, 'getByEstimateId').and.returnValue(of([]));

      actions = hot('-a-|', { a: new SelectEstimateItems('1') });
      expect(effects.selectEstimateItems$).toBeObservable(hot('-a-|', { a: new EstimateItemsSelected([]) }));
    });

    it('should emit SelectEstimateItemsError when getByEstimateId fails', () => {
      const serviceStub = TestBed.inject(EstimateItemService);
      const response = cold('#', null, { error: 'Error' });
      spyOn(serviceStub, 'getByEstimateId').and.returnValue(response);

      actions = hot('-a-|', { a: new SelectEstimateItems('1') });
      expect(effects.selectEstimateItems$).toBeObservable(
        hot('-a-|', { a: new SelectEstimateItemsError({ error: 'Error' }) })
      );
    });
  });
});
