import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AssemblyLibraryAssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';

/**
 * `AssemblyLibraryAssembliesApiService`
 * Implements the AssemblyLibraryAssembliesApi interface.
 *
 * IMPORTANT: Consumers should inject the `AssemblyLibraryAssembliesApi` abstract type, not this class directly.
 */
@Injectable({ providedIn: 'root' })
export class AssemblyLibraryAssembliesApiService implements AssemblyLibraryAssembliesApi {
  constructor(private assemblyLibrarySearchService: AssemblyLibrarySearchService) {}

  getSeededAssemblies(listId: string, pageNumber: number, pageSize = 100): Observable<AssemblyLibrarySearchResponse> {
    return this.assemblyLibrarySearchService.getSeededAssemblies(listId, pageNumber, pageSize);
  }
}
