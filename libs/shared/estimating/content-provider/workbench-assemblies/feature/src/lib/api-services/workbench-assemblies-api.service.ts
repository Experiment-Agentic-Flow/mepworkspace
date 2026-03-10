import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { WorkbenchAssembliesSearchConfigFactory } from '../search-config/workbench-assemblies-search-config.factory';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';

/**
 * `WorkbenchAssembliesApiService`
 * Implements the WorkbenchAssembliesApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the WorkbenchAssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the WorkbenchAssembliesApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class WorkbenchAssembliesApiService implements WorkbenchAssembliesApi {
  constructor(private workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory) {}

  getSearchConfig(): Observable<ContentSearchProviderConfig> {
    return this.workbenchAssembliesSearchConfigFactory.getSearchConfig();
  }

  getDesignationsSearchConfig(): Observable<ContentSearchProviderConfig> {
    return this.workbenchAssembliesSearchConfigFactory.getDesignationsSearchConfig();
  }

  getSpecializedAssembliesSearchConfig(): Observable<ContentSearchProviderConfig> {
    return this.workbenchAssembliesSearchConfigFactory.getSpecializedAssembliesSearchConfig();
  }
}
