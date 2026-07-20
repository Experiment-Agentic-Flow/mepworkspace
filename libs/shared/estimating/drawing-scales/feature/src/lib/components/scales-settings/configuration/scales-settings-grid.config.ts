import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ScalesSettingsGridColumnDefinition } from './scales-settings-grid-column-definition';
import { StateService } from '../../../application-services/state.service';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ScalesSettingsGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: ScalesSettingsGridColumnDefinition,
    private stateService: StateService
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `user-settings-scales-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, screenLength, drawingLength } = this.columnDefinitions;
    return [name, screenLength, drawingLength];
  }
}
