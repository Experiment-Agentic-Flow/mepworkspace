import { TestBed } from '@angular/core/testing';
import { hot } from '@nrwl/angular/testing';
import { getTestScheduler } from 'jasmine-marbles';

import { Observable, throwError, of } from 'rxjs';
import { NxModule, DataPersistence } from '@nrwl/nx';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { ScheduleitemsEffects } from './scheduleitems.effects';
import { LoadScheduleitems, ScheduleitemsLoaded, SaveScheduleitem, ScheduleitemSaveError, ScheduleitemSaved } from './scheduleitems.actions';
import { ScheduleItemsService } from '../../services/scheduleitems.service';
import { ToastService } from '@hcworkspace/utils-common';

describe('ScheduleitemsEffects', () => {
  let actions$: Observable<any>;
  let effects: ScheduleitemsEffects;

  const scheduleItemsService: ScheduleItemsService = <any>{
    saveScheduleItem() { return of() }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ScheduleitemsEffects,
        provideMockActions(() => actions$),
        { provide: ScheduleItemsService, useFactory: () => scheduleItemsService },
        DataPersistence
      ]
    });

    effects = TestBed.get(ScheduleitemsEffects);
  });

  describe('loadScheduleitems$', () => {
    it('should work', () => {
      actions$ = hot('-a-|', { a: new LoadScheduleitems() });
      expect(effects.loadScheduleitems$).toBeObservable(hot('-a-|', { a: new ScheduleitemsLoaded([]) }));
    });
  });

  describe('saveScheduleitem$', () => {
    it('should call saveScheduleItem with schedule item', () => {
      const scheduleItemsService: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      const subject: ScheduleitemsEffects = TestBed.get(ScheduleitemsEffects);

      scheduleItemsService.saveScheduleItem = jasmine.createSpy('saveScheduleItem');

      actions$ = hot('-a-|', { a: new SaveScheduleitem(<any>{ id: 'scheduleitem-id' }) });
      subject.saveScheduleitem$.subscribe();
      getTestScheduler().flush();

      expect(scheduleItemsService.saveScheduleItem).toHaveBeenCalledWith({ id: 'scheduleitem-id' });
    });

    it('should return an observable of ScheduleitemSaved', () => {
      const scheduleItemsService: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      const subject: ScheduleitemsEffects = TestBed.get(ScheduleitemsEffects);

      scheduleItemsService.saveScheduleItem = () => of(undefined);
      actions$ = hot('-a-|', { a: new SaveScheduleitem(<any>{}) });

      expect(subject.saveScheduleitem$).toBeObservable(hot('-a-|', { a: new ScheduleitemSaved() }));
    });

    it('should handle errors by returning a ScheduleitemSaveError action and notifying the user', () => {
      const scheduleItemsService: ScheduleItemsService = TestBed.get(ScheduleItemsService);
      const subject: ScheduleitemsEffects = TestBed.get(ScheduleitemsEffects);
      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));

      scheduleItemsService.saveScheduleItem = () => throwError('error saving schedule item');
      actions$ = hot('a', { a: new SaveScheduleitem(<any>{}) });

      expect(subject.saveScheduleitem$).toBeObservable(
        hot('a', { a: new ScheduleitemSaveError('error saving schedule item') })
      );

      expect(toastSpy).toHaveBeenCalled();
    });
  });
});