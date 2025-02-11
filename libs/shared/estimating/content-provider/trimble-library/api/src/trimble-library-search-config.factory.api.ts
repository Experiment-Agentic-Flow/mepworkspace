import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

/**
 * `TrimbleLibrarySearchConfigFactoryApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class TrimbleLibrarySearchConfigFactoryApi {
  abstract getSearchConfig(provider: TopazComponentProvider, laborUnits: LaborUnits, region: string);
}
