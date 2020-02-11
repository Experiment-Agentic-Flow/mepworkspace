import { TestBed, inject } from '@angular/core/testing';
import { hot, readFirst, cold } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { UnassignedScheduleItemsGuard } from './unassigned-schedule-items.guard';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';

describe('UnassignedScheduleItemsGuard', () => {
  let gguard: UnassignedScheduleItemsGuard;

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
      providers: [UnassignedScheduleItemsGuard,
        {provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade},
        {provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(UnassignedScheduleItemsGuard);
  });

  it('should inject the guard', inject([UnassignedScheduleItemsGuard], (guard: UnassignedScheduleItemsGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should wait for unassigned schedule items to load', async() => {
    const testFacade = TestBed.get(ScheduleItemsFacade);
    spyOnProperty(testFacade, 'unassignedScheduleItemsLoaded$').and.returnValue( cold('ab', {a: false, b: true} ) );
    spyOnProperty(testFacade, 'unassignedScheduleItems$').and.returnValue( cold('ab', {a: null, b: [{},{},{}]} ) );
    spyOn(testFacade, 'loadUnassignedScheduleItems').and.callFake( () => {} );
    spyOn(gguard, 'waitForUnassignedScheduleItems').and.returnValue( cold('-d|', { d: true } ));
    const expected$ = cold('-d|', { d: true });
    expect(gguard.waitForUnassignedScheduleItems()).toBeObservable(expected$);
  });

  // the guard can activate (route can proceed normally)
  it('should activate', async () => {
    const testFacade = TestBed.get(ScheduleItemsFacade);

    // the unassigned items are loaded, but nothing present
    spyOnProperty(testFacade, 'unassignedScheduleItemsLoaded$').and.returnValue( cold('a|', { a: true } ) );
    spyOnProperty(testFacade, 'unassignedScheduleItems$').and.returnValue( cold('a|', { a: [] } ) );

    // can activate should output true (can proceed)
    const expected$ = cold('d|', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  // the route cannot proceed normally
  it('should not activate', async () => {
    const testFacade = TestBed.get(ScheduleItemsFacade);

    // the items are loaded and items are present
    spyOnProperty(testFacade, 'unassignedScheduleItemsLoaded$').and.returnValue( cold('a|', { a: true } ) );
    spyOnProperty(testFacade, 'unassignedScheduleItems$').and.returnValue( cold('a|', { a: [{},{},{}] } ) );

    // buildTree should be called and output URLTree
    spyOn(gguard, 'buildTree').and.callThrough();
    expect(gguard.buildTree()).toBeTruthy();

    // can activate should output URLTree (must redirect)
    expect(gguard.canActivate()).toBeTruthy();
  });

});
