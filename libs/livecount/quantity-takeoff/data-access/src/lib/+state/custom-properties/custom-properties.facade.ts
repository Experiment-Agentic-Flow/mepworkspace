import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as CustomPropertiesActions from './custom-properties.actions';
import * as CustomPropertiesSelectors from './custom-properties.selectors';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable()
export class CustomPropertiesFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  readonly customProperties = this.store.selectSignal(CustomPropertiesSelectors.getCustomProperties);
  readonly isStorageCreated = this.store.selectSignal(CustomPropertiesSelectors.getIsStorageCreated);

  readonly loadCustomPropertiesSuccess$ = this.actions$.pipe(
    ofType(CustomPropertiesActions.loadCustomPropertiesSuccess)
  );
  readonly loadCustomPropertiesFailure$ = this.actions$.pipe(
    ofType(CustomPropertiesActions.loadCustomPropertiesFailure)
  );
  readonly saveCustomPropertiesSuccess$ = this.actions$.pipe(
    ofType(CustomPropertiesActions.saveCustomPropertiesSuccess)
  );
  readonly saveCustomPropertiesFailure$ = this.actions$.pipe(
    ofType(CustomPropertiesActions.saveCustomPropertiesFailure)
  );

  loadCustomProperties() {
    this.store.dispatch(CustomPropertiesActions.loadCustomProperties());
  }

  saveCustomProperties(customProperties: PsetDefinition[]) {
    this.store.dispatch(
      CustomPropertiesActions.saveCustomProperties({
        customProperties,
        isStorageCreated: this.isStorageCreated(),
      })
    );
  }
}
