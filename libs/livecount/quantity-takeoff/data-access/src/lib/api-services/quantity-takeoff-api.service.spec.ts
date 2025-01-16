import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { QuantityTakeoffApiService } from './quantity-takeoff-api.service';
import * as quantityTakeoffManagerQuery from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';
import * as quantityTakeoffManagerAction from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';

describe('QuantityTakeoffApiService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffApiService, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('objects3DToHighlight$', () => {
    it('should provide the currently selected objects 3D to highlight', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(quantityTakeoffManagerQuery.getObjects3DToHighlight, {
        referenceId: 'reference-id',
        modelIndices: [1, 2, 3],
      });

      const subject = TestBed.inject(QuantityTakeoffApiService);
      let objects3DToHighlight;
      subject.objects3DToHighlight$.subscribe((objects3D) => (objects3DToHighlight = objects3D));

      expect(objects3DToHighlight).toEqual({ referenceId: 'reference-id', modelIndices: [1, 2, 3] });
    });
  });

  describe('loadColumnOptions', () => {
    it('should call loadColumnOptions method from facade', () => {
      const storeMock = TestBed.inject(MockStore);
      const service = TestBed.inject(QuantityTakeoffApiService);
      const spy = jest.spyOn(storeMock, 'dispatch');
      service.loadColumnOptions('estimateId');
      expect(spy).toHaveBeenCalledWith(quantityTakeoffManagerAction.loadColumnOptions({ estimateId: 'estimateId' }));
    });
  });
});
