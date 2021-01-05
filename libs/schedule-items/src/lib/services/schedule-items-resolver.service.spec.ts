import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { ScheduleItemsResolverService } from './schedule-items-resolver.service';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';
import { scheduleItemsLoadError, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess } from '../+state/schedule-items/schedule-items.actions';

describe('Schedule Items Resolver Service', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const scheduleItemsFacade: ScheduleItemsFacade = <any>{
      loadAll() { },
      loadScheduleItems() { },
      loadScheduleItemTypes() { },
      get scheduleItems$() { return; }
    };

    TestBed.configureTestingModule({
      providers: [
        ScheduleItemsResolverService,
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ScheduleItemsResolverService);

    expect(subject).toBeTruthy();
  });

  it('should load the schedule items', () => {
    const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
    const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'loadAll');
    const subject = TestBed.inject(ScheduleItemsResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
  });

  it('should have emitted ONLY when both the schedule items and item types are loaded successfully', () => {
    const subject = TestBed.inject(ScheduleItemsResolverService);

    let hasSucceeded = false;
    subject.resolve(<any>{}, <any>{}).subscribe(
      () => { hasSucceeded = true; },
    );

    actions$.next(scheduleItemsLoadSuccess([]));
    expect(hasSucceeded).toBeFalsy();

    actions$.next(scheduleItemTypesLoadSuccess([]));
    expect(hasSucceeded).toBeTruthy();

  });

  it('should not have emitted but thrown an error when there is an error loading the schedule items', () => {
    const subject = TestBed.inject(ScheduleItemsResolverService);

    let hasError = false;
    subject.resolve(<any>{}, <any>{}).subscribe(
      () => { },
      () => { hasError = true; }
    );

    actions$.next(scheduleItemsLoadError({}));
    expect(hasError).toBeTruthy();
  });
});