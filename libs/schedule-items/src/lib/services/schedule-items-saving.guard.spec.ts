import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ScheduleItemsSavingGuard } from './schedule-items-saving.guard';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';

describe('ScheduleItemsSavingGuard', () => {
  let guard: ScheduleItemsSavingGuard;

  const scheduleItemsFacade = <any>{
    get anyPendingOptimisticEdits$() { return of(); },
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade }
      ],
    });

    guard = TestBed.inject(ScheduleItemsSavingGuard);
  });

  it('should activate if there are no optimistic edits pending', async () => {
    const testFacade = TestBed.inject(ScheduleItemsFacade);
    spyOnProperty(testFacade, 'anyPendingOptimisticEdits$').and.returnValue(of(false));

    const emissions = [];
    guard.canActivate().subscribe(v => emissions.push(v));
    expect(emissions[0]).toEqual(true);
  });

  it('should not activate if there are any optimistic edits pending', async () => {
    const testFacade = TestBed.inject(ScheduleItemsFacade);
    spyOnProperty(testFacade, 'anyPendingOptimisticEdits$').and.returnValue(of(true));

    const emissions = [];
    guard.canActivate().subscribe(v => emissions.push(v));
    expect(emissions[0]).toEqual(false);
  });
});
