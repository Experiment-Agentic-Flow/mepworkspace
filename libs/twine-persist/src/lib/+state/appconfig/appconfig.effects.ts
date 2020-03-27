import { Injectable } from '@angular/core';


@Injectable()
export class AppconfigEffects {
  //TODO: We will uncomment when we use below one.
  // @Effect() loadAppconfig$ = this.dataPersistence.fetch(AppconfigActionTypes.LoadAppconfig, {
  //   run: (action: LoadAppconfig, state: AppconfigPartialState) => {
  //     // Your custom REST 'load' logic goes here. For now just return an empty list...
  //     return new AppconfigLoaded([]);
  //   },

  //   onError: (action: LoadAppconfig, error) => {
  //     console.error('Error', error);
  //     return new AppconfigLoadError(error);
  //   }
  // });

  //constructor(private actions$: Actions, private dataPersistence: DataPersistence<AppconfigPartialState>) { }
}
