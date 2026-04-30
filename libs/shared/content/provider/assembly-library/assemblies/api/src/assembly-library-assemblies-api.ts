import { Observable } from 'rxjs';
import { AssemblyLibrarySearchResponse } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';

/**
 * `AssemblyLibraryAssembliesApi` - Defines operations for the assembly library exposed as part of the public interface
 */
export abstract class AssemblyLibraryAssembliesApi {
  abstract getSeededAssemblies(listId: string, pageNumber: number, pageSize?: number): Observable<AssemblyLibrarySearchResponse>;
}
