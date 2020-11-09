import { Router, NavigationEnd } from '@angular/router';
import { Store, select } from '@ngrx/store';
import { PollCancel, PollDistributionStart } from '../+state/hangers-status.actions';
import { getProgressStatus } from '../+state/hangers.selectors';
import { map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HangersState } from '../+state/hangers.reducer';

@Injectable()
export class HangersProgressConfigurator { //todo - config or configurator?
    constructor(private router: Router,  private readonly hangersStore: Store<HangersState>) {
    }

    public onInit(): void {    
        const sub = this.router.events.subscribe(e => {
          if (e instanceof NavigationEnd) {
            const event = e as NavigationEnd;
            if (event.url !== '/progress' && event.url !== '/results') {
              sub.unsubscribe();
              this.hangersStore.dispatch(PollCancel());
            }
          }
        });
        this.hangersStore.dispatch(PollDistributionStart());
    
        this.hangersStore
          .pipe(
            select(getProgressStatus),
            map(status => {
            if (status === 'Start' || status === '') {
              //this.Description = 'Calculation status: starting';
            } else if (status === 'Poll') {
             // this.Description = 'Calculation status: in progress';
            } else if (status === 'Results') {
              //this.Description = 'Calculation status: downloading results';
            } else {
              //this.Description = status;
            }
          }));
      }
    
      public cancel(): void {
        this.hangersStore.dispatch(PollCancel());
      }
    }