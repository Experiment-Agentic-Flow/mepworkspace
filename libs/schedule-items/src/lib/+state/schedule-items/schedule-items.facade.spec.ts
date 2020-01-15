import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { TestBed } from '@angular/core/testing';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { Store } from '@ngrx/store';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';

describe('ScheduleItemsFacade', () => {
  let storeStub: MockStore<ScheduleItemsPartialState>;
  let stateService: StateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore(),
        { provide: StateService, useValue: {} }
      ]
    });

    storeStub = TestBed.get(Store);
    stateService = TestBed.get(StateService);
  });

  it('saveScheduleItem() should dispatch a saveScheduleItem action', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    stateService.selectedEstimateId$ = of('estimate-id');
    const facade = new ScheduleItemsFacade(storeStub, stateService);

    facade.saveScheduleItem(<any>{ id: 'scheduleitem-id' });

    expect(dispatchSpy).toHaveBeenCalledWith(ScheduleItemActions.saveScheduleItem(<any>{ estimateId: 'estimate-id', id: 'scheduleitem-id' }));
  });
});