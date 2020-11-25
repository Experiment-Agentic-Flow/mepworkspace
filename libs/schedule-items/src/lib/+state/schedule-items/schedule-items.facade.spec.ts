import { provideMockStore } from '@ngrx/store/testing';
import * as ScheduleItemActions from './schedule-items.actions';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { TestBed } from '@angular/core/testing';
import { OptimisticUpdateStatus } from './schedule-items.reducer';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { scheduleItemsQuery } from './schedule-items.selectors';

describe('ScheduleItemsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ScheduleItemsFacade,
        provideMockStore()
      ]
    });
  });

  it('should issue selected items when set', () => {
    const subject = TestBed.inject(ScheduleItemsFacade);
    const emits = [];
    subject.SelectedScheduleItems$.subscribe(s => emits.push(s));

    subject.setSelectedScheduleItems([]);

    expect(emits[0]).toEqual([]);
  });

  it('loadAll() should dispatch an action for both load schedule items and schedule item types', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ScheduleItemsFacade);

    subject.loadAll();

    expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.loadScheduleItems());
    expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.loadScheduleItemTypes());
  });

  describe('loadUnassignedScheduleItems', () => {
    it('should dispatch an action to load unassigned schedule items', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ScheduleItemsFacade);

      subject.loadUnassignedScheduleItems();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.loadUnassignedScheduleItems());
    });
  });

  describe('resetUnassignedScheduleItems', () => {
    it('should dispatch an action to load unassigned schedule items', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ScheduleItemsFacade);

      subject.resetUnassignedScheduleItems();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.resetUnassignedScheduleItems());
    });
  });

  describe('addScheduleItem', () => {
    it('should dispatch an action to add the schedule item optimistically', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ScheduleItemsFacade);

      subject.addScheduleItem(<any>{ id: 'scheduleitem-id' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.addScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
    });
  });

  describe('saveScheduleItem', () => {
    it('should dispatch an action to save the schedule item optimistically', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ScheduleItemsFacade);

      subject.saveScheduleItem(<any>{ id: 'scheduleitem-id' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.saveScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
    });
  });

  describe('deleteScheduleItem', () => {
    it('should dispatch an action to delete the schedule item', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ScheduleItemsFacade);

      subject.deleteScheduleItem(<any>{ id: 'scheduleitem-id' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.deleteScheduleItemOptimistic(<any>{ id: 'scheduleitem-id' }));
    });
  });

  describe('saveScheduleItemType', () => {
    it('should dispatch an action to add the schedule item type optimistically', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ScheduleItemsFacade);

      subject.saveScheduleItemType(<any>{ id: 'itemtype-id' });

      expect(mockStore.dispatch).toHaveBeenCalledWith(ScheduleItemActions.addScheduleItemTypeOptimistic(<any>{ id: 'itemtype-id' }));
    });
  });

  describe('anyPendingOptimisticEdits$', () => {
    it('should return true when there are any pending optimistic edits', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.returnValue(of({
        'id-1': [OptimisticUpdateStatus.Complete],
        'id-2': [OptimisticUpdateStatus.Complete, OptimisticUpdateStatus.PendingUpdate]
      })
      );

      const subject = TestBed.inject(ScheduleItemsFacade);

      const emits = [];
      subject.anyPendingOptimisticEdits$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(true);
    });

    it('should return false when there are no pending optimistic edits', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.returnValue(of({
        'id-1': [OptimisticUpdateStatus.Complete],
        'id-2': [OptimisticUpdateStatus.Complete, OptimisticUpdateStatus.PendingCreate]
      })
      );

      const subject = TestBed.inject(ScheduleItemsFacade);

      const emits = [];
      subject.anyPendingOptimisticEdits$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(false);
    });
  });
});
