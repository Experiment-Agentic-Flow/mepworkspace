import { ModelGridColumnDefinition } from './model-grid-column-definition';
import { DestroyRef, inject, Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { map, take } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ModelGridConfig {
  options: MEPGridOptions;
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private columnDefinitions: ModelGridColumnDefinition,
    private authenticateApi: AuthenticateApi,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
      stateStoring: {
        enabled: true,
        type: 'localStorage',
      },
    });

    this.authenticateApi.userId$
      .pipe(
        take(1),
        map((userId) => `models-grid-user-state-${userId}`),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((gridStorageKey) => {
        this.options.stateStoring!.storageKey = gridStorageKey;
      });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { selection, thumbnailPath, name, version, versionIcon, status, uploaded, showHidePreviousVersions } =
      this.columnDefinitions;
    const hasModelVersionsFeatureFlag = this.featureFlagsApi.getFlagStatus('LC_3DQTO_ModelVersions')();
    return [
      selection,
      thumbnailPath,
      name,
      ...(hasModelVersionsFeatureFlag ? [version, versionIcon] : []),
      status,
      uploaded,
      ...(hasModelVersionsFeatureFlag ? [showHidePreviousVersions] : []),
    ];
  }
}
