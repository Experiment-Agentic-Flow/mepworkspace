import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { TestBed } from '@angular/core/testing';
import { ScheduleItemsPartialState, OptimisticUpdateStatus } from './schedule-items.reducer';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('ScheduleItemsFacade', () => {
  let storeStub: MockStore<ScheduleItemsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({ })
      ]
    });

    storeStub = TestBed.get(Store);
  });

  it('loadAll() should dispatch an action for both load schedule items and schedule item types', () => {
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = new ScheduleItemsFacade(storeStub);

    subject.loadAll();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ScheduleItemActions.loadScheduleItems());
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(ScheduleItemActions.loadScheduleItemTypes());
  });

  describe('loadUnassignedScheduleItems', () => {
    it('should dispatch an action to load unassigned schedule items', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ScheduleItemsFacade(storeStub);

      subject.loadUnassignedScheduleItems();

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ScheduleItemActions.loadUnassignedScheduleItems());
    });
  });

  describe('addScheduleItem', () => {
    it('should dispatch an action to add the schedule item optimistically', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ScheduleItemsFacade(storeStub);

      subject.addScheduleItem(<any>{ id: 'scheduleitem-id' });

      expect(dispatchSpy).toHaveBeenCalledWith(ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
    });
  });

  describe('saveScheduleItem', () => {
    it('should dispatch an action to save the schedule item optimistically', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ScheduleItemsFacade(storeStub);

      subject.saveScheduleItem(<any>{ id: 'scheduleitem-id' });

      expect(dispatchSpy).toHaveBeenCalledWith(ScheduleItemActions.saveScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
    });
  });

  describe('deleteScheduleItem', () => {
    it('should dispatch an action to delete the schedule item', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ScheduleItemsFacade(storeStub);

      subject.deleteScheduleItem(<any>{ id: 'scheduleitem-id' });

      expect(dispatchSpy).toHaveBeenCalledWith(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
    });
  });

  describe('saveScheduleItemType', () => {
    it('should dispatch an action to add the schedule item type optimistically', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ScheduleItemsFacade(storeStub);

      subject.saveScheduleItemType(<any>{ id: 'itemtype-id' });

      expect(dispatchSpy).toHaveBeenCalledWith(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id' }));
    });
  });

  xdescribe('anyPendingOptimisticUpdates$', () => {
    fit('should return true when there are any pending optimistic updates', () => {
      const dispatchSpy = spyOn(storeStub, 'select').and.returnValue(of({
        'id-1': [OptimisticUpdateStatus.Complete],
        'id-2': [OptimisticUpdateStatus.Complete]
      }));
      const subject = new ScheduleItemsFacade(storeStub);

      const emits = [];
      subject.anyPendingOptimisticUpdates$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(true);
    });

    it('should return false when there are no pending optimistic updates', () => {
    });
  });
});