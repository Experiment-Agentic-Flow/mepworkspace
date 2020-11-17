import { TestBed, inject } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of, ReplaySubject } from 'rxjs';
import { UnassignedScheduleItemsGuard } from './unassigned-schedule-items.guard';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';

describe('UnassignedScheduleItemsGuard', () => {
  let gguard: UnassignedScheduleItemsGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const scheduleItemsFacade = <any>{
    loadUnassignedScheduleItems() { },
    unassignedScheduleItems$() { },
    unassignedScheduleItemsLoaded$() { }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UnassignedScheduleItemsGuard,
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.inject(UnassignedScheduleItemsGuard);
  });

  it('should inject the guard', inject([UnassignedScheduleItemsGuard], (guard: UnassignedScheduleItemsGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should activate when items are already loaded and there are no unassigned schedule items', () => {
    const testFacade = TestBed.inject(ScheduleItemsFacade);

    testFacade.unassignedScheduleItemsLoaded$ = new ReplaySubject(1);
    testFacade.unassignedScheduleItemsLoaded$.pipe(<any>true);

    testFacade.unassignedScheduleItems$ = new ReplaySubject(1);
    testFacade.unassignedScheduleItems$.pipe(<any>[]);

    const emits = [];
    gguard.canActivate().subscribe(s => emits.push(s));
    expect(emits[0]).toEqual(true);
  });

  it('should activate when items are loaded on demand, and then there are no unassigned schedule items', () => {
    const testFacade = TestBed.inject(ScheduleItemsFacade);

    testFacade.unassignedScheduleItemsLoaded$ = new ReplaySubject(2);
    testFacade.unassignedScheduleItemsLoaded$.pipe(<any>false);
    testFacade.unassignedScheduleItemsLoaded$.pipe(<any>true);

    testFacade.unassignedScheduleItems$ = new ReplaySubject(1);
    testFacade.unassignedScheduleItems$.pipe(<any>[]);

    const emits = [];
    gguard.canActivate().subscribe(s => emits.push(s));
    expect(emits[0]).toEqual(true);
  });

  it('should fail to activate when items are already loaded and there are unassigned schedule items', () => {
    const testFacade = TestBed.inject(ScheduleItemsFacade);

    testFacade.unassignedScheduleItemsLoaded$ = new ReplaySubject(1);
    testFacade.unassignedScheduleItemsLoaded$.pipe(<any>true);

    testFacade.unassignedScheduleItems$ = new ReplaySubject(1);
    testFacade.unassignedScheduleItems$.pipe(<any>[{}]);

    const emits = [];
    gguard.canActivate().subscribe(s => emits.push(s));
    expect(emits[0]).not.toEqual(true);
  });

  it('should fail to activate when items are loaded on demand, and there are unassigned schedule items', () => {
    const testFacade = TestBed.inject(ScheduleItemsFacade);

    testFacade.unassignedScheduleItemsLoaded$ = new ReplaySubject(2);
    testFacade.unassignedScheduleItemsLoaded$.pipe(<any>false);
    testFacade.unassignedScheduleItemsLoaded$.pipe(<any>true);

    testFacade.unassignedScheduleItems$ = new ReplaySubject(1);
    testFacade.unassignedScheduleItems$.pipe(<any>[{}]);

    const emits = [];
    gguard.canActivate().subscribe(s => emits.push(s));
    expect(emits[0]).not.toEqual(true);
  });
});
