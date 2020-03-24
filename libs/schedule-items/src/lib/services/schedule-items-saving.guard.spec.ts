import { TestBed, inject } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';
import { ScheduleItemsSavingGuard } from './schedule-items-saving.guard';

describe('ScheduleItemsSavingGuard', () => {
  let guard: ScheduleItemsSavingGuard;

  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const scheduleItemsFacade = <any> {
    loadUnassignedScheduleItems() { },
    get unassignedScheduleItems$() {return;},
    get unassignedScheduleItemsLoaded$() {return;}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ScheduleItemsSavingGuard,
        {provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade},
        {provide: Router, useClass: RouterStub }
      ]
    });
    guard = TestBed.get(ScheduleItemsSavingGuard);
  });

  it('should inject the guard', inject([ScheduleItemsSavingGuard], (guard: ScheduleItemsSavingGuard) => {
    expect(guard).toBeTruthy();
  }));

  // the guard can activate (route can proceed normally)
  it('should activate', async () => {
    //!!! TODO
  });

  // the route cannot proceed normally
  it('should not activate', async () => {
    //!!! TODO
  });
});
