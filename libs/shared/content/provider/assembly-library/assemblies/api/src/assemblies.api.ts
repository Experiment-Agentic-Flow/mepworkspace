import { Observable } from 'rxjs';

/**
 * `AssembliesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AssembliesApi 
{
    abstract featureDevAssemblyItemsEnhancements$: Observable<any | undefined>;
    abstract  assemblyItemsEnhancements$: Observable<any | undefined>;
}
