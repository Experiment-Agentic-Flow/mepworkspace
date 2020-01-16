import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { ScheduleItemsResolverService } from './schedule-items-resolver.service';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';
import { scheduleItemsLoadError, scheduleItemsLoadSuccess, scheduleItemTypesLoadSuccess } from '../+state/schedule-items/schedule-items.actions';

describe('Schedule Items Resolver Service', () => {
  let subject: ScheduleItemsResolverService;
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

    subject = TestBed.get(ScheduleItemsResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should request to load the schedule items', () => {
    const scheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'loadAll');

    subject.resolve(<any>{}, <any>{});

    expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
  });

  it('should have emitted ONLY when both the schedule items and item types are loaded successfully', () => {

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
    let hasError = false;
    subject.resolve(<any>{}, <any>{}).subscribe(
      () => { },
      () => { hasError = true; }
    );

    actions$.next(scheduleItemsLoadError({}));
    expect(hasError).toBeTruthy();
  });
});