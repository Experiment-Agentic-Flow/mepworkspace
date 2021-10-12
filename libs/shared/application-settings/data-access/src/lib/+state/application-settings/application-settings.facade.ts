// import { Injectable } from '@angular/core';

// import { select, Store, Action } from '@ngrx/store';

// import * as fromApplicationSettings from './application-settings.reducer';
// import * as ApplicationSettingsSelectors from './application-settings.selectors';

// @Injectable()
// export class ApplicationSettingsFacade {
//   loaded$ = this.store.pipe(select(ApplicationSettingsSelectors.getApplicationSettingsLoaded));
//   allApplicationSettings$ = this.store.pipe(select(ApplicationSettingsSelectors.getAllApplicationSettings));
//   selectedApplicationSettings$ = this.store.pipe(select(ApplicationSettingsSelectors.getSelected));

//   constructor(private store: Store<fromApplicationSettings.ApplicationSettingsPartialState>) {}

//   dispatch(action: Action) {
//     this.store.dispatch(action);
//   }
// }
