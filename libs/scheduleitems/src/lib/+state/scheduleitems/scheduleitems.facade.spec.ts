import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { ScheduleitemsFacade } from './scheduleitems.facade';
import { SaveScheduleitem } from './scheduleitems.actions';
import { TestBed } from '@angular/core/testing';
import { ScheduleitemsPartialState } from './scheduleitems.reducer';
import { Store } from '@ngrx/store';

describe('ScheduleitemsFacade', () => {
  let storeStub: MockStore<ScheduleitemsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore()]
    });

    storeStub = TestBed.get(Store);
  });

  it('saveScheduleitem should dispatch a saveScheduleitem action', () => {
    const facade = new ScheduleitemsFacade(storeStub);
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    facade.saveScheduleitem(<any>{ id: 'scheduleitem-id' });

    expect(dispatchSpy).toHaveBeenCalledWith(new SaveScheduleitem(<any>{ id: 'scheduleitem-id' }));
  });
});