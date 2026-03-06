import { ModelGridColumnDefinition } from './model-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../../application-services/state.service';
import { map, take } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ModelGridConfig {
  options: MEPGridOptions;
  constructor(
    private columnDefinitions: ModelGridColumnDefinition,
    private stateService: StateService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `models-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { selection, thumbnailPath, name, version, status, uploaded } = this.columnDefinitions;
    const hasModelVersionsFeatureFlag = this.featureFlagsApi.getFlagStatus('LC_3DQTO_ModelVersions')();
    return [selection, thumbnailPath, name, ...(hasModelVersionsFeatureFlag ? [version] : []), status, uploaded];
  }
}
