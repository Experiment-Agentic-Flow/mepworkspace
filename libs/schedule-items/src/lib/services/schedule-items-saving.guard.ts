import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})

export class ScheduleItemsSavingGuard implements CanActivate {

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) { }

  canActivate(): Observable<boolean> {
    // Return false if saving any schedule items
    return this.scheduleItemsFacade.anyPendingOptimisticUpdates$.pipe(
      map(pu => !pu)
    );
  }
}
