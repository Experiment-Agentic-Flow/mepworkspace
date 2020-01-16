import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { ScheduleItemsResolverService } from './schedule-items-resolver.service';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';
import { scheduleItemsLoadError } from '../+state/schedule-items/schedule-items.actions';
import { Router, ActivatedRouteSnapshot } from '@angular/router';

describe('Schedule Items Resolver Service', () => {
  let subject: ScheduleItemsResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const scheduleItemsFacade: ScheduleItemsFacade = <any>{
      loadAll() { },
      loadScheduleItems() { },
      loadScheduleItemTypes() { },
      get scheduleItems$() { return; }
    };

    const storeStub = {
      dispatch() { }
    }

    const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };

    TestBed.configureTestingModule({
      providers: [
        ScheduleItemsResolverService,
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade },
        { provide: Router, useFactory: () => router },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(ScheduleItemsResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load the schedule items', () => {
    const scheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'loadAll');

    const router = TestBed.get(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{});

    expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading the schedule items', () => {
    const scheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'loadAll');

    actions$ = hot('a', { a: scheduleItemsLoadError(Error('error')) });

    const router = TestBed.get(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};
    subject.resolve(route, <any>{});

    const expected$ = hot('#', null, scheduleItemsLoadError(Error('error')));
    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);

    expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
  });
});