import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../../application-services/state.service';
import { map, take } from 'rxjs/operators';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ProjectsGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: ProjectsGridColumnDefinition,
    private stateService: StateService
  ) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `projects-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, startDate, endDate, createdOn, modifiedOn, modifiedBy, projectOwnership } = this.columnDefinitions;
    return [name, startDate, endDate, createdOn, modifiedOn, modifiedBy, projectOwnership];
  }
}
