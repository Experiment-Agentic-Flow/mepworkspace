import { AuthConfig } from '@hcworkspace/authenticate';
import { environment } from "../../environments/environment";

export const authConfig: AuthConfig =
{
  ampURI: environment.ampURI,
  contractManagementAppURI: environment.contractManagementAppURI
}
