// import { Injectable } from '@angular/core';
// import { createEffect, Actions, ofType } from '@ngrx/effects';
// import { fetch } from '@nrwl/angular';

// import * as fromApplicationSettings from './application-settings.reducer';
// import * as ApplicationSettingsActions from './application-settings.actions';

// @Injectable()
// export class ApplicationSettingsEffects {
//   loadApplicationSettings$ = createEffect(() =>
//     this.actions$.pipe(
//       ofType(ApplicationSettingsActions.loadApplicationSettings),
//       fetch({
//         run: (action) => {
//           // Your custom service 'load' logic goes here. For now just return a success action...
//           return ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: [] });
//         },

//         onError: (action, error) => {
//           console.error('Error', error);
//           return ApplicationSettingsActions.loadApplicationSettingsFailure({ error });
//         },
//       })
//     )
//   );

//   constructor(private actions$: Actions) {}
// }
