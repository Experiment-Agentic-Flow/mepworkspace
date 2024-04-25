import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map, Observable, of, switchMap, take } from 'rxjs';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class DrawingGridConfig {
  options: MEPGridOptions;
  useDrawingVersioning = false;

  constructor(
    private columnDefinitions: DrawingGridColumnDefinition,
    private licenseFacade: LicenseFacade
  ) {
    this.licenseFacade.featureFlagData$.subscribe((data) => { this.useDrawingVersioning = data.TruEst_LC_DrawingVersioning });

    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const {highlighter, selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank1 } = this.columnDefinitions;
    return [highlighter, selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank1];
    
    if (this.useDrawingVersioning) {
      return [highlighter, selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank1];
    } else {
      return [selection, thumbnailPath, name, hasAnnotations, status, scale, uploaded];
    }
  }
}
