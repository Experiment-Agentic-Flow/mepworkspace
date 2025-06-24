import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as CompanySetupSelectors from './company-setup.selectors';
import { CompanySetupState } from './company-setup.reducer';
import * as CompanySetupActions from './company-setup.actions';

@Injectable({
  providedIn: 'root'
})
export class CompanySetupFacade {
  // Selectors
  readonly importCompleted$: Observable<boolean> = this.store.pipe(
    select(CompanySetupSelectors.selectImportCompleted)
  );

    readonly selectShowSpinner$: Observable<boolean> = this.store.pipe(
    select(CompanySetupSelectors.selectShowSpinner)
  );
  
  constructor(private store: Store<CompanySetupState>) {}
}
