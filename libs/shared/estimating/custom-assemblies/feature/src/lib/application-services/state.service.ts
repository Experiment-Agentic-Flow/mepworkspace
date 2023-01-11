
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { AssembliesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract selectedCustomerId$: Observable<string>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract access3DViewer$: Observable<boolean>;
  abstract assembliesConfig: AssembliesConfig;
}
