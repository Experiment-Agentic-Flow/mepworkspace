import { Injectable } from '@angular/core';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';

/**
 * `AssembliesApiService`
 * Implements the AssembliesApi interface that provides access to Assemblies related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the AssembliesApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class AssembliesApiService implements AssembliesApi {

  constructor() {
  }
}