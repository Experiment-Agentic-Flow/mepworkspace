import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';

@Injectable({
  providedIn: 'root'
})

export class ScheduleItemsSavingGuard implements CanActivate {

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private router: Router) { }

  canActivate() {
    // Return false if saving any schedule items
    console.log('ScheduleItemsSavingGuard.canActivate', !this.scheduleItemsFacade.savingScheduleItems); //!!!
    return !this.scheduleItemsFacade.savingScheduleItems; //!!! TEMPORARY FLAG
  }
}
