import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AutoRenameActions from './auto-rename.actions';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

@Injectable()
export class AutoRenameFacade {
  constructor(private store: Store) {}

  autoRenameStarted(drawingImageUrl: string) {
    this.store.dispatch(AutoRenameActions.autoRenameStarted({ drawingImageUrl }));
  }

  snapshotTaken(coordinates: PatternSearchArea) {
    this.store.dispatch(AutoRenameActions.snapshotTaken({ coordinates }));
  }

  snapshotCancelled() {
    this.store.dispatch(AutoRenameActions.snapshotCancelled());
  }
}
