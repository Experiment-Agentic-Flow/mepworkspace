
import { Observable } from 'rxjs';
import { Region } from '@hcworkspace/shared/application-settings/model';
/**
 * `ApplicationSettingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ApplicationSettingsApi {

  region$: Observable<Region>;
}
