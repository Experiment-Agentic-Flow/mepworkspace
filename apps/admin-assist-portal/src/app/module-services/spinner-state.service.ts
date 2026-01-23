import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SpinnerFacade } from '../+state/spinner/spinner.facade';

@Injectable({ providedIn: 'root' })
export class SpinnerStateService {
  showSpinner$: Observable<boolean>;

  constructor(private spinnerFacade: SpinnerFacade) {
    this.showSpinner$ = this.spinnerFacade.showSpinner$;
  }

  showSpinner() {
    this.spinnerFacade.showSpinner();
  }

  hideSpinner() {
    this.spinnerFacade.hideSpinner();
  }
}