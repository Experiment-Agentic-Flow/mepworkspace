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
  let estimateItemService: EstimateItemService;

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
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        EstimateItemsEffects,
        provideMockActions(() => actions),
        { provide: EstimateItemService, useFactory: () => serviceStub },
      ],
    });

    effects = TestBed.inject(EstimateItemsEffects);
    estimateItemService = TestBed.inject(EstimateItemService);
  });

  describe('selectEstimateItems$', () => {
    it('should emit EstimateItemsSelected with mapped items when getByEstimateId succeeds', () => {
      const mockItems = [{ id: 'item-1', name: 'Item One' }, { id: 'item-2', name: 'Item Two' }] as any[];
      jest.spyOn(estimateItemService, 'getByEstimateId').mockReturnValue(of(mockItems));

      actions = hot('-a-|', { a: new SelectEstimateItems('estimate-42') });

      expect(effects.selectEstimateItems$).toBeObservable(
        hot('-a-|', { a: new EstimateItemsSelected(mockItems) })
      );
      expect(estimateItemService.getByEstimateId).toHaveBeenCalledWith('estimate-42');
      expect(estimateItemService.getByEstimateId).toHaveBeenCalledTimes(1);
    });

    it('should emit SelectEstimateItemsError with the error when getByEstimateId fails', () => {
      const mockError = { message: 'Not Found', status: 404 };
      const response = cold('#', null, mockError);
      jest.spyOn(estimateItemService, 'getByEstimateId').mockReturnValue(response);

      actions = hot('-a-|', { a: new SelectEstimateItems('estimate-42') });

      expect(effects.selectEstimateItems$).toBeObservable(
        hot('-a-|', { a: new SelectEstimateItemsError(mockError) })
      );
      expect(estimateItemService.getByEstimateId).toHaveBeenCalledWith('estimate-42');
      expect(estimateItemService.getByEstimateId).toHaveBeenCalledTimes(1);
    });
  });
});
