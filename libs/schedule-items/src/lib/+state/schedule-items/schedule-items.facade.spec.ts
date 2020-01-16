import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { TestBed } from '@angular/core/testing';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { Store } from '@ngrx/store';

describe('ScheduleItemsFacade', () => {
  let storeStub: MockStore<ScheduleItemsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore()
      ]
    });

    storeStub = TestBed.get(Store);
  });

  it('saveScheduleItem() should dispatch a saveScheduleItem action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const facade = new ScheduleItemsFacade(storeStub);

    facade.saveScheduleItem(<any>{ id: 'scheduleitem-id' });

    expect(dispatchSpy).toHaveBeenCalledWith(ScheduleItemActions.saveScheduleItem(<any>{ id: 'scheduleitem-id' }));
  });
});