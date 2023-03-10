import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { initSharedGraphicalTakeoff } from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';

describe('SharedGraphicalTakeoffFacade', () => {
  let facade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [SharedGraphicalTakeoffFacade, provideMockStore()],
    });
  });

  it('should exist', async () => {
    facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    expect(facade).toBeDefined();
  });

  describe('init', () => {
    it('should dispatch initSharedGraphicalTakeoff', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'dispatch');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.init();

      expect(store.dispatch).toHaveBeenCalledWith(initSharedGraphicalTakeoff());
    });
  });
});
